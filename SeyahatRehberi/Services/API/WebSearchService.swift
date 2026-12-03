import Foundation

/// Güncel ülke kuralları, vize, etkinlik ve ulaşım bilgileri için Web Arama API servisi (Tavily uyumlu).
final class WebSearchService: Sendable {
    static let shared = WebSearchService()

    private let client: NetworkClient
    private let config: AppConfiguration

    init(client: NetworkClient = .shared, config: AppConfiguration = .shared) {
        self.client = client
        self.config = config
    }

    private struct TavilySearchRequest: Encodable {
        let api_key: String
        let query: String
        let search_depth: String
        let max_results: Int
        let include_answer: Bool
    }

    private struct TavilySearchResponse: Decodable {
        let answer: String?
        let results: [ResultItem]

        struct ResultItem: Decodable {
            let title: String
            let url: String
            let content: String
        }
    }

    struct WebSearchOutcome: Sendable {
        let quickAnswer: String?
        let citations: [SourceCitation]
    }

    /// Güncel kaynakları web üzerinde arar ve doğrulanmış kaynak listesi döndürür.
    func search(query: String, maxResults: Int = 5) async throws -> WebSearchOutcome {
        guard let apiKey = config.webSearchAPIKey else {
            throw NetworkError.missingAPIKey(service: "Web Arama (Tavily)")
        }

        let endpoint = config.webSearchBaseURL.appendingPathComponent("search")
        let body = TavilySearchRequest(
            api_key: apiKey,
            query: query,
            search_depth: "basic",
            max_results: maxResults,
            include_answer: true
        )

        let response: TavilySearchResponse = try await client.post(
            url: endpoint,
            body: body,
            timeout: 25
        )

        let citations = response.results.map { item in
            SourceCitation(
                title: item.title,
                urlString: item.url,
                snippet: String(item.content.prefix(260))
            )
        }

        return WebSearchOutcome(quickAnswer: response.answer, citations: citations)
    }
}
