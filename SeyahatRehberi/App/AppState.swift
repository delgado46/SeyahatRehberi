import Foundation
import Observation
import UIKit

enum MainTab: Int, CaseIterable, Identifiable {
    case arrival = 0
    case translation = 1
    case routes = 2
    case assistant = 3
    case saved = 4

    var id: Int { rawValue }

    var title: String {
        switch self {
        case .arrival: return "Varış ve Ulaşım"
        case .translation: return "Çeviri"
        case .routes: return "Rota ve Keşfet"
        case .assistant: return "Asistan"
        case .saved: return "Kaydedilenler"
        }
    }

    var systemImage: String {
        switch self {
        case .arrival: return "airplane.arrival"
        case .translation: return "character.bubble.fill"
        case .routes: return "map.fill"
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
    var selectedTab: MainTab = .arrival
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
