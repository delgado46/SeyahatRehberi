import CoreGraphics
import Foundation

// MARK: - Domain Value Types (Codable for both API & SwiftData)

enum TransportMode: String, Codable, CaseIterable, Identifiable, Sendable {
    case metro = "Metro"
    case train = "Tren"
    case bus = "Otobüs"
    case airportShuttle = "Havalimanı Servisi"
    case taxi = "Taksi"
    case rideHailing = "Araç Çağırma"

    var id: String { rawValue }

    var systemImage: String {
        switch self {
        case .metro: return "tram.fill.tunnel"
        case .train: return "train.side.front.car"
        case .bus: return "bus.fill"
        case .airportShuttle: return "bus.doubledecker.fill"
        case .taxi: return "car.fill"
        case .rideHailing: return "iphone.and.arrow.forward"
        }
    }
}

enum TransportSortOption: String, CaseIterable, Identifiable {
    case recommended = "Önerilen"
    case cheapest = "En Ucuz"
    case fastest = "En Hızlı"

    var id: String { rawValue }
}

enum BudgetTier: String, Codable, CaseIterable, Identifiable, Sendable {
    case budget = "Ekonomik (₺)"
    case moderate = "Orta (₺₺)"
    case upscale = "Üst Segment (₺₺₺)"

    var id: String { rawValue }

    var shortSymbol: String {
        switch self {
        case .budget: return "₺"
        case .moderate: return "₺₺"
        case .upscale: return "₺₺₺"
        }
    }
}

enum TastePreference: String, Codable, CaseIterable, Identifiable, Sendable {
    case localClassic = "Yerel Klasik"
    case streetFood = "Sokak Lezzeti"
    case halalFriendly = "Helal Dostu"
    case vegetarian = "Vejetaryen"
    case seafood = "Deniz Ürünleri"
    case cafeDessert = "Kahve & Tatlı"

    var id: String { rawValue }
}

enum TicketChannelType: String, Codable, CaseIterable, Identifiable, Sendable {
    case physicalDesk = "Fiziksel Gişe"
    case ticketMachine = "Bilet Otomatı"
    case mobileApp = "Resmi Mobil Uygulama"
    case website = "Resmi Web Sitesi"
    case contactlessCard = "Temassız Kart / Apple Pay"

    var id: String { rawValue }

    var systemImage: String {
        switch self {
        case .physicalDesk: return "person.crop.rectangle.fill"
        case .ticketMachine: return "creditcard.and.123"
        case .mobileApp: return "iphone.app.window"
        case .website: return "globe"
        case .contactlessCard: return "wave.3.right.circle.fill"
        }
    }
}

struct ArrivalStep: Codable, Hashable, Identifiable, Sendable {
    var id: UUID = UUID()
    var stepNumber: Int
    var title: String
    var detail: String
    var estimatedMinutes: Int
    var tip: String?

    enum CodingKeys: String, CodingKey {
        case stepNumber, title, detail, estimatedMinutes, tip
    }
}

struct TicketPurchaseChannel: Codable, Hashable, Identifiable, Sendable {
    var id: UUID = UUID()
    var type: TicketChannelType
    var name: String
    var instructions: String
    var urlString: String?

    enum CodingKeys: String, CodingKey {
        case type, name, instructions, urlString
    }
}

struct TouristPassRecommendation: Codable, Hashable, Identifiable, Sendable {
    var id: UUID = UUID()
    var name: String
    var durationText: String
    var priceText: String
    var savingsNote: String
    var whereToBuy: String

    enum CodingKeys: String, CodingKey {
        case name, durationText, priceText, savingsNote, whereToBuy
    }
}

struct SourceCitation: Codable, Hashable, Identifiable, Sendable {
    var id: UUID = UUID()
    var title: String
    var urlString: String
    var snippet: String

    enum CodingKeys: String, CodingKey {
        case title, urlString, snippet
    }
}

// MARK: - Vision / OCR / Live Camera Models

struct RecognizedTextBlock: Identifiable, Hashable, Sendable {
    let id: UUID
    let originalText: String
    var translatedText: String
    /// Vision normalize koordinatları (0...1), sol-üst orijine çevrilmiş UI koordinatları.
    let normalizedRect: CGRect
    let confidence: Float

    init(
        id: UUID = UUID(),
        originalText: String,
        translatedText: String = "",
        normalizedRect: CGRect,
        confidence: Float
    ) {
        self.id = id
        self.originalText = originalText
        self.translatedText = translatedText
        self.normalizedRect = normalizedRect
        self.confidence = confidence
    }
}

// MARK: - API Response Payloads (Structured LLM JSON Outputs)

struct ArrivalPlanDTO: Codable, Sendable {
    let airportName: String
    let airportCode: String
    let city: String
    let country: String
    let destinationAddress: String
    let currencyCode: String
    let summary: String
    let arrivalSteps: [ArrivalStep]
    let transportOptions: [TransportOptionDTO]
    let touristPasses: [TouristPassRecommendation]
}

struct TransitLeg: Codable, Hashable, Identifiable, Sendable {
    var id: UUID = UUID()
    let vehicleType: String // "bus", "metro", "train", "tram", "taxi"
    let lineCode: String    // Örn: "Otobüs 40", "Metro B", "RER B", "FEX"
    let fromStop: String
    let toStop: String
    let direction: String
    let durationMin: Int

    enum CodingKeys: String, CodingKey {
        case vehicleType, lineCode, fromStop, toStop, direction, durationMin
    }
}

struct TransportOptionDTO: Codable, Sendable {
    let mode: TransportMode
    let providerName: String
    let routeLineName: String
    let estimatedMinutes: Int
    let estimatedCostLocal: Double
    let currencyCode: String
    let estimatedCostTRY: Double
    let transfersCount: Int
    let operatingHours: String
    let luggageFriendliness: String
    let notes: String
    let boardingPoint: String
    let transitLegs: [TransitLeg]?
    let ticketGuide: TicketGuideDTO
}

struct TicketGuideDTO: Codable, Sendable {
    let title: String
    let category: String
    let city: String
    let priceSummary: String
    let channels: [TicketPurchaseChannel]
    let touristPasses: [TouristPassRecommendation]
    let validationRules: String
    let insiderTips: [String]
}

struct TravelRouteDTO: Codable, Sendable {
    let city: String
    let country: String
    let title: String
    let dayNumber: Int
    let overview: String
    let estimatedWalkingKm: Double
    let stops: [RouteStopDTO]
    let restaurants: [RestaurantDTO]
}

struct RouteStopDTO: Codable, Sendable {
    let orderIndex: Int
    let name: String
    let localName: String
    let category: String
    let shortDescription: String
    let visitDurationMinutes: Int
    let recommendedTimeSlot: String
    let latitude: Double
    let longitude: Double
    let address: String
    let transitTipFromPrevious: String
    let requiresTicket: Bool
    let ticketGuide: TicketGuideDTO?
}

struct RestaurantDTO: Codable, Sendable {
    let name: String
    let nearStopName: String
    let cuisineType: String
    let budgetTier: BudgetTier
    let tasteTags: [TastePreference]
    let openingHours: String
    let priceRangeText: String
    let signatureDishes: [String]
    let address: String
    let latitude: Double
    let longitude: Double
    let reservationTip: String
}

struct TranslationResultDTO: Codable, Sendable {
    let detectedLanguageName: String
    let detectedLanguageCode: String
    let translatedText: String
}

struct BatchTranslationResponseDTO: Codable, Sendable {
    let detectedLanguageName: String
    let translations: [String]
}

enum HotelAvailabilityStatus: String, Codable, Sendable {
    case available = "Müsait"
    case limited = "Son Odalar"
    case full = "Dolu"
}

struct HotelRoomDTO: Codable, Identifiable, Hashable, Sendable {
    var id: UUID = UUID()
    let name: String
    let sizeSqm: Int
    let bedType: String
    let maxGuests: Int
    let nightlyPriceLocal: Double
    let nightlyPriceTRY: Double
    let breakfastIncluded: Bool
    let amenities: [String]

    enum CodingKeys: String, CodingKey {
        case name, sizeSqm, bedType, maxGuests, nightlyPriceLocal, nightlyPriceTRY, breakfastIncluded, amenities
    }
}

struct HotelRecommendationDTO: Codable, Identifiable, Hashable, Sendable {
    var id: UUID = UUID()
    let name: String
    var propertyType: String?
    let neighborhood: String
    let address: String
    let stars: Int
    let rating: Double
    let reviewCount: Int
    let budgetTier: BudgetTier
    let nightlyPriceLocal: Double
    let currencyCode: String
    let nightlyPriceTRY: Double
    let reviewSummary: String
    let pros: [String]
    let cons: [String]
    let airportTransitNote: String
    let freeCancellation: Bool
    var checkInTime: String?
    var checkOutTime: String?
    var breakfastInfo: String?
    var amenities: [String]?
    var rooms: [HotelRoomDTO]?
    var availabilityStatus: HotelAvailabilityStatus = .available
    var availabilityLabel: String = "Müsait"

    enum CodingKeys: String, CodingKey {
        case name, propertyType, neighborhood, address, stars, rating, reviewCount
        case budgetTier, nightlyPriceLocal, currencyCode, nightlyPriceTRY
        case reviewSummary, pros, cons, airportTransitNote, freeCancellation
        case checkInTime, checkOutTime, breakfastInfo, amenities, rooms
    }
}

struct HotelSearchResponseDTO: Codable, Sendable {
    let hotels: [HotelRecommendationDTO]
}

