import Foundation
import Observation
import PhotosUI
import SwiftData
import SwiftUI
import UIKit

/// Çeviri sekmesinin üç modunu (Canlı Dinleme, Ekran Görüntüsü OCR, Canlı Kamera) yöneten ViewModel.
@MainActor
@Observable
final class TranslationViewModel {
    let speechEngine = LiveSpeechTranslationEngine()
    let cameraManager = LiveCameraTranslationManager()

    // Ekran Görüntüsü OCR Durumu
    var selectedPhotoItem: PhotosPickerItem?
    var selectedImage: UIImage?
    var ocrBlocks: [RecognizedTextBlock] = []
    var ocrDetectedLanguage: String = ""
    var combinedOriginalText: String = ""
    var combinedTranslatedText: String = ""
    var showOverlayOnScreenshot: Bool = true
    var isProcessingOCR: Bool = false
    var ocrErrorMessage: String?
    var savedToastMessage: String?

    func handlePickedPhotoItem() async {
        guard let item = selectedPhotoItem else { return }
        ocrErrorMessage = nil
        do {
            if let data = try await item.loadTransferable(type: Data.self),
               let image = UIImage(data: data) {
                await processScreenshot(image)
            }
        } catch {
            ocrErrorMessage = "Görsel galeriden yüklenemedi: \(error.localizedDescription)"
        }
    }

    func processScreenshot(_ image: UIImage) async {
        selectedImage = image
        isProcessingOCR = true
        ocrErrorMessage = nil
        ocrBlocks = []
        combinedOriginalText = ""
        combinedTranslatedText = ""

        do {
            let output = try await ImageOCRService.shared.recognizeAndTranslate(image: image)
            ocrDetectedLanguage = output.detectedLanguageName
            ocrBlocks = output.blocks
            combinedOriginalText = output.combinedOriginalText
            combinedTranslatedText = output.combinedTranslatedText
            if output.blocks.isEmpty {
                ocrErrorMessage = "Görselde okunabilir metin bulunamadı. Daha net bir ekran görüntüsü deneyin."
            }
        } catch {
            ocrErrorMessage = "OCR çeviri hatası: \(error.localizedDescription)"
        }

        isProcessingOCR = false
    }

    func saveTranslation(
        mode: String,
        sourceLanguage: String,
        original: String,
        translated: String,
        modelContext: ModelContext
    ) {
        let orig = original.trimmingCharacters(in: .whitespacesAndNewlines)
        let trans = translated.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !orig.isEmpty, !trans.isEmpty else { return }

        let record = SavedTranslationRecord(
            sourceMode: mode,
            sourceLanguageName: sourceLanguage,
            originalText: orig,
            translatedText: trans
        )
        modelContext.insert(record)
        try? modelContext.save()

        savedToastMessage = "Çeviri çevrimdışı notlarınıza kaydedildi."
        Task {
            try? await Task.sleep(for: .seconds(2.2))
            if self.savedToastMessage != nil {
                self.savedToastMessage = nil
            }
        }
    }
}
