import Foundation
import Observation
import UIKit

enum MainTab: Int, CaseIterable, Identifiable {
    case flight = 0
    case stay = 1
    case transport = 2
    case routes = 3
    case translation = 4
    case assistant = 5
    case saved = 6

    var id: Int { rawValue }

    var title: String {
        switch self {
        case .flight: return "Uçuş"
        case .stay: return "Konaklama"
        case .transport: return "Ulaşım"
        case .routes: return "Rota"
        case .translation: return "Çeviri"
        case .assistant: return "Asistan"
        case .saved: return "Kasa"
        }
    }

    var systemImage: String {
        switch self {
        case .flight: return "airplane.departure"
        case .stay: return "bed.double.fill"
        case .transport: return "tram.fill"
        case .routes: return "map.fill"
        case .translation: return "character.bubble.fill"
        case .assistant: return "sparkles.rectangle.stack.fill"
        case .saved: return "bookmark.fill"
        }
    }
}

enum TranslationModeTab: String, CaseIterable, Identifiable {
    case liveAudio = "Canlı Dinleme"
    case screenshot = "Ekran Görüntüsü"
    case liveCamera = "Canlı Kamera"

    var id: String { rawValue }

    var systemImage: String {
        switch self {
        case .liveAudio: return "waveform.circle.fill"
        case .screenshot: return "photo.on.rectangle.angled"
        case .liveCamera: return "camera.viewfinder"
        }
    }
}

/// Uygulama genelinde paylaşılan gezinme ve Share Extension aktarım durumu.
@MainActor
@Observable
final class AppState {
    var selectedTab: MainTab = .flight
    var selectedTranslationMode: TranslationModeTab = .liveAudio
    var pendingSharedImage: UIImage?
    var activeCityContext: String = "Roma"
    var activeCountryContext: String = "İtalya"
    var showSettingsSheet: Bool = false

    /// iOS Share Extension aracılığıyla App Group içine bırakılan ekran görüntüsünü kontrol eder.
    func consumePendingSharedScreenshotIfAny() {
        guard let fileURL = AppGroupConstants.pendingScreenshotURL,
              FileManager.default.fileExists(atPath: fileURL.path),
              let data = try? Data(contentsOf: fileURL),
              let image = UIImage(data: data) else {
            return
        }

        // Görseli okuduktan sonra geçici dosyayı temizle
        try? FileManager.default.removeItem(at: fileURL)

        pendingSharedImage = image
        selectedTab = .translation
        selectedTranslationMode = .screenshot
    }

    func handleDeepLink(_ url: URL) {
        guard url.scheme == "seyahatrehberi" else { return }
        if url.host == "translate-image" {
            consumePendingSharedScreenshotIfAny()
            selectedTab = .translation
            selectedTranslationMode = .screenshot
        }
    }
}
