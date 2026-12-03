import CoreGraphics
import Foundation
import UIKit
import Vision

/// Galeri görselleri ve Share Extension üzerinden gelen ekran görüntülerinde Vision OCR uygular
/// ve tanınan metin bloklarını topluca Türkçeye çevirir.
final class ImageOCRService: Sendable {
    static let shared = ImageOCRService()

    struct OCRTranslationOutput: Sendable {
        let detectedLanguageName: String
        let blocks: [RecognizedTextBlock]
        let combinedOriginalText: String
        let combinedTranslatedText: String
    }

    /// Görseldeki metinleri koordinatlarıyla tanır ve Türkçeye çevirir.
    func recognizeAndTranslate(image: UIImage) async throws -> OCRTranslationOutput {
        guard let cgImage = normalizedCGImage(from: image) else {
            throw NSError(domain: "ImageOCRService", code: -1, userInfo: [
                NSLocalizedDescriptionKey: "Görsel işlenemedi."
            ])
        }

        let rawBlocks = try await performOCR(on: cgImage)
        guard !rawBlocks.isEmpty else {
            return OCRTranslationOutput(
                detectedLanguageName: "Metin Bulunamadı",
                blocks: [],
                combinedOriginalText: "",
                combinedTranslatedText: ""
            )
        }

        let originalLines = rawBlocks.map(\.originalText)
        let batchResult = try await TravelGuideOrchestrator.shared.translateBatchToTurkish(originalLines)

        let translatedBlocks: [RecognizedTextBlock] = rawBlocks.enumerated().map { index, block in
            let translated = index < batchResult.translations.count
                ? batchResult.translations[index]
                : block.originalText
            return RecognizedTextBlock(
                id: block.id,
                originalText: block.originalText,
                translatedText: translated,
                normalizedRect: block.normalizedRect,
                confidence: block.confidence
            )
        }

        return OCRTranslationOutput(
            detectedLanguageName: batchResult.detectedLanguageName,
            blocks: translatedBlocks,
            combinedOriginalText: translatedBlocks.map(\.originalText).joined(separator: "\n"),
            combinedTranslatedText: translatedBlocks.map(\.translatedText).joined(separator: "\n")
        )
    }

    private func performOCR(on cgImage: CGImage) async throws -> [RecognizedTextBlock] {
        try await withCheckedThrowingContinuation { continuation in
            DispatchQueue.global(qos: .userInitiated).async {
                let request = VNRecognizeTextRequest { request, error in
                    if let error {
                        continuation.resume(throwing: error)
                        return
                    }

                    let observations = (request.results as? [VNRecognizedTextObservation]) ?? []
                    let blocks: [RecognizedTextBlock] = observations.compactMap { observation in
                        guard let candidate = observation.topCandidates(1).first else { return nil }
                        let text = candidate.string.trimmingCharacters(in: .whitespacesAndNewlines)
                        guard !text.isEmpty else { return nil }

                        // Vision koordinat sistemi sol-alt orijinlidir; SwiftUI sol-üst orijine çeviriyoruz.
                        let box = observation.boundingBox
                        let uiRect = CGRect(
                            x: box.minX,
                            y: 1.0 - box.maxY,
                            width: box.width,
                            height: box.height
                        )
                        return RecognizedTextBlock(
                            originalText: text,
                            translatedText: "",
                            normalizedRect: uiRect,
                            confidence: candidate.confidence
                        )
                    }
                    // Yukarıdan aşağıya okuma sırası
                    let sorted = blocks.sorted { lhs, rhs in
                        if abs(lhs.normalizedRect.minY - rhs.normalizedRect.minY) > 0.03 {
                            return lhs.normalizedRect.minY < rhs.normalizedRect.minY
                        }
                        return lhs.normalizedRect.minX < rhs.normalizedRect.minX
                    }
                    continuation.resume(returning: sorted)
                }

                request.recognitionLevel = .accurate
                request.usesLanguageCorrection = true
                request.automaticallyDetectsLanguage = true

                let handler = VNImageRequestHandler(cgImage: cgImage, orientation: .up, options: [:])
                do {
                    try handler.perform([request])
                } catch {
                    continuation.resume(throwing: error)
                }
            }
        }
    }

    /// EXIF yön bilgisini normalize ederek bounding box hizalamasının bozulmamasını sağlar.
    private func normalizedCGImage(from image: UIImage) -> CGImage? {
        if image.imageOrientation == .up, let cgImage = image.cgImage {
            return cgImage
        }
        let renderer = UIGraphicsImageRenderer(size: image.size)
        let normalized = renderer.image { _ in
            image.draw(in: CGRect(origin: .zero, size: image.size))
        }
        return normalized.cgImage
    }
}
