import Foundation
import MapKit
import Observation
import SwiftData

/// Havalimanından konaklama adresine varış rehberi iş mantığı (MVVM).
@MainActor
@Observable
final class ArrivalViewModel: NSObject {
    struct AirportSuggestion: Identifiable, Hashable {
        let id = UUID()
        let code: String
        let name: String
        let city: String
        let country: String
        let aliases: String

        var displayLabel: String { "\(name) (\(code))" }
    }

    enum HotelSortMode: String, CaseIterable {
        case rating = "Puan & Yorum"
        case cheapest = "En Ucuz"
    }

    struct FlightLayover: Identifiable, Hashable {
        let id = UUID()
        var airportName: String = ""
        var waitDuration: String = "2s 15dk"
        var baggageNote: String = "Bagaj hedefe doğrudan aktarılır"
    }

    var departureAirportQuery: String = ""
    var layovers: [FlightLayover] = []

    var countryQuery: String = ""
    var countrySuggestions: [String] = []
    var airportQuery: String = "Roma Fiumicino (FCO)"
    var detectedAirport: AirportSuggestion? = AirportSuggestion(code: "FCO", name: "Roma Fiumicino", city: "Roma", country: "İtalya", aliases: "rome italy")
    var airportSuggestions: [AirportSuggestion] = []

    var destinationAddress: String = "Piazza Navona, Roma"
    var destinationNavLink: String = ""
    var destinationLatitude: String = ""
    var destinationLongitude: String = ""
    var destinationNavNote: String = ""
    var isGeocodingAddress: Bool = false
    var navStatusMessage: String?
    var arrivalTime: Date = .now
    var passengerCount: Int = 2

    // Otel Önerisi & Tarih Müsaitlik Durumu
    var checkInDate: Date = Calendar.current.date(byAdding: .day, value: 14, to: Date()) ?? Date()
    var checkOutDate: Date = Calendar.current.date(byAdding: .day, value: 17, to: Date()) ?? Date().addingTimeInterval(259200)
    var onlyShowAvailableHotels: Bool = true
    var hotelSortMode: HotelSortMode = .rating
    var recommendedHotels: [HotelRecommendationDTO] = []
    var isLoadingHotels: Bool = false

    var sortOption: TransportSortOption = .recommended
    var selectedModeFilter: TransportMode? = nil

    var currentGuide: ArrivalGuideRecord?
    var selectedTicketGuide: TicketGuideRecord?

    var addressSuggestions: [MKLocalSearchCompletion] = []
    var isLoading: Bool = false
    var errorMessage: String?
    var saveConfirmationMessage: String?

    private let searchCompleter = MKLocalSearchCompleter()
    private var airportSearchTask: Task<Void, Never>?

    private static let builtInAirports: [AirportSuggestion] = [
        .init(code: "FCO", name: "Roma Fiumicino", city: "Roma", country: "İtalya", aliases: "rome italy leonardo"),
        .init(code: "CIA", name: "Roma Ciampino", city: "Roma", country: "İtalya", aliases: "rome italy"),
        .init(code: "MXP", name: "Milano Malpensa", city: "Milano", country: "İtalya", aliases: "milan italy"),
        .init(code: "BGY", name: "Milano Bergamo", city: "Milano", country: "İtalya", aliases: "milan orio italy"),
        .init(code: "VCE", name: "Venedik Marco Polo", city: "Venedik", country: "İtalya", aliases: "venice italy"),
        .init(code: "CDG", name: "Paris Charles de Gaulle", city: "Paris", country: "Fransa", aliases: "roissy france"),
        .init(code: "ORY", name: "Paris Orly", city: "Paris", country: "Fransa", aliases: "france"),
        .init(code: "LHR", name: "Londra Heathrow", city: "Londra", country: "Birleşik Krallık", aliases: "london uk ingiltere"),
        .init(code: "LGW", name: "Londra Gatwick", city: "Londra", country: "Birleşik Krallık", aliases: "london uk ingiltere"),
        .init(code: "STN", name: "Londra Stansted", city: "Londra", country: "Birleşik Krallık", aliases: "london uk ingiltere"),
        .init(code: "BCN", name: "Barselona El Prat", city: "Barselona", country: "İspanya", aliases: "barcelona spain"),
        .init(code: "MAD", name: "Madrid Barajas", city: "Madrid", country: "İspanya", aliases: "spain"),
        .init(code: "BER", name: "Berlin Brandenburg", city: "Berlin", country: "Almanya", aliases: "germany"),
        .init(code: "FRA", name: "Frankfurt Havalimanı", city: "Frankfurt", country: "Almanya", aliases: "germany"),
        .init(code: "MUC", name: "Münih Franz Josef Strauss", city: "Münih", country: "Almanya", aliases: "munich munchen germany"),
        .init(code: "AMS", name: "Amsterdam Schiphol", city: "Amsterdam", country: "Hollanda", aliases: "netherlands"),
        .init(code: "VIE", name: "Viyana Schwechat", city: "Viyana", country: "Avusturya", aliases: "vienna wien austria"),
        .init(code: "PRG", name: "Prag Václav Havel", city: "Prag", country: "Çekya", aliases: "prague czechia"),
        .init(code: "BUD", name: "Budapeşte Ferenc Liszt", city: "Budapeşte", country: "Macaristan", aliases: "budapest hungary"),
        .init(code: "ATH", name: "Atina Eleftherios Venizelos", city: "Atina", country: "Yunanistan", aliases: "athens greece"),
        .init(code: "ZRH", name: "Zürih Kloten", city: "Zürih", country: "İsviçre", aliases: "zurich switzerland"),
        .init(code: "BRU", name: "Brüksel Zaventem", city: "Brüksel", country: "Belçika", aliases: "brussels belgium"),
        .init(code: "LIS", name: "Lizbon Humberto Delgado", city: "Lizbon", country: "Portekiz", aliases: "lisbon portugal"),
        .init(code: "BEG", name: "Belgrad Nikola Tesla", city: "Belgrad", country: "Sırbistan", aliases: "belgrade serbia"),
        .init(code: "SJJ", name: "Saraybosna Uluslararası", city: "Saraybosna", country: "Bosna Hersek", aliases: "sarajevo bosnia"),
        .init(code: "TBS", name: "Tiflis Shota Rustaveli", city: "Tiflis", country: "Gürcistan", aliases: "tbilisi georgia"),
        .init(code: "GYD", name: "Bakü Haydar Aliyev", city: "Bakü", country: "Azerbaycan", aliases: "baku azerbaijan"),
        .init(code: "HND", name: "Tokyo Haneda", city: "Tokyo", country: "Japonya", aliases: "japan"),
        .init(code: "NRT", name: "Tokyo Narita", city: "Tokyo", country: "Japonya", aliases: "japan"),
        .init(code: "ICN", name: "Seul Incheon", city: "Seul", country: "Güney Kore", aliases: "seoul korea"),
        .init(code: "DXB", name: "Dubai Uluslararası", city: "Dubai", country: "BAE", aliases: "uae"),
        .init(code: "DOH", name: "Doha Hamad Uluslararası", city: "Doha", country: "Katar", aliases: "qatar"),
        .init(code: "BKK", name: "Bangkok Suvarnabhumi", city: "Bangkok", country: "Tayland", aliases: "thailand"),
        .init(code: "SIN", name: "Singapur Changi", city: "Singapur", country: "Singapur", aliases: "singapore"),
        .init(code: "JFK", name: "New York John F. Kennedy", city: "New York", country: "ABD", aliases: "usa amerika nyc"),
        .init(code: "LAX", name: "Los Angeles Uluslararası", city: "Los Angeles", country: "ABD", aliases: "usa amerika"),
        .init(code: "IST", name: "İstanbul Havalimanı", city: "İstanbul", country: "Türkiye", aliases: "istanbul turkey"),
        .init(code: "SAW", name: "İstanbul Sabiha Gökçen", city: "İstanbul", country: "Türkiye", aliases: "istanbul turkey")
    ]

    private static var builtInCountries: [String] {
        Array(Set(builtInAirports.map(\.country))).sorted { $0.localizedCompare($1) == .orderedAscending }
    }

    override init() {
        super.init()
        searchCompleter.delegate = self
        searchCompleter.resultTypes = [.address, .pointOfInterest]
        loadSavedStayNavigation()
    }

    func updateCountryQuery(_ query: String) {
        countryQuery = query
        let normalized = Self.normalizeTR(query)
        guard !normalized.isEmpty else {
            countrySuggestions = []
            return
        }
        countrySuggestions = Self.builtInCountries.filter { country in
            Self.normalizeTR(country).contains(normalized)
        }
        if let exact = Self.builtInCountries.first(where: { Self.normalizeTR($0) == normalized }) {
            let countryAirports = Self.builtInAirports.filter { Self.normalizeTR($0.country) == normalized }
            if let primary = countryAirports.first, detectedAirport?.country != exact {
                detectedAirport = primary
                airportQuery = primary.displayLabel
                destinationAddress = "\(primary.city) Merkez"
                Task { await searchRecommendedHotels() }
            }
        }
    }

    func selectCountry(_ country: String) {
        countryQuery = country
        countrySuggestions = []
        let normCountry = Self.normalizeTR(country)
        let countryAirports = Self.builtInAirports.filter { Self.normalizeTR($0.country).contains(normCountry) }
        if let primary = countryAirports.first {
            detectedAirport = primary
            airportQuery = primary.displayLabel
            destinationAddress = "\(primary.city) Merkez"
            airportSuggestions = countryAirports.count > 1 ? Array(countryAirports.prefix(6)) : []
        } else {
            detectedAirport = nil
            airportQuery = "\(country) Uluslararası Havalimanı"
            destinationAddress = "\(country) Merkez"
            airportSuggestions = []
        }
        if let guide = currentGuide, Self.normalizeTR(guide.country) != normCountry {
            currentGuide = nil
        }
        Task { await searchRecommendedHotels() }
    }

    func clearCountry() {
        countryQuery = ""
        countrySuggestions = []
    }

    func updateAirportQuery(_ query: String) {
        airportQuery = query
        let normalized = Self.normalizeTR(query)
        let normCountry = Self.normalizeTR(countryQuery)
        guard !normalized.isEmpty else {
            detectedAirport = nil
            airportSuggestions = normCountry.isEmpty
                ? []
                : Array(Self.builtInAirports.filter { Self.normalizeTR($0.country).contains(normCountry) }.prefix(6))
            return
        }

        let localMatches = Self.builtInAirports.filter { ap in
            let fields = Self.normalizeTR("\(ap.code) \(ap.name) \(ap.city) \(ap.country) \(ap.aliases)")
            return fields.contains(normalized)
        }.sorted { lhs, rhs in
            let lCountryBoost = (!normCountry.isEmpty && Self.normalizeTR(lhs.country).contains(normCountry)) ? 10 : 0
            let rCountryBoost = (!normCountry.isEmpty && Self.normalizeTR(rhs.country).contains(normCountry)) ? 10 : 0
            let lCode = lCountryBoost + (Self.normalizeTR(lhs.code) == normalized ? 2 : (Self.normalizeTR(lhs.city).hasPrefix(normalized) ? 1 : 0))
            let rCode = rCountryBoost + (Self.normalizeTR(rhs.code) == normalized ? 2 : (Self.normalizeTR(rhs.city).hasPrefix(normalized) ? 1 : 0))
            return lCode > rCode
        }

        airportSuggestions = Array(localMatches.prefix(5))
        if let top = localMatches.first {
            detectedAirport = top
        }

        // Yerel listede yeterli sonuç yoksa MapKit ile küresel havalimanı araması yap
        airportSearchTask?.cancel()
        if localMatches.count < 2 && query.count >= 3 {
            let countryBias = countryQuery.trimmingCharacters(in: .whitespacesAndNewlines)
            let searchString = countryBias.isEmpty ? "\(query) airport" : "\(query) \(countryBias) airport"
            airportSearchTask = Task {
                try? await Task.sleep(for: .milliseconds(320))
                guard !Task.isCancelled else { return }
                if let remotePlaces = try? await PlacesService.shared.searchPlaces(query: searchString) {
                    let mapped = remotePlaces.prefix(4).map { place in
                        AirportSuggestion(
                            code: "AIR",
                            name: place.name,
                            city: place.address.components(separatedBy: ",").first?.trimmingCharacters(in: .whitespaces) ?? place.name,
                            country: place.address.components(separatedBy: ",").last?.trimmingCharacters(in: .whitespaces) ?? countryBias,
                            aliases: ""
                        )
                    }
                    let combined = localMatches + mapped.filter { r in !localMatches.contains(where: { $0.name == r.name }) }
                    self.airportSuggestions = Array(combined.prefix(5))
                    if self.detectedAirport == nil, let first = combined.first {
                        self.detectedAirport = first
                    }
                }
            }
        }
    }

    func selectAirport(_ airport: AirportSuggestion) {
        let cityChanged = detectedAirport?.city != airport.city
        detectedAirport = airport
        airportQuery = airport.displayLabel
        if !airport.country.isEmpty {
            countryQuery = airport.country
            countrySuggestions = []
        }
        if cityChanged || destinationAddress.isEmpty || destinationAddress.contains("Roma") {
            destinationAddress = "\(airport.city) Merkez"
        }
        airportSuggestions = []
        if cityChanged {
            if let guide = currentGuide, guide.city != airport.city {
                currentGuide = nil
            }
            Task { await searchRecommendedHotels() }
        }
    }

    func updateAddressQuery(_ query: String) {
        destinationAddress = query
        if query.count >= 3 {
            searchCompleter.queryFragment = query
        } else {
            addressSuggestions = []
        }
    }

    func selectSuggestion(_ suggestion: MKLocalSearchCompletion) {
        destinationAddress = [suggestion.title, suggestion.subtitle]
            .filter { !$0.isEmpty }
            .joined(separator: ", ")
        addressSuggestions = []
    }

    private static func normalizeTR(_ text: String) -> String {
        text.lowercased(with: Locale(identifier: "tr_TR"))
            .replacingOccurrences(of: "ı", with: "i")
            .replacingOccurrences(of: "ğ", with: "g")
            .replacingOccurrences(of: "ü", with: "u")
            .replacingOccurrences(of: "ş", with: "s")
            .replacingOccurrences(of: "ö", with: "o")
            .replacingOccurrences(of: "ç", with: "c")
            .folding(options: .diacriticInsensitive, locale: Locale(identifier: "tr_TR"))
            .trimmingCharacters(in: .whitespacesAndNewlines)
    }

    var filteredAndSortedOptions: [TransportOptionRecord] {
        guard let guide = currentGuide else { return [] }
        let base = guide.transportOptions.filter { option in
            guard let filter = selectedModeFilter else { return true }
            return option.mode == filter
        }

        switch sortOption {
        case .recommended:
            return base.sorted { lhs, rhs in
                // Süre ve maliyet dengeli puanlama
                let lhsScore = Double(lhs.estimatedMinutes) * 0.6 + (lhs.estimatedCostTRY / 30.0) * 0.4
                let rhsScore = Double(rhs.estimatedMinutes) * 0.6 + (rhs.estimatedCostTRY / 30.0) * 0.4
                return lhsScore < rhsScore
            }
        case .cheapest:
            return base.sorted { $0.estimatedCostTRY < $1.estimatedCostTRY }
        case .fastest:
            return base.sorted { $0.estimatedMinutes < $1.estimatedMinutes }
        }
    }

    func addLayover() {
        layovers.append(FlightLayover())
    }

    func removeLayover(id: UUID) {
        layovers.removeAll { $0.id == id }
    }

    func generateGuide(modelContext: ModelContext, appState: AppState) async {
        let trimmedDeparture = departureAirportQuery.trimmingCharacters(in: .whitespacesAndNewlines)
        let trimmedCountry = countryQuery.trimmingCharacters(in: .whitespacesAndNewlines)
        let trimmedAirport = airportQuery.trimmingCharacters(in: .whitespacesAndNewlines)
        let trimmedDest = destinationAddress.trimmingCharacters(in: .whitespacesAndNewlines)

        guard !trimmedAirport.isEmpty, !trimmedDest.isEmpty else {
            errorMessage = "Lütfen havalimanı ve konaklama adresini girin."
            return
        }

        isLoading = true
        errorMessage = nil
        saveConfirmationMessage = nil
        countrySuggestions = []
        airportSuggestions = []
        addressSuggestions = []

        let activeLayovers = layovers.filter { !$0.airportName.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty }
        var combinedAirportQuery = trimmedCountry.isEmpty ? trimmedAirport : "\(trimmedAirport), \(trimmedCountry)"
        if !trimmedDeparture.isEmpty {
            combinedAirportQuery = "Kalkış: \(trimmedDeparture) → \(combinedAirportQuery)"
        }
        if !activeLayovers.isEmpty {
            let layoverText = activeLayovers.map { "\($0.airportName) (\($0.waitDuration))" }.joined(separator: ", ")
            combinedAirportQuery += " | Aktarma: \(layoverText)"
        }

        do {
            let dto = try await TravelGuideOrchestrator.shared.generateArrivalGuide(
                airportQuery: combinedAirportQuery,
                destinationAddress: trimmedDest,
                arrivalTime: arrivalTime,
                passengerCount: passengerCount
            )
            let record = ArrivalGuideRecord(from: dto)

            var preSteps: [ArrivalStep] = []
            if !trimmedDeparture.isEmpty {
                preSteps.append(
                    ArrivalStep(
                        stepNumber: 0,
                        title: "Kalkış: \(trimmedDeparture)",
                        detail: "Dış hatlar uçuşundan en az 2,5-3 saat önce terminalde olun. Pasaport, vize ve otel rezervasyonunuz çevrimdışı hazır olsun.",
                        estimatedMinutes: 150,
                        tip: "Online check-in yapıp biniş kartınızı Apple Cüzdan'a ekleyin."
                    )
                )
            }
            for (index, layover) in activeLayovers.enumerated() {
                preSteps.append(
                    ArrivalStep(
                        stepNumber: 0,
                        title: "\(index + 1). Aktarma: \(layover.airportName) (\(layover.waitDuration))",
                        detail: "İniş sonrası 'Flight Connections / Transfer' tabelalarını izleyin. \(layover.baggageNote).",
                        estimatedMinutes: 45,
                        tip: "İlk Schengen aktarmasında pasaport kontrolünden geçeceğinizi unutmayın."
                    )
                )
            }
            if !preSteps.isEmpty {
                record.steps = (preSteps + record.steps).enumerated().map { idx, step in
                    ArrivalStep(
                        stepNumber: idx + 1,
                        title: step.title,
                        detail: step.detail,
                        estimatedMinutes: step.estimatedMinutes,
                        tip: step.tip
                    )
                }
            }

            modelContext.insert(record)
            try? modelContext.save()

            currentGuide = record
            appState.activeCityContext = record.city
            appState.activeCountryContext = trimmedCountry.isEmpty ? record.country : trimmedCountry
            saveConfirmationMessage = "Uçuş, aktarma ve varış rehberi çevrimdışı erişim için cihaza kaydedildi."
        } catch {
            errorMessage = error.localizedDescription
        }

        isLoading = false
    }

    func loadSavedGuide(_ guide: ArrivalGuideRecord) {
        currentGuide = guide
        countryQuery = guide.country
        airportQuery = "\(guide.airportName) (\(guide.airportCode))"
        destinationAddress = guide.destinationAddress
    }

    // MARK: - Otel Önerisi & Tarih Kontrolü

    var stayNights: Int {
        let start = Calendar.current.startOfDay(for: checkInDate)
        let end = Calendar.current.startOfDay(for: checkOutDate)
        return max(0, Calendar.current.dateComponents([.day], from: start, to: end).day ?? 0)
    }

    var hotelDateValidationError: String? {
        let today = Calendar.current.startOfDay(for: Date())
        let start = Calendar.current.startOfDay(for: checkInDate)
        if start < today {
            return "Giriş tarihi bugünden önceki bir tarih olamaz."
        }
        if stayNights < 1 {
            return "Çıkış tarihi giriş tarihinden en az 1 gün sonra olmalıdır."
        }
        if stayNights > 30 {
            return "En fazla 30 gecelik konaklama aralığı seçilebilir."
        }
        return nil
    }

    var displayedHotels: [HotelRecommendationDTO] {
        let filtered = recommendedHotels.filter { hotel in
            !onlyShowAvailableHotels || hotel.availabilityStatus != .full
        }
        switch hotelSortMode {
        case .rating:
            return filtered.sorted { ($0.rating, $0.reviewCount) > ($1.rating, $1.reviewCount) }
        case .cheapest:
            return filtered.sorted { $0.nightlyPriceTRY < $1.nightlyPriceTRY }
        }
    }

    func searchRecommendedHotels() async {
        guard hotelDateValidationError == nil else { return }
        isLoadingHotels = true
        errorMessage = nil

        let city = detectedAirport?.city
            ?? airportQuery.components(separatedBy: "(").first?.trimmingCharacters(in: .whitespacesAndNewlines)
            ?? "Roma"
        let country = countryQuery.isEmpty ? (detectedAirport?.country ?? "") : countryQuery

        do {
            recommendedHotels = try await TravelGuideOrchestrator.shared.recommendHotels(
                city: city,
                country: country,
                checkIn: checkInDate,
                checkOut: checkOutDate,
                guests: passengerCount
            )
        } catch {
            errorMessage = error.localizedDescription
        }
        isLoadingHotels = false
    }

    func selectHotelAsDestination(_ hotel: HotelRecommendationDTO) {
        destinationAddress = "\(hotel.name), \(hotel.address)"
        addressSuggestions = []
        Task {
            await geocodeDestinationAddress(silent: true)
            saveStayNavigationOffline(silent: true)
        }
    }

    // MARK: - Konaklama Navigasyon Bilgileri

    var parsedCoordinate: (lat: Double, lng: Double)? {
        let latText = destinationLatitude.replacingOccurrences(of: ",", with: ".").trimmingCharacters(in: .whitespacesAndNewlines)
        let lngText = destinationLongitude.replacingOccurrences(of: ",", with: ".").trimmingCharacters(in: .whitespacesAndNewlines)
        guard let lat = Double(latText), let lng = Double(lngText),
              abs(lat) <= 90, abs(lng) <= 180 else {
            return nil
        }
        return (lat, lng)
    }

    var formattedCoordinateText: String? {
        guard let coord = parsedCoordinate else { return nil }
        return String(format: "%.5f, %.5f", coord.lat, coord.lng)
    }

    func parseNavigationInput(_ rawInput: String? = nil) {
        let input = (rawInput ?? destinationNavLink).trimmingCharacters(in: .whitespacesAndNewlines)
        guard !input.isEmpty else {
            navStatusMessage = "Önce bir harita linki veya koordinat (enlem, boylam) yapıştırın."
            return
        }

        let patterns = [
            #"@(-?\d{1,2}\.\d+),(-?\d{1,3}\.\d+)"#,
            #"[?&](?:q|ll|query|destination)=(-?\d{1,2}\.\d+),(-?\d{1,3}\.\d+)"#,
            #"!3d(-?\d{1,2}\.\d+)!4d(-?\d{1,3}\.\d+)"#,
            #"(-?\d{1,2}\.\d+)\s*[,;\s]\s*(-?\d{1,3}\.\d+)"#
        ]

        for pattern in patterns {
            if let regex = try? NSRegularExpression(pattern: pattern),
               let match = regex.firstMatch(in: input, range: NSRange(input.startIndex..., in: input)),
               match.numberOfRanges >= 3,
               let r1 = Range(match.range(at: 1), in: input),
               let r2 = Range(match.range(at: 2), in: input),
               let lat = Double(input[r1]),
               let lng = Double(input[r2]),
               abs(lat) <= 90, abs(lng) <= 180 {
                destinationLatitude = String(format: "%.6f", lat)
                destinationLongitude = String(format: "%.6f", lng)
                saveStayNavigationOffline(silent: true)
                navStatusMessage = "GPS koordinatları linkten okundu: \(String(format: "%.5f, %.5f", lat, lng))"
                return
            }
        }

        navStatusMessage = "Linkte doğrudan koordinat bulunamadı. 'Adresten Konum Bul (GPS)' butonunu deneyin."
    }

    func geocodeDestinationAddress(silent: Bool = false) async {
        let query = destinationAddress.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !query.isEmpty else {
            if !silent { navStatusMessage = "Konum bulmak için önce otel veya konaklama adresini yazın." }
            return
        }

        isGeocodingAddress = true
        defer { isGeocodingAddress = false }

        let request = MKLocalSearch.Request()
        let citySuffix = detectedAirport?.city ?? ""
        request.naturalLanguageQuery = citySuffix.isEmpty || query.localizedCaseInsensitiveContains(citySuffix)
            ? query
            : "\(query), \(citySuffix)"

        do {
            let response = try await MKLocalSearch(request: request).start()
            if let item = response.mapItems.first {
                let coord = item.placemark.coordinate
                destinationLatitude = String(format: "%.6f", coord.latitude)
                destinationLongitude = String(format: "%.6f", coord.longitude)
                saveStayNavigationOffline(silent: true)
                if !silent {
                    navStatusMessage = "GPS konumu bulundu: \(String(format: "%.5f, %.5f", coord.latitude, coord.longitude))"
                }
                return
            }
        } catch {
            // Çevrimdışıysa sessizce kullanıcıyı bilgilendir
        }

        if !silent {
            navStatusMessage = "Adres haritada bulunamadı; dilerseniz harita linki veya koordinatı manuel yapıştırın."
        }
    }

    func saveStayNavigationOffline(silent: Bool = false) {
        let defaults = UserDefaults.standard
        defaults.set(destinationAddress, forKey: "sr_stay_address")
        defaults.set(destinationNavLink, forKey: "sr_stay_nav_link")
        defaults.set(destinationLatitude, forKey: "sr_stay_lat")
        defaults.set(destinationLongitude, forKey: "sr_stay_lng")
        defaults.set(destinationNavNote, forKey: "sr_stay_nav_note")
        if !silent {
            navStatusMessage = "Konaklama adresi ve navigasyon bilgileri çevrimdışı olarak cihaza kaydedildi."
        }
    }

    func loadSavedStayNavigation() {
        let defaults = UserDefaults.standard
        if let savedAddress = defaults.string(forKey: "sr_stay_address"), !savedAddress.isEmpty {
            destinationAddress = savedAddress
        }
        destinationNavLink = defaults.string(forKey: "sr_stay_nav_link") ?? ""
        destinationLatitude = defaults.string(forKey: "sr_stay_lat") ?? ""
        destinationLongitude = defaults.string(forKey: "sr_stay_lng") ?? ""
        destinationNavNote = defaults.string(forKey: "sr_stay_nav_note") ?? ""
    }

    func appleMapsDirectionsURL(transit: Bool) -> URL? {
        let mode = transit ? "r" : "w"
        if let coord = parsedCoordinate {
            return URL(string: "https://maps.apple.com/?daddr=\(coord.lat),\(coord.lng)&dirflg=\(mode)")
        }
        let encoded = destinationAddress.addingPercentEncoding(withAllowedCharacters: .urlQueryAllowed) ?? ""
        guard !encoded.isEmpty else { return nil }
        return URL(string: "https://maps.apple.com/?daddr=\(encoded)&dirflg=\(mode)")
    }

    func googleMapsDirectionsURL() -> URL? {
        if let coord = parsedCoordinate {
            return URL(string: "https://www.google.com/maps/dir/?api=1&destination=\(coord.lat),\(coord.lng)&travelmode=transit")
        }
        let encoded = destinationAddress.addingPercentEncoding(withAllowedCharacters: .urlQueryAllowed) ?? ""
        guard !encoded.isEmpty else { return nil }
        return URL(string: "https://www.google.com/maps/dir/?api=1&destination=\(encoded)&travelmode=transit")
    }

    func wazeDirectionsURL() -> URL? {
        if let coord = parsedCoordinate {
            return URL(string: "https://waze.com/ul?ll=\(coord.lat),\(coord.lng)&navigate=yes")
        }
        let encoded = destinationAddress.addingPercentEncoding(withAllowedCharacters: .urlQueryAllowed) ?? ""
        guard !encoded.isEmpty else { return nil }
        return URL(string: "https://waze.com/ul?q=\(encoded)&navigate=yes")
    }

    func bookingLiveURL(for hotel: HotelRecommendationDTO) -> URL? {
        platformURL(for: hotel, platform: "booking")
    }

    func platformURL(for hotel: HotelRecommendationDTO, platform: String) -> URL? {
        let formatter = DateFormatter()
        formatter.dateFormat = "yyyy-MM-dd"
        let checkInStr = formatter.string(from: checkInDate)
        let checkOutStr = formatter.string(from: checkOutDate)
        let city = detectedAirport?.city ?? ""
        let rawQuery = city.isEmpty ? hotel.name : "\(hotel.name), \(city)"
        let q = rawQuery.addingPercentEncoding(withAllowedCharacters: .urlQueryAllowed) ?? ""
        let cityQ = (city.isEmpty ? hotel.neighborhood : city).addingPercentEncoding(withAllowedCharacters: .urlQueryAllowed) ?? ""

        switch platform {
        case "booking":
            return URL(string: "https://www.booking.com/searchresults.tr.html?ss=\(q)&checkin=\(checkInStr)&checkout=\(checkOutStr)&group_adults=\(passengerCount)&no_rooms=1")
        case "airbnb":
            return URL(string: "https://www.airbnb.com.tr/s/\(cityQ)/homes?checkin=\(checkInStr)&checkout=\(checkOutStr)&adults=\(passengerCount)")
        case "google":
            let gq = "\(hotel.name) \(city) \(checkInStr) \(checkOutStr)".addingPercentEncoding(withAllowedCharacters: .urlQueryAllowed) ?? ""
            return URL(string: "https://www.google.com/travel/hotels?q=\(gq)")
        case "agoda":
            return URL(string: "https://www.agoda.com/tr-tr/search?textToSearch=\(q)&checkIn=\(checkInStr)&checkOut=\(checkOutStr)&adults=\(passengerCount)&rooms=1")
        case "hotelscom":
            return URL(string: "https://tr.hotels.com/Hotel-Search?destination=\(q)&startDate=\(checkInStr)&endDate=\(checkOutStr)&adults=\(passengerCount)")
        case "tripadvisor":
            return URL(string: "https://www.tripadvisor.com.tr/Search?q=\(q)")
        default:
            return URL(string: "https://www.booking.com/searchresults.tr.html?ss=\(q)")
        }
    }
}

extension ArrivalViewModel: MKLocalSearchCompleterDelegate {
    nonisolated func completerDidUpdateResults(_ completer: MKLocalSearchCompleter) {
        let results = Array(completer.results.prefix(4))
        Task { @MainActor in
            self.addressSuggestions = results
        }
    }

    nonisolated func completer(_ completer: MKLocalSearchCompleter, didFailWithError error: Error) {
        Task { @MainActor in
            self.addressSuggestions = []
        }
    }
}
