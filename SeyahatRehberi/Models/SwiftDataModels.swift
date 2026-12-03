import Foundation
import SwiftData

// MARK: - 1. Havalimanı Varış Rehberi

@Model
final class ArrivalGuideRecord {
    var id: UUID
    var createdAt: Date
    var airportName: String
    var airportCode: String
    var city: String
    var country: String
    var destinationAddress: String
    var currencyCode: String
    var summary: String
    var steps: [ArrivalStep]
    var touristPasses: [TouristPassRecommendation]
    var isSavedOffline: Bool

    @Relationship(deleteRule: .cascade, inverse: \TransportOptionRecord.arrivalGuide)
    var transportOptions: [TransportOptionRecord]

    init(
        id: UUID = UUID(),
        createdAt: Date = .now,
        airportName: String,
        airportCode: String,
        city: String,
        country: String,
        destinationAddress: String,
        currencyCode: String,
        summary: String,
        steps: [ArrivalStep],
        touristPasses: [TouristPassRecommendation],
        isSavedOffline: Bool = true,
        transportOptions: [TransportOptionRecord] = []
    ) {
        self.id = id
        self.createdAt = createdAt
        self.airportName = airportName
        self.airportCode = airportCode
        self.city = city
        self.country = country
        self.destinationAddress = destinationAddress
        self.currencyCode = currencyCode
        self.summary = summary
        self.steps = steps
        self.touristPasses = touristPasses
        self.isSavedOffline = isSavedOffline
        self.transportOptions = transportOptions
    }

    var cheapestOption: TransportOptionRecord? {
        transportOptions.min(by: { $0.estimatedCostTRY < $1.estimatedCostTRY })
    }

    var fastestOption: TransportOptionRecord? {
        transportOptions.min(by: { $0.estimatedMinutes < $1.estimatedMinutes })
    }
}

@Model
final class TransportOptionRecord {
    var id: UUID
    var modeRawValue: String
    var providerName: String
    var routeLineName: String
    var estimatedMinutes: Int
    var estimatedCostLocal: Double
    var currencyCode: String
    var estimatedCostTRY: Double
    var transfersCount: Int
    var operatingHours: String
    var luggageFriendliness: String
    var notes: String
    var boardingPoint: String
    var transitLegs: [TransitLeg]

    var arrivalGuide: ArrivalGuideRecord?

    @Relationship(deleteRule: .cascade)
    var ticketGuide: TicketGuideRecord?

    var mode: TransportMode {
        get { TransportMode(rawValue: modeRawValue) ?? .bus }
        set { modeRawValue = newValue.rawValue }
    }

    init(
        id: UUID = UUID(),
        mode: TransportMode,
        providerName: String,
        routeLineName: String,
        estimatedMinutes: Int,
        estimatedCostLocal: Double,
        currencyCode: String,
        estimatedCostTRY: Double,
        transfersCount: Int,
        operatingHours: String,
        luggageFriendliness: String,
        notes: String,
        boardingPoint: String,
        transitLegs: [TransitLeg] = [],
        ticketGuide: TicketGuideRecord? = nil
    ) {
        self.id = id
        self.modeRawValue = mode.rawValue
        self.providerName = providerName
        self.routeLineName = routeLineName
        self.estimatedMinutes = estimatedMinutes
        self.estimatedCostLocal = estimatedCostLocal
        self.currencyCode = currencyCode
        self.estimatedCostTRY = estimatedCostTRY
        self.transfersCount = transfersCount
        self.operatingHours = operatingHours
        self.luggageFriendliness = luggageFriendliness
        self.notes = notes
        self.boardingPoint = boardingPoint
        self.transitLegs = transitLegs
        self.ticketGuide = ticketGuide
    }
}

// MARK: - 2. Bilet Satın Alma Rehberi

@Model
final class TicketGuideRecord {
    var id: UUID
    var createdAt: Date
    var title: String
    var category: String
    var city: String
    var priceSummary: String
    var channels: [TicketPurchaseChannel]
    var touristPasses: [TouristPassRecommendation]
    var validationRules: String
    var insiderTips: [String]
    var isBookmarked: Bool

    init(
        id: UUID = UUID(),
        createdAt: Date = .now,
        title: String,
        category: String,
        city: String,
        priceSummary: String,
        channels: [TicketPurchaseChannel],
        touristPasses: [TouristPassRecommendation],
        validationRules: String,
        insiderTips: [String],
        isBookmarked: Bool = false
    ) {
        self.id = id
        self.createdAt = createdAt
        self.title = title
        self.category = category
        self.city = city
        self.priceSummary = priceSummary
        self.channels = channels
        self.touristPasses = touristPasses
        self.validationRules = validationRules
        self.insiderTips = insiderTips
        self.isBookmarked = isBookmarked
    }
}

// MARK: - 3. Rota, Gezi ve Yeme İçme Planlayıcı

@Model
final class TravelRouteRecord {
    var id: UUID
    var createdAt: Date
    var city: String
    var country: String
    var title: String
    var dayNumber: Int
    var overview: String
    var estimatedWalkingKm: Double
    var isSavedOffline: Bool

    @Relationship(deleteRule: .cascade, inverse: \RouteStopRecord.route)
    var stops: [RouteStopRecord]

    @Relationship(deleteRule: .cascade, inverse: \RestaurantRecord.route)
    var restaurants: [RestaurantRecord]

    init(
        id: UUID = UUID(),
        createdAt: Date = .now,
        city: String,
        country: String,
        title: String,
        dayNumber: Int,
        overview: String,
        estimatedWalkingKm: Double,
        isSavedOffline: Bool = true,
        stops: [RouteStopRecord] = [],
        restaurants: [RestaurantRecord] = []
    ) {
        self.id = id
        self.createdAt = createdAt
        self.city = city
        self.country = country
        self.title = title
        self.dayNumber = dayNumber
        self.overview = overview
        self.estimatedWalkingKm = estimatedWalkingKm
        self.isSavedOffline = isSavedOffline
        self.stops = stops
        self.restaurants = restaurants
    }

    var sortedStops: [RouteStopRecord] {
        stops.sorted(by: { $0.orderIndex < $1.orderIndex })
    }
}

@Model
final class RouteStopRecord {
    var id: UUID
    var orderIndex: Int
    var name: String
    var localName: String
    var category: String
    var shortDescription: String
    var visitDurationMinutes: Int
    var recommendedTimeSlot: String
    var latitude: Double
    var longitude: Double
    var address: String
    var transitTipFromPrevious: String
    var requiresTicket: Bool

    var route: TravelRouteRecord?

    @Relationship(deleteRule: .cascade)
    var ticketGuide: TicketGuideRecord?

    init(
        id: UUID = UUID(),
        orderIndex: Int,
        name: String,
        localName: String,
        category: String,
        shortDescription: String,
        visitDurationMinutes: Int,
        recommendedTimeSlot: String,
        latitude: Double,
        longitude: Double,
        address: String,
        transitTipFromPrevious: String,
        requiresTicket: Bool,
        ticketGuide: TicketGuideRecord? = nil
    ) {
        self.id = id
        self.orderIndex = orderIndex
        self.name = name
        self.localName = localName
        self.category = category
        self.shortDescription = shortDescription
        self.visitDurationMinutes = visitDurationMinutes
        self.recommendedTimeSlot = recommendedTimeSlot
        self.latitude = latitude
        self.longitude = longitude
        self.address = address
        self.transitTipFromPrevious = transitTipFromPrevious
        self.requiresTicket = requiresTicket
        self.ticketGuide = ticketGuide
    }
}

@Model
final class RestaurantRecord {
    var id: UUID
    var name: String
    var nearStopName: String
    var cuisineType: String
    var budgetTierRawValue: String
    var tasteTagRawValues: [String]
    var openingHours: String
    var priceRangeText: String
    var signatureDishes: [String]
    var address: String
    var latitude: Double
    var longitude: Double
    var reservationTip: String

    var route: TravelRouteRecord?

    var budgetTier: BudgetTier {
        get { BudgetTier(rawValue: budgetTierRawValue) ?? .moderate }
        set { budgetTierRawValue = newValue.rawValue }
    }

    var tasteTags: [TastePreference] {
        tasteTagRawValues.compactMap { TastePreference(rawValue: $0) }
    }

    init(
        id: UUID = UUID(),
        name: String,
        nearStopName: String,
        cuisineType: String,
        budgetTier: BudgetTier,
        tasteTags: [TastePreference],
        openingHours: String,
        priceRangeText: String,
        signatureDishes: [String],
        address: String,
        latitude: Double,
        longitude: Double,
        reservationTip: String
    ) {
        self.id = id
        self.name = name
        self.nearStopName = nearStopName
        self.cuisineType = cuisineType
        self.budgetTierRawValue = budgetTier.rawValue
        self.tasteTagRawValues = tasteTags.map(\.rawValue)
        self.openingHours = openingHours
        self.priceRangeText = priceRangeText
        self.signatureDishes = signatureDishes
        self.address = address
        self.latitude = latitude
        self.longitude = longitude
        self.reservationTip = reservationTip
    }
}

// MARK: - 4. Çeviri Kayıtları

@Model
final class SavedTranslationRecord {
    var id: UUID
    var createdAt: Date
    var sourceMode: String // "Canlı Ses", "Ekran Görüntüsü", "Canlı Kamera"
    var sourceLanguageName: String
    var originalText: String
    var translatedText: String

    init(
        id: UUID = UUID(),
        createdAt: Date = .now,
        sourceMode: String,
        sourceLanguageName: String,
        originalText: String,
        translatedText: String
    ) {
        self.id = id
        self.createdAt = createdAt
        self.sourceMode = sourceMode
        self.sourceLanguageName = sourceLanguageName
        self.originalText = originalText
        self.translatedText = translatedText
    }
}

// MARK: - 5. Ülke Araştırma & Soru-Cevap Asistanı

@Model
final class AssistantMessageRecord {
    var id: UUID
    var createdAt: Date
    var countryContext: String
    var isUser: Bool
    var content: String
    var citations: [SourceCitation]
    var isBookmarked: Bool

    init(
        id: UUID = UUID(),
        createdAt: Date = .now,
        countryContext: String,
        isUser: Bool,
        content: String,
        citations: [SourceCitation] = [],
        isBookmarked: Bool = false
    ) {
        self.id = id
        self.createdAt = createdAt
        self.countryContext = countryContext
        self.isUser = isUser
        self.content = content
        self.citations = citations
        self.isBookmarked = isBookmarked
    }
}

// MARK: - DTO -> SwiftData Dönüştürücüler

extension TicketGuideRecord {
    convenience init(from dto: TicketGuideDTO, isBookmarked: Bool = false) {
        self.init(
            title: dto.title,
            category: dto.category,
            city: dto.city,
            priceSummary: dto.priceSummary,
            channels: dto.channels,
            touristPasses: dto.touristPasses,
            validationRules: dto.validationRules,
            insiderTips: dto.insiderTips,
            isBookmarked: isBookmarked
        )
    }
}

extension ArrivalGuideRecord {
    convenience init(from dto: ArrivalPlanDTO) {
        let optionRecords = dto.transportOptions.map { opt in
            TransportOptionRecord(
                mode: opt.mode,
                providerName: opt.providerName,
                routeLineName: opt.routeLineName,
                estimatedMinutes: opt.estimatedMinutes,
                estimatedCostLocal: opt.estimatedCostLocal,
                currencyCode: opt.currencyCode,
                estimatedCostTRY: opt.estimatedCostTRY,
                transfersCount: opt.transfersCount,
                operatingHours: opt.operatingHours,
                luggageFriendliness: opt.luggageFriendliness,
                notes: opt.notes,
                boardingPoint: opt.boardingPoint,
                transitLegs: opt.transitLegs ?? [],
                ticketGuide: TicketGuideRecord(from: opt.ticketGuide)
            )
        }

        self.init(
            airportName: dto.airportName,
            airportCode: dto.airportCode,
            city: dto.city,
            country: dto.country,
            destinationAddress: dto.destinationAddress,
            currencyCode: dto.currencyCode,
            summary: dto.summary,
            steps: dto.arrivalSteps,
            touristPasses: dto.touristPasses,
            isSavedOffline: true,
            transportOptions: optionRecords
        )
    }
}

extension TravelRouteRecord {
    convenience init(from dto: TravelRouteDTO) {
        let stopRecords = dto.stops.map { stop in
            RouteStopRecord(
                orderIndex: stop.orderIndex,
                name: stop.name,
                localName: stop.localName,
                category: stop.category,
                shortDescription: stop.shortDescription,
                visitDurationMinutes: stop.visitDurationMinutes,
                recommendedTimeSlot: stop.recommendedTimeSlot,
                latitude: stop.latitude,
                longitude: stop.longitude,
                address: stop.address,
                transitTipFromPrevious: stop.transitTipFromPrevious,
                requiresTicket: stop.requiresTicket,
                ticketGuide: stop.ticketGuide.map { TicketGuideRecord(from: $0) }
            )
        }

        let restaurantRecords = dto.restaurants.map { rest in
            RestaurantRecord(
                name: rest.name,
                nearStopName: rest.nearStopName,
                cuisineType: rest.cuisineType,
                budgetTier: rest.budgetTier,
                tasteTags: rest.tasteTags,
                openingHours: rest.openingHours,
                priceRangeText: rest.priceRangeText,
                signatureDishes: rest.signatureDishes,
                address: rest.address,
                latitude: rest.latitude,
                longitude: rest.longitude,
                reservationTip: rest.reservationTip
            )
        }

        self.init(
            city: dto.city,
            country: dto.country,
            title: dto.title,
            dayNumber: dto.dayNumber,
            overview: dto.overview,
            estimatedWalkingKm: dto.estimatedWalkingKm,
            isSavedOffline: true,
            stops: stopRecords,
            restaurants: restaurantRecords
        )
    }
}
