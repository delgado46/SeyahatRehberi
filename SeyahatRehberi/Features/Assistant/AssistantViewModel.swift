import Foundation
import Observation
import SwiftData

/// Web araması destekli Ülke Araştırma ve Soru-Cevap Asistanı ViewModel'i.
@MainActor
@Observable
final class AssistantViewModel {
    struct QuickTopic: Identifiable {
        let id = UUID()
        let title: String
        let icon: String
        let promptTemplate: (String) -> String
    }

    var countryContext: String = "İtalya"
    var inputText: String = ""
    var isSearchingAndAnswering: Bool = false
    var errorMessage: String?

    let quickTopics: [QuickTopic] = [
        QuickTopic(title: "Priz Tipi", icon: "powerplug.fill") { "\($0) için hangi priz tipi ve adaptör gerekiyor?" },
        QuickTopic(title: "Bahşiş Kültürü", icon: "hand.thumbsup.fill") { "\($0) restoran ve taksilerde bahşiş kültürü nasıldır?" },
        QuickTopic(title: "Yerel Kurallar", icon: "exclamationmark.shield.fill") { "\($0) seyahatinde turistlerin bilmesi gereken önemli yerel kurallar ve yasaklar neler?" },
        QuickTopic(title: "Güvenlik", icon: "cross.case.fill") { "\($0) için güvenlik önerileri, dolandırıcılık uyarıları ve acil telefon numaraları neler?" },
        QuickTopic(title: "Vize & Giriş", icon: "person.text.rectangle.fill") { "Türk vatandaşları için \($0) güncel vize ve giriş kuralları nelerdir?" },
        QuickTopic(title: "SIM / eSIM", icon: "simcard.fill") { "\($0) için en pratik yerel SIM kart ve eSIM seçenekleri nelerdir?" },
        QuickTopic(title: "Güncel Etkinlikler", icon: "sparkles") { "\($0) için bu dönem öne çıkan güncel etkinlikler, festivaller veya ulaşım duyuruları neler?" },
        QuickTopic(title: "Ödeme & Nakit", icon: "creditcard.fill") { "\($0) içinde kredi kartı yaygın mı, ne kadar nakit taşımak gerekir?" }
    ]

    func sendMessage(
        customPrompt: String? = nil,
        existingMessages: [AssistantMessageRecord],
        modelContext: ModelContext
    ) async {
        let question = (customPrompt ?? inputText).trimmingCharacters(in: .whitespacesAndNewlines)
        guard !question.isEmpty else { return }

        if customPrompt == nil {
            inputText = ""
        }
        errorMessage = nil

        let country = countryContext.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty
            ? "Yurt Dışı"
            : countryContext.trimmingCharacters(in: .whitespacesAndNewlines)

        let userRecord = AssistantMessageRecord(
            countryContext: country,
            isUser: true,
            content: question
        )
        modelContext.insert(userRecord)
        try? modelContext.save()

        isSearchingAndAnswering = true

        let history: [LLMService.ChatMessage] = existingMessages
            .filter { $0.countryContext == country }
            .suffix(6)
            .map { LLMService.ChatMessage(role: $0.isUser ? "user" : "assistant", content: $0.content) }

        do {
            let outcome = try await TravelGuideOrchestrator.shared.askCountryAssistant(
                question: question,
                countryContext: country,
                conversationHistory: history
            )

            let assistantRecord = AssistantMessageRecord(
                countryContext: country,
                isUser: false,
                content: outcome.answer,
                citations: outcome.citations
            )
            modelContext.insert(assistantRecord)
            try? modelContext.save()
        } catch {
            errorMessage = error.localizedDescription
        }

        isSearchingAndAnswering = false
    }

    func toggleBookmark(_ message: AssistantMessageRecord, modelContext: ModelContext) {
        message.isBookmarked.toggle()
        try? modelContext.save()
    }

    func clearConversation(messages: [AssistantMessageRecord], modelContext: ModelContext) {
        for message in messages where !message.isBookmarked {
            modelContext.delete(message)
        }
        try? modelContext.save()
    }
}
