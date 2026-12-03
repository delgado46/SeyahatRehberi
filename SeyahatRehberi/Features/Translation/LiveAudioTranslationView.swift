import SwiftData
import SwiftUI

/// Ortamda konuşulan yabancı dili otomatik algılayıp gerçek zamanlı Türkçeye çeviren (ve sesli okuyabilen) ekran.
struct LiveAudioTranslationView: View {
    @Environment(\.modelContext) private var modelContext
    @Bindable var viewModel: TranslationViewModel

    var body: some View {
        let engine = viewModel.speechEngine

        ScrollView {
            VStack(spacing: 16) {
                // Dil & Sesli Okuma Kontrolleri
                SectionCard {
                    VStack(spacing: 12) {
                        HStack {
                            Label("Konuşma Dili", systemImage: "globe")
                                .font(.subheadline.weight(.semibold))
                            Spacer()
                            Picker("Dil", selection: Binding(
                                get: { engine.selectedLanguage },
                                set: { engine.selectedLanguage = $0 }
                            )) {
                                ForEach(LiveSpeechTranslationEngine.ListeningLanguageOption.allCases) { opt in
                                    Text(opt.displayName).tag(opt)
                                }
                            }
                            .pickerStyle(.menu)
                        }

                        Divider()

                        Toggle(isOn: Binding(
                            get: { engine.autoSpeakTurkish },
                            set: { engine.autoSpeakTurkish = $0 }
                        )) {
                            Label("Türkçe Çeviriyi Otomatik Sesli Oku", systemImage: "speaker.wave.2.fill")
                                .font(.subheadline)
                        }

                        if engine.selectedLanguage == .auto {
                            HStack {
                                Text("Algılanan: \(engine.detectedLanguageName)")
                                    .font(.caption.weight(.medium))
                                    .foregroundStyle(AppTheme.primary)
                                Spacer()
                                Button("Farklı Dil Dene") {
                                    Task { await engine.cycleAutoLanguage() }
                                }
                                .font(.caption.weight(.semibold))
                            }
                        }
                    }
                }

                // Canlı Çeviri Akış Kartı
                SectionCard {
                    VStack(alignment: .leading, spacing: 14) {
                        HStack {
                            BadgePill(
                                engine.isListening ? "Canlı Dinleniyor" : "Beklemede",
                                icon: engine.isListening ? "waveform" : "mic.slash",
                                color: engine.isListening ? AppTheme.accent : .secondary
                            )
                            Spacer()
                            if !engine.liveTranslatedText.isEmpty {
                                Button {
                                    engine.speakTurkish(engine.liveTranslatedText)
                                } label: {
                                    Label("Sesli Oku", systemImage: "play.circle.fill")
                                        .font(.caption.weight(.semibold))
                                }
                            }
                        }

                        VStack(alignment: .leading, spacing: 6) {
                            Text("Duyulan Yabancı Konuşma (\(engine.detectedLanguageName))")
                                .font(.caption.weight(.semibold))
                                .foregroundStyle(.secondary)
                            Text(engine.liveOriginalText.isEmpty ? "Mikrofona dokunun ve konuşmayı dinlemeye başlayın..." : engine.liveOriginalText)
                                .font(.body)
                                .foregroundStyle(engine.liveOriginalText.isEmpty ? .tertiary : .primary)
                                .frame(maxWidth: .infinity, minHeight: 54, alignment: .topLeading)
                        }

                        Divider()

                        VStack(alignment: .leading, spacing: 6) {
                            Text("Gerçek Zamanlı Türkçe Çeviri")
                                .font(.caption.weight(.semibold))
                                .foregroundStyle(AppTheme.primary)
                            Text(engine.liveTranslatedText.isEmpty ? "Türkçe çeviri burada anlık görünecek." : engine.liveTranslatedText)
                                .font(.title3.weight(.semibold))
                                .foregroundStyle(engine.liveTranslatedText.isEmpty ? .tertiary : .primary)
                                .frame(maxWidth: .infinity, minHeight: 68, alignment: .topLeading)
                        }

                        // Ses seviyesi göstergesi
                        if engine.isListening {
                            GeometryReader { proxy in
                                ZStack(alignment: .leading) {
                                    Capsule()
                                        .fill(AppTheme.primary.opacity(0.15))
                                    Capsule()
                                        .fill(AppTheme.accent)
                                        .frame(width: max(12, proxy.size.width * CGFloat(engine.audioLevel)))
                                        .animation(.easeOut(duration: 0.1), value: engine.audioLevel)
                                }
                            }
                            .frame(height: 6)
                        }
                    }
                }

                if let error = engine.errorMessage {
                    Text(error)
                        .font(.caption)
                        .foregroundStyle(.red)
                        .frame(maxWidth: .infinity, alignment: .leading)
                }

                // Ana Mikrofon Butonu
                HStack(spacing: 16) {
                    Button {
                        engine.toggleListening()
                    } label: {
                        HStack(spacing: 10) {
                            Image(systemName: engine.isListening ? "stop.fill" : "mic.fill")
                                .font(.title3)
                            Text(engine.isListening ? "Dinlemeyi Durdur" : "Canlı Dinlemeyi Başlat")
                                .font(.headline)
                        }
                        .frame(maxWidth: .infinity)
                        .padding(.vertical, 16)
                    }
                    .buttonStyle(.borderedProminent)
                    .tint(engine.isListening ? .red : AppTheme.primary)

                    if !engine.entries.isEmpty {
                        Button(role: .destructive) {
                            engine.clearSession()
                        } label: {
                            Image(systemName: "trash")
                                .padding(16)
                        }
                        .buttonStyle(.bordered)
                    }
                }

                // Konuşma Geçmişi
                if !engine.entries.isEmpty {
                    VStack(alignment: .leading, spacing: 10) {
                        Text("Konuşma Akışı")
                            .font(.headline)
                            .padding(.horizontal, 4)

                        ForEach(engine.entries) { entry in
                            SectionCard {
                                VStack(alignment: .leading, spacing: 8) {
                                    HStack {
                                        BadgePill(entry.detectedLanguage, color: AppTheme.primary)
                                        Spacer()
                                        Button {
                                            engine.speakTurkish(entry.translatedText)
                                        } label: {
                                            Image(systemName: "speaker.wave.2")
                                        }
                                        Button {
                                            viewModel.saveTranslation(
                                                mode: "Canlı Ses",
                                                sourceLanguage: entry.detectedLanguage,
                                                original: entry.originalText,
                                                translated: entry.translatedText,
                                                modelContext: modelContext
                                            )
                                        } label: {
                                            Image(systemName: "bookmark")
                                        }
                                    }

                                    Text(entry.originalText)
                                        .font(.caption)
                                        .foregroundStyle(.secondary)
                                    Text(entry.translatedText)
                                        .font(.body.weight(.semibold))
                                }
                            }
                        }
                    }
                }
            }
            .padding()
        }
        .onDisappear {
            engine.stopListening()
        }
    }
}
