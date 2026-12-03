import AVFoundation
import SwiftData
import SwiftUI
import VisionKit

/// Canlı kamera görüntüsü üzerinde Vision metin bloklarının tam üstüne Türkçe çeviriyi yerleştiren AR görünüm.
/// Ayrıca VisionKit (`DataScannerViewController`) ile tek dokunuşla seçili metni Türkçeye çevirme modunu destekler.
struct LiveCameraTranslationView: View {
    @Environment(\.modelContext) private var modelContext
    @Bindable var viewModel: TranslationViewModel

    @State private var showVisionKitScanner = false
    @State private var tappedOriginalText: String?
    @State private var tappedTurkishTranslation: String?

    var body: some View {
        let camera = viewModel.cameraManager

        ZStack {
            CameraPreviewRepresentable(session: camera.session)
                .ignoresSafeArea(edges: .bottom)

            // Gerçek zamanlı Türkçe AR Metin Katmanı
            GeometryReader { geo in
                ForEach(camera.overlayBlocks) { block in
                    let rect = CGRect(
                        x: block.normalizedRect.origin.x * geo.size.width,
                        y: block.normalizedRect.origin.y * geo.size.height,
                        width: max(block.normalizedRect.width * geo.size.width, 56),
                        height: max(block.normalizedRect.height * geo.size.height, 24)
                    )

                    Text(block.translatedText)
                        .font(.system(size: min(max(rect.height * 0.58, 11), 18), weight: .bold))
                        .foregroundStyle(.white)
                        .lineLimit(2)
                        .minimumScaleFactor(0.55)
                        .padding(.horizontal, 6)
                        .padding(.vertical, 3)
                        .frame(minWidth: rect.width, minHeight: rect.height)
                        .background(
                            RoundedRectangle(cornerRadius: 6, style: .continuous)
                                .fill(Color.black.opacity(0.82))
                                .overlay(
                                    RoundedRectangle(cornerRadius: 6, style: .continuous)
                                        .strokeBorder(AppTheme.accent.opacity(0.85), lineWidth: 1)
                                )
                        )
                        .position(x: rect.midX, y: rect.midY)
                        .animation(.easeOut(duration: 0.15), value: block.normalizedRect)
                }
            }

            // Üst durum çubuğu & Alt kontroller
            VStack {
                HStack {
                    HStack(spacing: 6) {
                        Circle()
                            .fill(camera.isFrozen ? AppTheme.warning : AppTheme.success)
                            .frame(width: 8, height: 8)
                        Text(camera.isFrozen ? "Kare Donduruldu" : "Canlı Tarama • \(camera.detectedLanguageName)")
                            .font(.caption.weight(.semibold))
                    }
                    .padding(.horizontal, 12)
                    .padding(.vertical, 7)
                    .foregroundStyle(.white)
                    .background(.ultraThinMaterial, in: Capsule())

                    Spacer()

                    if DataScannerViewController.isSupported && DataScannerViewController.isAvailable {
                        Button {
                            camera.stopCamera()
                            showVisionKitScanner = true
                        } label: {
                            Label("Seç-Çevir", systemImage: "text.viewfinder")
                                .font(.caption.weight(.semibold))
                                .padding(.horizontal, 10)
                                .padding(.vertical, 7)
                                .foregroundStyle(.white)
                                .background(.ultraThinMaterial, in: Capsule())
                        }
                    }

                    if camera.isTranslatingFrame {
                        ProgressView()
                            .tint(.white)
                            .padding(8)
                            .background(.ultraThinMaterial, in: Circle())
                    }
                }
                .padding()

                Spacer()

                if let error = camera.errorMessage {
                    Text(error)
                        .font(.caption.weight(.medium))
                        .multilineTextAlignment(.center)
                        .foregroundStyle(.white)
                        .padding(14)
                        .background(Color.black.opacity(0.75), in: RoundedRectangle(cornerRadius: 12))
                        .padding(.horizontal)
                }

                // Alt kontrol barı
                HStack(spacing: 20) {
                    Button {
                        camera.toggleTorch()
                    } label: {
                        VStack(spacing: 4) {
                            Image(systemName: camera.isTorchOn ? "flashlight.on.fill" : "flashlight.off.fill")
                                .font(.title3)
                            Text("Fener")
                                .font(.caption2)
                        }
                        .frame(width: 66, height: 54)
                        .foregroundStyle(.white)
                        .background(.ultraThinMaterial, in: RoundedRectangle(cornerRadius: 14))
                    }

                    Button {
                        camera.toggleFreeze()
                    } label: {
                        HStack(spacing: 8) {
                            Image(systemName: camera.isFrozen ? "play.fill" : "pause.fill")
                            Text(camera.isFrozen ? "Devam Et" : "Kareyi Dondur")
                                .fontWeight(.semibold)
                        }
                        .padding(.horizontal, 20)
                        .frame(height: 54)
                        .foregroundStyle(.white)
                        .background(camera.isFrozen ? AppTheme.accent : AppTheme.primary, in: Capsule())
                    }

                    Button {
                        saveVisibleOverlay()
                    } label: {
                        VStack(spacing: 4) {
                            Image(systemName: "bookmark.fill")
                                .font(.title3)
                            Text("Kaydet")
                                .font(.caption2)
                        }
                        .frame(width: 66, height: 54)
                        .foregroundStyle(.white)
                        .background(.ultraThinMaterial, in: RoundedRectangle(cornerRadius: 14))
                    }
                    .disabled(camera.overlayBlocks.isEmpty)
                }
                .padding(.bottom, 22)
            }
        }
        .background(Color.black)
        .task {
            await camera.startCamera()
        }
        .onDisappear {
            camera.stopCamera()
        }
        .sheet(isPresented: $showVisionKitScanner, onDismiss: {
            Task { await camera.startCamera() }
        }) {
            visionKitSheet
        }
    }

    private var visionKitSheet: some View {
        NavigationStack {
            ZStack(alignment: .bottom) {
                VisionKitDataScannerRepresentable { tappedText in
                    tappedOriginalText = tappedText
                    Task {
                        if let res = try? await TravelGuideOrchestrator.shared.translateToTurkish(text: tappedText) {
                            tappedTurkishTranslation = res.translatedText
                        }
                    }
                }
                .ignoresSafeArea()

                if let orig = tappedOriginalText {
                    VStack(alignment: .leading, spacing: 6) {
                        Text(orig)
                            .font(.caption)
                            .foregroundStyle(.secondary)
                        Text(tappedTurkishTranslation ?? "Çevriliyor...")
                            .font(.headline)
                    }
                    .padding()
                    .frame(maxWidth: .infinity, alignment: .leading)
                    .background(.regularMaterial, in: RoundedRectangle(cornerRadius: 16))
                    .padding()
                }
            }
            .navigationTitle("VisionKit Seç ve Çevir")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .topBarTrailing) {
                    Button("Kapat") {
                        showVisionKitScanner = false
                    }
                }
            }
        }
    }

    private func saveVisibleOverlay() {
        let blocks = viewModel.cameraManager.overlayBlocks
        guard !blocks.isEmpty else { return }
        let original = blocks.map(\.originalText).joined(separator: "\n")
        let translated = blocks.map(\.translatedText).joined(separator: "\n")
        viewModel.saveTranslation(
            mode: "Canlı Kamera",
            sourceLanguage: viewModel.cameraManager.detectedLanguageName,
            original: original,
            translated: translated,
            modelContext: modelContext
        )
    }
}

/// VisionKit DataScannerViewController sarmalayıcısı (iOS 17+ dokun-çevir tarayıcısı).
private struct VisionKitDataScannerRepresentable: UIViewControllerRepresentable {
    let onTapText: (String) -> Void

    func makeCoordinator() -> Coordinator {
        Coordinator(onTapText: onTapText)
    }

    func makeUIViewController(context: Context) -> DataScannerViewController {
        let scanner = DataScannerViewController(
            recognizedDataTypes: [.text()],
            qualityLevel: .balanced,
            recognizesMultipleItems: true,
            isHighFrameRateTrackingEnabled: true,
            isHighlightingEnabled: true
        )
        scanner.delegate = context.coordinator
        try? scanner.startScanning()
        return scanner
    }

    func updateUIViewController(_ uiViewController: DataScannerViewController, context: Context) {}

    final class Coordinator: NSObject, DataScannerViewControllerDelegate {
        let onTapText: (String) -> Void

        init(onTapText: @escaping (String) -> Void) {
            self.onTapText = onTapText
        }

        func dataScanner(_ dataScanner: DataScannerViewController, didTapOn item: RecognizedItem) {
            if case .text(let textItem) = item {
                onTapText(textItem.transcript)
            }
        }
    }
}

/// AVCaptureVideoPreviewLayer için UIViewRepresentable sarmalayıcısı.
private struct CameraPreviewRepresentable: UIViewRepresentable {
    let session: AVCaptureSession

    final class PreviewUIView: UIView {
        override class var layerClass: AnyClass { AVCaptureVideoPreviewLayer.self }
        var previewLayer: AVCaptureVideoPreviewLayer { layer as! AVCaptureVideoPreviewLayer }
    }

    func makeUIView(context: Context) -> PreviewUIView {
        let view = PreviewUIView()
        view.previewLayer.session = session
        view.previewLayer.videoGravity = .resizeAspectFill
        return view
    }

    func updateUIView(_ uiView: PreviewUIView, context: Context) {
        if uiView.previewLayer.session !== session {
            uiView.previewLayer.session = session
        }
    }
}
