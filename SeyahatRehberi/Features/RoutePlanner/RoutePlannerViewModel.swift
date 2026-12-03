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
    var cityQuery: String = "Roma"
    var dayNumber: Int = 1
    var selectedInterests: Set<String> = ["Tarih & Mimari", "Yerel Lezzetler"]
    var selectedBudget: BudgetTier = .moderate
    var selectedTasteFilters: Set<TastePreference> = []

    var restaurantBudgetFilter: BudgetTier? = nil
    var restaurantTasteFilter: TastePreference? = nil

    var currentRoute: TravelRouteRecord?
    var directionSegments: [PlacesService.DirectionsSegment] = []
    var selectedTicketGuide: TicketGuideRecord?
    var showStepDirectionsSheet: Bool = false

    var isLoading: Bool = false
    var isCalculatingDirections: Bool = false
    var errorMessage: String?

    let availableInterests = [
        "Tarih & Mimari",
        "Müzeler & Sanat",
        "Yerel Lezzetler",
        "Fotoğraf & Manzara",
        "Alışveriş & Çarşı",
        "Gizli Sokaklar"
    ]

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
    }

    func generateRoute(modelContext: ModelContext, appState: AppState) async {
        let trimmedCity = cityQuery.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !trimmedCity.isEmpty else {
            errorMessage = "Lütfen bir şehir adı girin veya mevcut konumunuzu kullanın."
            return
        }

        isLoading = true
        errorMessage = nil

        do {
            let dto = try await TravelGuideOrchestrator.shared.generateTravelRoute(
                city: trimmedCity,
                dayNumber: dayNumber,
                interests: Array(selectedInterests),
                budget: selectedBudget,
                tastePreferences: Array(selectedTasteFilters)
            )
            let record = TravelRouteRecord(from: dto)
            modelContext.insert(record)
            try? modelContext.save()

            currentRoute = record
            appState.activeCityContext = record.city
            appState.activeCountryContext = record.country

            await computeDirections(for: record)
        } catch {
            errorMessage = error.localizedDescription
        }

        isLoading = false
    }

    func loadSavedRoute(_ route: TravelRouteRecord) {
        currentRoute = route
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
