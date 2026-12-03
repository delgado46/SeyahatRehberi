import Foundation

/// Uygulamanın API yapılandırmasını yönetir.
/// Öncelik sırası: 1) Keychain (kullanıcı Ayarlar'dan girdiyse) -> 2) Info.plist / Secrets.xcconfig
final class AppConfiguration: Sendable {
    static let shared = AppConfiguration()

    enum SecretKey: String {
        case llmAPIKey = "LLM_API_KEY"
        case llmBaseURL = "LLM_API_BASE_URL"
        case llmModelName = "LLM_MODEL_NAME"
        case webSearchAPIKey = "WEB_SEARCH_API_KEY"
        case webSearchBaseURL = "WEB_SEARCH_API_BASE_URL"
        case googlePlacesAPIKey = "GOOGLE_PLACES_API_KEY"
    }

    private init() {}

    var llmAPIKey: String? {
        resolvedValue(for: .llmAPIKey)
    }

    var llmBaseURL: URL {
        let raw = resolvedValue(for: .llmBaseURL) ?? "https://api.openai.com/v1"
        return URL(string: raw) ?? URL(string: "https://api.openai.com/v1")!
    }

    var llmModelName: String {
        resolvedValue(for: .llmModelName) ?? "gpt-4o-mini"
    }

    var webSearchAPIKey: String? {
        resolvedValue(for: .webSearchAPIKey)
    }

    var webSearchBaseURL: URL {
        let raw = resolvedValue(for: .webSearchBaseURL) ?? "https://api.tavily.com"
        return URL(string: raw) ?? URL(string: "https://api.tavily.com")!
    }

    var googlePlacesAPIKey: String? {
        resolvedValue(for: .googlePlacesAPIKey)
    }

    var hasLLMKey: Bool {
        llmAPIKey != nil
    }

    var hasWebSearchKey: Bool {
        webSearchAPIKey != nil
    }

    var hasGooglePlacesKey: Bool {
        googlePlacesAPIKey != nil
    }

    private func resolvedValue(for key: SecretKey) -> String? {
        if let keychainValue = KeychainHelper.read(for: key.rawValue),
           isValidSecret(keychainValue) {
            return keychainValue
        }

        if let plistValue = Bundle.main.object(forInfoDictionaryKey: key.rawValue) as? String,
           isValidSecret(plistValue) {
            return plistValue
        }

        return nil
    }

    private func isValidSecret(_ value: String) -> Bool {
        let trimmed = value.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !trimmed.isEmpty else { return false }
        if trimmed.hasPrefix("$(") || trimmed.hasPrefix("YOUR_") {
            return false
        }
        return true
    }
}
