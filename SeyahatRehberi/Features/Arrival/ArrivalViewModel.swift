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

    var airportQuery: String = "Roma Fiumicino (FCO)"
    var detectedAirport: AirportSuggestion? = AirportSuggestion(code: "FCO", name: "Roma Fiumicino", city: "Roma", country: "İtalya", aliases: "rome italy")
    var airportSuggestions: [AirportSuggestion] = []

    var destinationAddress: String = "Piazza Navona, Roma"
    var arrivalTime: Date = .now
    var passengerCount: Int = 1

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

    override init() {
        super.init()
        searchCompleter.delegate = self
        searchCompleter.resultTypes = [.address, .pointOfInterest]
    }

    func updateAirportQuery(_ query: String) {
        airportQuery = query
        let normalized = Self.normalizeTR(query)
        guard !normalized.isEmpty else {
            detectedAirport = nil
            airportSuggestions = []
            return
        }

        let localMatches = Self.builtInAirports.filter { ap in
            let fields = Self.normalizeTR("\(ap.code) \(ap.name) \(ap.city) \(ap.country) \(ap.aliases)")
            return fields.contains(normalized)
        }.sorted { lhs, rhs in
            let lCode = Self.normalizeTR(lhs.code) == normalized ? 2 : (Self.normalizeTR(lhs.city).hasPrefix(normalized) ? 1 : 0)
            let rCode = Self.normalizeTR(rhs.code) == normalized ? 2 : (Self.normalizeTR(rhs.city).hasPrefix(normalized) ? 1 : 0)
            return lCode > rCode
        }

        airportSuggestions = Array(localMatches.prefix(5))
        if let top = localMatches.first {
            detectedAirport = top
        }

        // Yerel listede yeterli sonuç yoksa MapKit ile küresel havalimanı araması yap
        airportSearchTask?.cancel()
        if localMatches.count < 2 && query.count >= 3 {
            airportSearchTask = Task {
                try? await Task.sleep(for: .milliseconds(320))
                guard !Task.isCancelled else { return }
                if let remotePlaces = try? await PlacesService.shared.searchPlaces(query: "\(query) airport") {
                    let mapped = remotePlaces.prefix(4).map { place in
                        AirportSuggestion(
                            code: "AIR",
                            name: place.name,
                            city: place.address.components(separatedBy: ",").first?.trimmingCharacters(in: .whitespaces) ?? place.name,
                            country: place.address.components(separatedBy: ",").last?.trimmingCharacters(in: .whitespaces) ?? "",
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
        detectedAirport = airport
        airportQuery = airport.displayLabel
        airportSuggestions = []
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

    func generateGuide(modelContext: ModelContext, appState: AppState) async {
        let trimmedAirport = airportQuery.trimmingCharacters(in: .whitespacesAndNewlines)
        let trimmedDest = destinationAddress.trimmingCharacters(in: .whitespacesAndNewlines)

        guard !trimmedAirport.isEmpty, !trimmedDest.isEmpty else {
            errorMessage = "Lütfen havalimanı ve konaklama adresini girin."
            return
        }

        isLoading = true
        errorMessage = nil
        saveConfirmationMessage = nil
        addressSuggestions = []

        do {
            let dto = try await TravelGuideOrchestrator.shared.generateArrivalGuide(
                airportQuery: trimmedAirport,
                destinationAddress: trimmedDest,
                arrivalTime: arrivalTime,
                passengerCount: passengerCount
            )
            let record = ArrivalGuideRecord(from: dto)
            modelContext.insert(record)
            try? modelContext.save()

            currentGuide = record
            appState.activeCityContext = record.city
            appState.activeCountryContext = record.country
            saveConfirmationMessage = "Varış rehberi ve bilet bilgileri çevrimdışı erişim için cihaza kaydedildi."
        } catch {
            errorMessage = error.localizedDescription
        }

        isLoading = false
    }

    func loadSavedGuide(_ guide: ArrivalGuideRecord) {
        currentGuide = guide
        airportQuery = "\(guide.airportName) (\(guide.airportCode))"
        destinationAddress = guide.destinationAddress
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
