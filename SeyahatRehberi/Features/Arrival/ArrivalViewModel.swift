import Foundation
import MapKit
import Observation
import SwiftData

/// Havalimanından konaklama adresine varış rehberi iş mantığı (MVVM).
@MainActor
@Observable
final class ArrivalViewModel: NSObject {
    var airportQuery: String = "Roma Fiumicino Havalimanı (FCO)"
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

    override init() {
        super.init()
        searchCompleter.delegate = self
        searchCompleter.resultTypes = [.address, .pointOfInterest]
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
