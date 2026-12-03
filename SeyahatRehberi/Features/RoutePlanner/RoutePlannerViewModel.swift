import CoreLocation
import Foundation
import MapKit
import Observation
import SwiftData
import SwiftUI

/// Günlük gezi rotası, MapKit yol tarifi ve yerel yemek mekanları ViewModel'i.
@MainActor
@Observable
final class RoutePlannerViewModel {
    struct CountryStayPlan: Identifiable, Hashable {
        let id = UUID()
        var country: String
        var days: Int
    }

    struct StayAreaTip: Identifiable, Hashable {
        let id = UUID()
        let area: String
        let bestFor: String
        let priceNote: String
        let transit: String
    }

    var countryStays: [CountryStayPlan] = [CountryStayPlan(country: "İtalya", days: 3)]
    var cityQuery: String = "Roma"
    var dayNumber: Int = 3
    var selectedInterests: Set<String> = ["Tarih & Mimari", "Yerel Lezzetler"]
    var selectedBudget: BudgetTier = .moderate
    var selectedTasteFilters: Set<TastePreference> = []

    var restaurantBudgetFilter: BudgetTier? = nil
    var restaurantTasteFilter: TastePreference? = nil

    var generatedDayRoutes: [TravelRouteRecord] = []
    var selectedDayIndex: Int = 0
    var currentRoute: TravelRouteRecord?
    var directionSegments: [PlacesService.DirectionsSegment] = []
    var selectedTicketGuide: TicketGuideRecord?
    var showStepDirectionsSheet: Bool = false

    var isLoading: Bool = false
    var isCalculatingDirections: Bool = false
    var errorMessage: String?

    let availableCountries = [
        "İtalya", "Fransa", "Japonya", "İspanya", "Birleşik Krallık",
        "Almanya", "Hollanda", "Avusturya", "Çekya", "Yunanistan", "ABD", "BAE"
    ]

    let availableInterests = [
        "Tarih & Mimari",
        "Müzeler & Sanat",
        "Yerel Lezzetler",
        "Fotoğraf & Manzara",
        "Alışveriş & Çarşı",
        "Gizli Sokaklar"
    ]

    var totalPlannedDays: Int {
        countryStays.reduce(0) { $0 + max(1, $1.days) }
    }

    func addCountryStay() {
        let used = Set(countryStays.map(\.country))
        let next = availableCountries.first(where: { !used.contains($0) }) ?? "Fransa"
        countryStays.append(CountryStayPlan(country: next, days: 2))
    }

    func removeCountryStay(id: UUID) {
        guard countryStays.count > 1 else { return }
        countryStays.removeAll { $0.id == id }
    }

    var stayAreasForCurrentRoute: [StayAreaTip] {
        let city = currentRoute?.city ?? cityQuery
        let lower = (currentRoute?.country ?? "").lowercased()
        if lower.contains("italya") || city.lowercased().contains("roma") {
            return [
                StayAreaTip(area: "Monti & Termini Çevresi", bestFor: "İlk kez gidenler & havalimanı treni", priceNote: "120 - 180 €/gece", transit: "Leonardo Express + Metro B + Otobüs 40/64"),
                StayAreaTip(area: "Piazza Navona & Pantheon", bestFor: "Her yere yürüyerek ulaşım", priceNote: "160 - 260 €/gece", transit: "Otobüs 40, 64, 70"),
                StayAreaTip(area: "Trastevere", bestFor: "Yerel lezzetler & akşam atmosferi", priceNote: "130 - 195 €/gece", transit: "Tramvay 8 + Tren FL1")
            ]
        }
        return [
            StayAreaTip(area: "\(city) Tarihi Merkez", bestFor: "Yürüyerek gezme & güvenlik", priceNote: "130 - 210 €/gece", transit: "Merkez Metro & Havalimanı Ekspres"),
            StayAreaTip(area: "\(city) Merkez İstasyon Çevresi", bestFor: "Bütçe dostu & havalimanı kolaylığı", priceNote: "85 - 140 €/gece", transit: "Havalimanı Treni + Ana Otobüs Hatları")
        ]
    }

    var filteredRestaurants: [RestaurantRecord] {
        guard let route = currentRoute else { return [] }
        return route.restaurants.filter { restaurant in
            let matchesBudget = restaurantBudgetFilter == nil || restaurant.budgetTier == restaurantBudgetFilter
            let matchesTaste: Bool
            if let taste = restaurantTasteFilter {
                matchesTaste = restaurant.tasteTags.contains(taste)
            } else {
                matchesTaste = true
            }
            return matchesBudget && matchesTaste
        }
    }

    func toggleInterest(_ interest: String) {
        if selectedInterests.contains(interest) {
            selectedInterests.remove(interest)
        } else {
            selectedInterests.insert(interest)
        }
    }

    func useCurrentLocation(_ locationManager: LocationManager) {
        locationManager.requestPermissionAndUpdate()
        if let city = locationManager.currentCity, !city.isEmpty {
            cityQuery = city
        }
        if let country = locationManager.currentCountry, !country.isEmpty, !countryStays.isEmpty {
            countryStays[0].country = country
        }
    }

    func selectTripDay(index: Int) {
        guard generatedDayRoutes.indices.contains(index) else { return }
        selectedDayIndex = index
        let selected = generatedDayRoutes[index]
        currentRoute = selected
        Task {
            await computeDirections(for: selected)
        }
    }

    func generateRoute(modelContext: ModelContext, appState: AppState) async {
        let trimmedCity = cityQuery.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !countryStays.isEmpty else {
            errorMessage = "Lütfen en az bir ülke ve gün sayısı seçin."
            return
        }

        isLoading = true
        errorMessage = nil

        var builtRoutes: [TravelRouteRecord] = []
        var globalDay = 1

        do {
            for (stayIdx, stay) in countryStays.enumerated() {
                let targetCity = (stayIdx == 0 && !trimmedCity.isEmpty) ? trimmedCity : stay.country
                let count = min(max(stay.days, 1), 7)

                for _ in 1...count {
                    let dto = try await TravelGuideOrchestrator.shared.generateTravelRoute(
                        city: targetCity,
                        dayNumber: globalDay,
                        interests: Array(selectedInterests),
                        budget: selectedBudget,
                        tastePreferences: Array(selectedTasteFilters)
                    )
                    let record = TravelRouteRecord(from: dto)
                    modelContext.insert(record)
                    builtRoutes.append(record)
                    globalDay += 1
                }
            }

            try? modelContext.save()
            generatedDayRoutes = builtRoutes
            selectedDayIndex = 0
            if let first = builtRoutes.first {
                currentRoute = first
                appState.activeCityContext = first.city
                appState.activeCountryContext = first.country
                await computeDirections(for: first)
            }
        } catch {
            errorMessage = error.localizedDescription
        }

        isLoading = false
    }

    func loadSavedRoute(_ route: TravelRouteRecord) {
        currentRoute = route
        generatedDayRoutes = [route]
        selectedDayIndex = 0
        cityQuery = route.city
        dayNumber = route.dayNumber
        Task {
            await computeDirections(for: route)
        }
    }

    func computeDirections(for route: TravelRouteRecord) async {
        let stops = route.sortedStops.map {
            (name: $0.name, coordinate: CLLocationCoordinate2D(latitude: $0.latitude, longitude: $0.longitude))
        }
        guard stops.count >= 2 else {
            directionSegments = []
            return
        }

        isCalculatingDirections = true
        directionSegments = await PlacesService.shared.calculateRouteSegments(
            stops: stops,
            transportType: .walking
        )
        isCalculatingDirections = false
    }

    func openInAppleMaps(name: String, latitude: Double, longitude: Double) {
        let coordinate = CLLocationCoordinate2D(latitude: latitude, longitude: longitude)
        let placemark = MKPlacemark(coordinate: coordinate)
        let mapItem = MKMapItem(placemark: placemark)
        mapItem.name = name
        mapItem.openInMaps(launchOptions: [
            MKLaunchOptionsDirectionsModeKey: MKLaunchOptionsDirectionsModeWalking
        ])
    }
}
