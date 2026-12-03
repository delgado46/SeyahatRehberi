import AVFoundation
import CoreGraphics
import Foundation
import Observation
import os
import UIKit
import Vision

/// Canlı kamera akışından gerçek zamanlı Vision metin tanıma ve bounding-box üzerine Türkçe çeviri yöneticisi.
@MainActor
@Observable
final class LiveCameraTranslationManager: NSObject {
    private struct FrameGateState {
        var isFrozen: Bool = false
        var lastProcessedTime: Date = .distantPast
    }

    let session = AVCaptureSession()

    var overlayBlocks: [RecognizedTextBlock] = []
    var detectedLanguageName: String = "Tarama Bekleniyor"
    var isRunning: Bool = false
    var isFrozen: Bool = false {
        didSet {
            let frozen = isFrozen
            frameGate.withLock { $0.isFrozen = frozen }
        }
    }
    var isTorchOn: Bool = false
    var isTranslatingFrame: Bool = false
    var errorMessage: String?

    private let sessionQueue = DispatchQueue(label: "com.seyahatrehberi.camera.session")
    private let videoOutputQueue = DispatchQueue(label: "com.seyahatrehberi.camera.frames")
    private let frameGate = OSAllocatedUnfairLock(initialState: FrameGateState())
    private var isConfigured = false
    private var activeFrameTask: Task<Void, Never>?

    func startCamera() async {
        errorMessage = nil
        let granted = await requestCameraPermission()
        guard granted else {
            errorMessage = "Kamera izni verilmedi. Canlı tabela ve menü çevirisi için kamera erişimi gereklidir."
            return
        }

        if !isConfigured {
            configureSession()
        }

        sessionQueue.async { [weak self] in
            guard let self else { return }
            if !self.session.isRunning {
                self.session.startRunning()
            }
            Task { @MainActor [weak self] in
                self?.isRunning = true
            }
        }
    }

    func stopCamera() {
        activeFrameTask?.cancel()
        sessionQueue.async { [weak self] in
            guard let self else { return }
            if self.session.isRunning {
                self.session.stopRunning()
            }
            Task { @MainActor [weak self] in
                self?.isRunning = false
                self?.isTorchOn = false
            }
        }
    }

    func toggleFreeze() {
        isFrozen.toggle()
    }

    func toggleTorch() {
        sessionQueue.async { [weak self] in
            guard let self,
                  let device = AVCaptureDevice.default(.builtInWideAngleCamera, for: .video, position: .back),
                  device.hasTorch else { return }
            do {
                try device.lockForConfiguration()
                let nextState = !device.isTorchActive
                device.torchMode = nextState ? .on : .off
                device.unlockForConfiguration()
                Task { @MainActor [weak self] in
                    self?.isTorchOn = nextState
                }
            } catch {
                Task { @MainActor [weak self] in
                    self?.errorMessage = "Fener açılamadı."
                }
            }
        }
    }

    private func requestCameraPermission() async -> Bool {
        switch AVCaptureDevice.authorizationStatus(for: .video) {
        case .authorized:
            return true
        case .notDetermined:
            return await AVCaptureDevice.requestAccess(for: .video)
        default:
            return false
        }
    }

    private func configureSession() {
        sessionQueue.sync {
            session.beginConfiguration()
            session.sessionPreset = .hd1280x720

            guard let device = AVCaptureDevice.default(.builtInWideAngleCamera, for: .video, position: .back),
                  let input = try? AVCaptureDeviceInput(device: device),
                  session.canAddInput(input) else {
                Task { @MainActor [weak self] in
                    self?.errorMessage = "Arka kamera başlatılamadı (Simülatörde kamera desteklenmez)."
                }
                session.commitConfiguration()
                return
            }

            session.addInput(input)

            let output = AVCaptureVideoDataOutput()
            output.alwaysDiscardsLateVideoFrames = true
            output.setSampleBufferDelegate(self, queue: videoOutputQueue)

            if session.canAddOutput(output) {
                session.addOutput(output)
                if let connection = output.connection(with: .video),
                   connection.isVideoRotationAngleSupported(90) {
                    connection.videoRotationAngle = 90
                }
            }

            session.commitConfiguration()
            isConfigured = true
        }
    }

    private func processDetectedBlocks(_ blocks: [RecognizedTextBlock]) {
        guard !isFrozen else { return }

        guard !blocks.isEmpty else {
            overlayBlocks = []
            return
        }

        isTranslatingFrame = true
        activeFrameTask?.cancel()
        activeFrameTask = Task {
            do {
                let limitedBlocks = Array(blocks.prefix(12))
                let batch = try await TravelGuideOrchestrator.shared.translateBatchToTurkish(limitedBlocks.map(\.originalText))
                guard !Task.isCancelled, !self.isFrozen else { return }

                let merged = limitedBlocks.enumerated().map { index, block in
                    RecognizedTextBlock(
                        id: block.id,
                        originalText: block.originalText,
                        translatedText: index < batch.translations.count ? batch.translations[index] : block.originalText,
                        normalizedRect: block.normalizedRect,
                        confidence: block.confidence
                    )
                }

                self.detectedLanguageName = batch.detectedLanguageName
                self.overlayBlocks = merged
                self.isTranslatingFrame = false
            } catch {
                self.isTranslatingFrame = false
            }
        }
    }
}

extension LiveCameraTranslationManager: AVCaptureVideoDataOutputSampleBufferDelegate {
    nonisolated func captureOutput(
        _ output: AVCaptureOutput,
        didOutput sampleBuffer: CMSampleBuffer,
        from connection: AVCaptureConnection
    ) {
        let now = Date()
        let shouldAnalyze = frameGate.withLock { state -> Bool in
            guard !state.isFrozen, now.timeIntervalSince(state.lastProcessedTime) >= 1.1 else {
                return false
            }
            state.lastProcessedTime = now
            return true
        }
        guard shouldAnalyze else { return }

        guard let pixelBuffer = CMSampleBufferGetImageBuffer(sampleBuffer) else { return }

        let request = VNRecognizeTextRequest { [weak self] req, _ in
            let observations = (req.results as? [VNRecognizedTextObservation]) ?? []
            let blocks: [RecognizedTextBlock] = observations.compactMap { obs in
                guard let candidate = obs.topCandidates(1).first,
                      candidate.confidence >= 0.4 else { return nil }
                let text = candidate.string.trimmingCharacters(in: .whitespacesAndNewlines)
                guard text.count >= 2 else { return nil }

                let box = obs.boundingBox
                let uiRect = CGRect(
                    x: box.minX,
                    y: 1.0 - box.maxY,
                    width: box.width,
                    height: box.height
                )
                return RecognizedTextBlock(
                    originalText: text,
                    translatedText: text,
                    normalizedRect: uiRect,
                    confidence: candidate.confidence
                )
            }

            Task { @MainActor [weak self] in
                self?.processDetectedBlocks(blocks)
            }
        }

        request.recognitionLevel = .fast
        request.usesLanguageCorrection = true
        request.automaticallyDetectsLanguage = true

        let handler = VNImageRequestHandler(cvPixelBuffer: pixelBuffer, orientation: .up, options: [:])
        try? handler.perform([request])
    }
}
