import Foundation

/// Ana uygulama ve Share Extension arasında paylaşılan sabitler.
enum AppGroupConstants {
    static let suiteName = "group.com.seyahatrehberi.shared"
    static let pendingScreenshotFilename = "pending_share_screenshot.jpg"
    static let pendingScreenshotTimestampKey = "pending_share_screenshot_timestamp"
    static let translateImageDeepLink = "seyahatrehberi://translate-image"

    static var sharedContainerURL: URL? {
        FileManager.default.containerURL(forSecurityApplicationGroupIdentifier: suiteName)
    }

    static var pendingScreenshotURL: URL? {
        sharedContainerURL?.appendingPathComponent(pendingScreenshotFilename)
    }
}
