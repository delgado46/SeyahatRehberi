import AVFoundation
import Foundation
import NaturalLanguage
import Observation
import Speech

/// Ortamda konuşulan yabancı dili dinler, otomatik dil algılayarak gerçek zamanlı Türkçeye çevirir
/// ve isteğe bağlı olarak `AVSpeechSynthesizer` ile Türkçe seslendirir.
@MainActor
@Observable
final class LiveSpeechTranslationEngine: NSObject {
    struct TranscriptEntry: Identifiable, Hashable {
        let id = UUID()
        let timestamp: Date
        let detectedLanguage: String
        let originalText: String
        let translatedText: String
    }

    enum ListeningLanguageOption: String, CaseIterable, Identifiable {
        case auto = "auto"
        case english = "en-US"
        case italian = "it-IT"
        case french = "fr-FR"
        case german = "de-DE"
        case spanish = "es-ES"
        case japanese = "ja-JP"
        case korean = "ko-KR"
        case arabic = "ar-SA"
        case greek = "el-GR"
        case russian = "ru-RU"

        var id: String { rawValue }

        var displayName: String {
            switch self {
            case .auto: return "Otomatik Algıla"
            case .english: return "İngilizce"
            case .italian: return "İtalyanca"
            case .french: return "Fransızca"
            case .german: return "Almanca"
            case .spanish: return "İspanyolca"
            case .japanese: return "Japonca"
            case .korean: return "Korece"
            case .arabic: return "Arapça"
            case .greek: return "Yunanca"
            case .russian: return "Rusça"
            }
        }
    }

    var isListening: Bool = false
    var autoSpeakTurkish: Bool = true
    var selectedLanguage: ListeningLanguageOption = .auto
    var detectedLanguageName: String = "Hazır"
    var liveOriginalText: String = ""
    var liveTranslatedText: String = ""
    var entries: [TranscriptEntry] = []
    var audioLevel: Float = 0
    var errorMessage: String?

    private let audioEngine = AVAudioEngine()
    private let synthesizer = AVSpeechSynthesizer()
    private var recognitionRequest: SFSpeechAudioBufferRecognitionRequest?
    private var recognitionTask: SFSpeechRecognitionTask?
    private var speechRecognizer: SFSpeechRecognizer?
    private var translationTask: Task<Void, Never>?
    private var lastCommittedSource: String = ""
    private var autoLocaleCandidateIndex: Int = 0

    /// Otomatik algılamada desteklenen birincil konuşma dilleri.
    private let autoLocaleOrder: [String] = ["en-US", "de-DE", "fr-FR", "it-IT", "es-ES"]

    override init() {
        super.init()
    }

    func toggleListening() {
        if isListening {
            stopListening()
        } else {
            Task {
                await startListening()
            }
        }
    }

    func startListening() async {
        errorMessage = nil

        let speechAuthorized = await requestSpeechAuthorization()
        guard speechAuthorized else {
            errorMessage = "Konuşma tanıma izni verilmedi. Ayarlar'dan izin verebilirsiniz."
            return
        }

        let micAuthorized = await requestMicrophoneAuthorization()
        guard micAuthorized else {
            errorMessage = "Mikrofon izni verilmedi. Canlı dinleme için mikrofon gereklidir."
            return
        }

        stopListening()

        let localeIdentifier = selectedLanguage == .auto
            ? autoLocaleOrder[autoLocaleCandidateIndex % autoLocaleOrder.count]
            : selectedLanguage.rawValue

        guard let recognizer = SFSpeechRecognizer(locale: Locale(identifier: localeIdentifier)),
              recognizer.isAvailable else {
            errorMessage = "Seçili dil için konuşma tanıma şu anda kullanılamıyor."
            return
        }

        self.speechRecognizer = recognizer

        do {
            let audioSession = AVAudioSession.sharedInstance()
            try audioSession.setCategory(.playAndRecord, mode: .measurement, options: [.duckOthers, .defaultToSpeaker, .allowBluetooth])
            try audioSession.setActive(true, options: .notifyOthersOnDeactivation)

            let request = SFSpeechAudioBufferRecognitionRequest()
            request.shouldReportPartialResults = true
            request.addsPunctuation = true
            self.recognitionRequest = request

            let inputNode = audioEngine.inputNode
            let recordingFormat = inputNode.outputFormat(forBus: 0)
            inputNode.removeTap(onBus: 0)
            inputNode.installTap(onBus: 0, bufferSize: 1024, format: recordingFormat) { [weak self] buffer, _ in
                self?.recognitionRequest?.append(buffer)
                let rms = Self.computeRMS(buffer: buffer)
                Task { @MainActor [weak self] in
                    self?.audioLevel = rms
                }
            }

            audioEngine.prepare()
            try audioEngine.start()

            isListening = true
            detectedLanguageName = selectedLanguage == .auto ? "Dinleniyor (Otomatik)..." : selectedLanguage.displayName

            recognitionTask = recognizer.recognitionTask(with: request) { [weak self] result, error in
                Task { @MainActor [weak self] in
                    guard let self else { return }
                    if let result {
                        let transcription = result.bestTranscription.formattedString
                        self.liveOriginalText = transcription
                        self.scheduleDebouncedTranslation(for: transcription, isFinal: result.isFinal)
                    }
                    if let error {
                        if self.isListening {
                            self.errorMessage = "Dinleme durdu: \(error.localizedDescription)"
                            self.stopListening()
                        }
                    }
                }
            }
        } catch {
            errorMessage = "Ses oturumu başlatılamadı: \(error.localizedDescription)"
            stopListening()
        }
    }

    func stopListening() {
        translationTask?.cancel()
        audioEngine.stop()
        audioEngine.inputNode.removeTap(onBus: 0)
        recognitionRequest?.endAudio()
        recognitionTask?.cancel()

        recognitionRequest = nil
        recognitionTask = nil
        isListening = false
        audioLevel = 0

        commitCurrentLineIfNeeded()
    }

    func speakTurkish(_ text: String) {
        let cleaned = text.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !cleaned.isEmpty else { return }

        if synthesizer.isSpeaking {
            synthesizer.stopSpeaking(at: .immediate)
        }

        let utterance = AVSpeechUtterance(string: cleaned)
        utterance.voice = AVSpeechSynthesisVoice(language: "tr-TR")
        utterance.rate = AVSpeechUtteranceDefaultSpeechRate
        synthesizer.speak(utterance)
    }

    func clearSession() {
        liveOriginalText = ""
        liveTranslatedText = ""
        lastCommittedSource = ""
        entries.removeAll()
    }

    /// Otomatik modda ortam dili farklı algılanırsa bir sonraki dile hızlıca geçilebilir.
    func cycleAutoLanguage() async {
        autoLocaleCandidateIndex = (autoLocaleCandidateIndex + 1) % autoLocaleOrder.count
        if isListening {
            await startListening()
        }
    }

    private func scheduleDebouncedTranslation(for text: String, isFinal: Bool) {
        let trimmed = text.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !trimmed.isEmpty else { return }

        // Otomatik dil algılama: NLLanguageRecognizer ile baskın dili tespit et
        let localDetection = TravelGuideOrchestrator.shared.detectLanguageLocal(trimmed)
        if localDetection.code != "und" {
            detectedLanguageName = localDetection.name
        }

        translationTask?.cancel()
        translationTask = Task {
            if !isFinal {
                try? await Task.sleep(for: .milliseconds(550))
            }
            guard !Task.isCancelled else { return }

            do {
                let result = try await TravelGuideOrchestrator.shared.translateToTurkish(
                    text: trimmed,
                    hintLanguageCode: selectedLanguage == .auto ? localDetection.code : selectedLanguage.rawValue
                )
                guard !Task.isCancelled else { return }

                self.detectedLanguageName = result.detectedLanguageName
                self.liveTranslatedText = result.translatedText

                if isFinal {
                    self.appendEntry(
                        language: result.detectedLanguageName,
                        original: trimmed,
                        translated: result.translatedText
                    )
                    if self.autoSpeakTurkish {
                        self.speakTurkish(result.translatedText)
                    }
                }
            } catch {
                self.errorMessage = error.localizedDescription
            }
        }
    }

    private func commitCurrentLineIfNeeded() {
        let orig = liveOriginalText.trimmingCharacters(in: .whitespacesAndNewlines)
        let trans = liveTranslatedText.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !orig.isEmpty, !trans.isEmpty, orig != lastCommittedSource else { return }
        appendEntry(language: detectedLanguageName, original: orig, translated: trans)
        if autoSpeakTurkish {
            speakTurkish(trans)
        }
    }

    private func appendEntry(language: String, original: String, translated: String) {
        lastCommittedSource = original
        entries.insert(
            TranscriptEntry(
                timestamp: .now,
                detectedLanguage: language,
                originalText: original,
                translatedText: translated
            ),
            at: 0
        )
    }

    private func requestSpeechAuthorization() async -> Bool {
        await withCheckedContinuation { continuation in
            SFSpeechRecognizer.requestAuthorization { status in
                continuation.resume(returning: status == .authorized)
            }
        }
    }

    private func requestMicrophoneAuthorization() async -> Bool {
        await AVAudioApplication.requestRecordPermission()
    }

    private nonisolated static func computeRMS(buffer: AVAudioPCMBuffer) -> Float {
        guard let channelData = buffer.floatChannelData?[0] else { return 0 }
        let frameLength = Int(buffer.frameLength)
        guard frameLength > 0 else { return 0 }
        var sum: Float = 0
        for i in 0..<frameLength {
            let sample = channelData[i]
            sum += sample * sample
        }
        let rms = sqrt(sum / Float(frameLength))
        return min(max(rms * 8, 0), 1)
    }
}
