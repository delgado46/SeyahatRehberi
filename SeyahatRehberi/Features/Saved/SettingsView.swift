import SwiftUI

/// API anahtarlarını iOS Keychain üzerinde güvenli yöneten Ayarlar ekranı.
struct SettingsView: View {
    @Environment(\.dismiss) private var dismiss

    @State private var llmBaseURL: String = AppConfiguration.shared.llmBaseURL.absoluteString
    @State private var llmModel: String = AppConfiguration.shared.llmModelName
    @State private var llmKey: String = ""
    @State private var webSearchKey: String = ""
    @State private var googlePlacesKey: String = ""
    @State private var statusBanner: String?

    var body: some View {
        NavigationStack {
            Form {
                Section {
                    statusRow(title: "Yapay Zeka (LLM) API", configured: AppConfiguration.shared.hasLLMKey)
                    statusRow(title: "Web Arama (Tavily) API", configured: AppConfiguration.shared.hasWebSearchKey)
                    statusRow(title: "Google Places (Opsiyonel)", configured: AppConfiguration.shared.hasGooglePlacesKey)
                } header: {
                    Text("Servis Durumu")
                } footer: {
                    Text("API anahtarları Secrets.xcconfig dosyasından veya aşağıdan iOS Keychain'e kaydedilerek güvenli biçimde okunur. Anahtar girilmediğinde uygulama Türkçe önizleme verileriyle çalışır.")
                }

                Section("Yapay Zeka (OpenAI Uyumlu)") {
                    TextField("Base URL", text: $llmBaseURL)
                        .textInputAutocapitalization(.never)
                        .autocorrectionDisabled()
                    TextField("Model (Örn: gpt-4o-mini)", text: $llmModel)
                        .textInputAutocapitalization(.never)
                        .autocorrectionDisabled()
                    SecureField("Yeni LLM API Anahtarı Girin", text: $llmKey)
                        .textInputAutocapitalization(.never)
                        .autocorrectionDisabled()
                }

                Section("Web Arama & Mekan Servisleri") {
                    SecureField("Tavily Web Search API Anahtarı", text: $webSearchKey)
                        .textInputAutocapitalization(.never)
                        .autocorrectionDisabled()
                    SecureField("Google Places API Anahtarı (Opsiyonel)", text: $googlePlacesKey)
                        .textInputAutocapitalization(.never)
                        .autocorrectionDisabled()
                }

                if let statusBanner {
                    Section {
                        Text(statusBanner)
                            .font(.caption.weight(.semibold))
                            .foregroundStyle(AppTheme.success)
                    }
                }

                Section {
                    Button("Keychain'e Güvenli Kaydet") {
                        saveKeys()
                    }
                    .fontWeight(.semibold)

                    Button("Keychain Anahtarlarını Temizle", role: .destructive) {
                        clearKeys()
                    }
                }
            }
            .navigationTitle("API ve Ayarlar")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .topBarTrailing) {
                    Button("Bitti") { dismiss() }
                }
            }
        }
    }

    private func statusRow(title: String, configured: Bool) -> some View {
        HStack {
            Text(title)
            Spacer()
            BadgePill(
                configured ? "Aktif" : "Önizleme Modu",
                icon: configured ? "checkmark.circle.fill" : "exclamationmark.circle",
                color: configured ? AppTheme.success : AppTheme.warning
            )
        }
    }

    private func saveKeys() {
        KeychainHelper.save(llmBaseURL, for: AppConfiguration.SecretKey.llmBaseURL.rawValue)
        KeychainHelper.save(llmModel, for: AppConfiguration.SecretKey.llmModelName.rawValue)
        if !llmKey.isEmpty {
            KeychainHelper.save(llmKey, for: AppConfiguration.SecretKey.llmAPIKey.rawValue)
            llmKey = ""
        }
        if !webSearchKey.isEmpty {
            KeychainHelper.save(webSearchKey, for: AppConfiguration.SecretKey.webSearchAPIKey.rawValue)
            webSearchKey = ""
        }
        if !googlePlacesKey.isEmpty {
            KeychainHelper.save(googlePlacesKey, for: AppConfiguration.SecretKey.googlePlacesAPIKey.rawValue)
            googlePlacesKey = ""
        }
        statusBanner = "Yapılandırma iOS Keychain üzerine güvenle kaydedildi."
    }

    private func clearKeys() {
        KeychainHelper.delete(for: AppConfiguration.SecretKey.llmAPIKey.rawValue)
        KeychainHelper.delete(for: AppConfiguration.SecretKey.webSearchAPIKey.rawValue)
        KeychainHelper.delete(for: AppConfiguration.SecretKey.googlePlacesAPIKey.rawValue)
        statusBanner = "Keychain üzerindeki anahtarlar temizlendi."
    }
}
