import Foundation

/// OpenAI uyumlu LLM API istemcisi (OpenAI, OpenRouter, Azure, Gemini OpenAI-Compat).
/// Yapılandırılmış JSON veya düz Türkçe metin çıktısı üretir.
final class LLMService: Sendable {
    static let shared = LLMService()

    private let client: NetworkClient
    private let config: AppConfiguration

    init(client: NetworkClient = .shared, config: AppConfiguration = .shared) {
        self.client = client
        self.config = config
    }

    struct ChatMessage: Codable, Sendable {
        let role: String
        let content: String
    }

    private struct ChatCompletionRequest: Encodable {
        let model: String
        let messages: [ChatMessage]
        let temperature: Double
        let response_format: ResponseFormat?

        struct ResponseFormat: Encodable {
            let type: String
        }
    }

    private struct ChatCompletionResponse: Decodable {
        let choices: [Choice]

        struct Choice: Decodable {
            let message: Message
            struct Message: Decodable {
                let content: String
            }
        }
    }

    /// Düz Türkçe metin yanıtı alır.
    func completeText(
        systemPrompt: String,
        messages: [ChatMessage],
        temperature: Double = 0.3
    ) async throws -> String {
        guard let apiKey = config.llmAPIKey else {
            throw NetworkError.missingAPIKey(service: "Yapay Zeka (LLM)")
        }

        let endpoint = config.llmBaseURL.appendingPathComponent("chat/completions")
        var fullMessages = [ChatMessage(role: "system", content: systemPrompt)]
        fullMessages.append(contentsOf: messages)

        let payload = ChatCompletionRequest(
            model: config.llmModelName,
            messages: fullMessages,
            temperature: temperature,
            response_format: nil
        )

        let response: ChatCompletionResponse = try await client.post(
            url: endpoint,
            headers: ["Authorization": "Bearer \(apiKey)"],
            body: payload,
            timeout: 60
        )

        guard let content = response.choices.first?.message.content else {
            throw NetworkError.httpError(statusCode: 500, message: "Boş model yanıtı")
        }
        return content.trimmingCharacters(in: .whitespacesAndNewlines)
    }

    /// Yapılandırılmış JSON yanıtını doğrudan `Decodable` modele çevirir.
    func completeJSON<T: Decodable>(
        systemPrompt: String,
        userPrompt: String,
        as type: T.Type,
        temperature: Double = 0.2
    ) async throws -> T {
        guard let apiKey = config.llmAPIKey else {
            throw NetworkError.missingAPIKey(service: "Yapay Zeka (LLM)")
        }

        let endpoint = config.llmBaseURL.appendingPathComponent("chat/completions")
        let payload = ChatCompletionRequest(
            model: config.llmModelName,
            messages: [
                ChatMessage(role: "system", content: systemPrompt + "\nSadece geçerli JSON döndür, ek açıklama veya markdown kod bloğu ekleme."),
                ChatMessage(role: "user", content: userPrompt)
            ],
            temperature: temperature,
            response_format: .init(type: "json_object")
        )

        let response: ChatCompletionResponse = try await client.post(
            url: endpoint,
            headers: ["Authorization": "Bearer \(apiKey)"],
            body: payload,
            timeout: 60
        )

        guard let rawContent = response.choices.first?.message.content else {
            throw NetworkError.httpError(statusCode: 500, message: "Boş JSON yanıtı")
        }

        let cleanedJSON = stripMarkdownCodeFences(rawContent)
        guard let data = cleanedJSON.data(using: .utf8) else {
            throw NetworkError.decodingError(NSError(domain: "LLMService", code: -1))
        }

        do {
            return try JSONDecoder().decode(T.self, from: data)
        } catch {
            throw NetworkError.decodingError(error)
        }
    }

    private func stripMarkdownCodeFences(_ text: String) -> String {
        var result = text.trimmingCharacters(in: .whitespacesAndNewlines)
        if result.hasPrefix("```json") {
            result = String(result.dropFirst(7))
        } else if result.hasPrefix("```") {
            result = String(result.dropFirst(3))
        }
        if result.hasSuffix("```") {
            result = String(result.dropLast(3))
        }
        return result.trimmingCharacters(in: .whitespacesAndNewlines)
    }
}
