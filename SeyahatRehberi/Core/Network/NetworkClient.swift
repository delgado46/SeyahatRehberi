import Foundation

enum NetworkError: LocalizedError {
    case invalidURL
    case missingAPIKey(service: String)
    case httpError(statusCode: Int, message: String)
    case decodingError(Error)
    case offline
    case underlying(Error)

    var errorDescription: String? {
        switch self {
        case .invalidURL:
            return "Geçersiz servis adresi."
        case .missingAPIKey(let service):
            return "\(service) için API anahtarı yapılandırılmamış. Ayarlar > API Yapılandırması bölümünden ekleyebilirsiniz."
        case .httpError(let code, let message):
            return "Sunucu hatası (HTTP \(code)): \(message)"
        case .decodingError:
            return "Sunucudan gelen yanıt işlenemedi."
        case .offline:
            return "İnternet bağlantısı yok. Çevrimdışı kaydedilen rehberlerinize Kaydedilenler sekmesinden ulaşabilirsiniz."
        case .underlying(let error):
            return "Ağ hatası: \(error.localizedDescription)"
        }
    }
}

/// Async/await tabanlı genel amaçlı HTTP istemcisi.
final class NetworkClient: Sendable {
    static let shared = NetworkClient()

    private let session: URLSession
    private let decoder: JSONDecoder
    private let encoder: JSONEncoder

    init(session: URLSession = .shared) {
        self.session = session
        self.decoder = JSONDecoder()
        self.encoder = JSONEncoder()
    }

    func post<RequestBody: Encodable, ResponseBody: Decodable>(
        url: URL,
        headers: [String: String] = [:],
        body: RequestBody,
        timeout: TimeInterval = 45
    ) async throws -> ResponseBody {
        var request = URLRequest(url: url, timeoutInterval: timeout)
        request.httpMethod = "POST"
        request.setValue("application/json", forHTTPHeaderField: "Content-Type")
        for (key, value) in headers {
            request.setValue(value, forHTTPHeaderField: key)
        }
        request.httpBody = try encoder.encode(body)

        return try await execute(request)
    }

    func get<ResponseBody: Decodable>(
        url: URL,
        headers: [String: String] = [:],
        timeout: TimeInterval = 30
    ) async throws -> ResponseBody {
        var request = URLRequest(url: url, timeoutInterval: timeout)
        request.httpMethod = "GET"
        for (key, value) in headers {
            request.setValue(value, forHTTPHeaderField: key)
        }

        return try await execute(request)
    }

    private func execute<ResponseBody: Decodable>(_ request: URLRequest) async throws -> ResponseBody {
        do {
            let (data, response) = try await session.data(for: request)
            guard let httpResponse = response as? HTTPURLResponse else {
                throw NetworkError.httpError(statusCode: -1, message: "Geçersiz HTTP yanıtı")
            }

            guard (200...299).contains(httpResponse.statusCode) else {
                let serverMessage = String(data: data, encoding: .utf8) ?? "Bilinmeyen hata"
                throw NetworkError.httpError(statusCode: httpResponse.statusCode, message: String(serverMessage.prefix(300)))
            }

            do {
                return try decoder.decode(ResponseBody.self, from: data)
            } catch {
                throw NetworkError.decodingError(error)
            }
        } catch let error as NetworkError {
            throw error
        } catch let urlError as URLError where urlError.code == .notConnectedToInternet || urlError.code == .networkConnectionLost {
            throw NetworkError.offline
        } catch {
            throw NetworkError.underlying(error)
        }
    }
}
