import CoreLocation
import Foundation
import MapKit

/// Apple MapKit (MKLocalSearch, MKDirections) ve opsiyonel Google Places API entegrasyonu.
final class PlacesService: Sendable {
    static let shared = PlacesService()

    private let client: NetworkClient
    private let config: AppConfiguration

    init(client: NetworkClient = .shared, config: AppConfiguration = .shared) {
        self.client = client
        self.config = config
    }

    struct PlaceSearchResult: Identifiable, Hashable, Sendable {
        let id = UUID()
        let name: String
        let address: String
        let latitude: Double
        let longitude: Double
        let category: String?
        let phoneNumber: String?
        let url: URL?

        var coordinate: CLLocationCoordinate2D {
            CLLocationCoordinate2D(latitude: latitude, longitude: longitude)
        }
    }

    struct DirectionsSegment: Identifiable, Sendable {
        let id = UUID()
        let fromName: String
        let toName: String
        let polylineCoordinates: [CLLocationCoordinate2D]
        let distanceMeters: Double
        let expectedTravelMinutes: Int
        let stepInstructions: [String]
    }

    /// Apple MapKit üzerinden mekan / adres araması yapar.
    func searchPlaces(query: String, near regionCenter: CLLocationCoordinate2D? = nil) async throws -> [PlaceSearchResult] {
        let request = MKLocalSearch.Request()
        request.naturalLanguageQuery = query
        if let center = regionCenter {
            request.region = MKCoordinateRegion(
                center: center,
                span: MKCoordinateSpan(latitudeDelta: 0.25, longitudeDelta: 0.25)
            )
        }

        let search = MKLocalSearch(request: request)
        let response = try await search.start()

        return response.mapItems.map { item in
            let placemark = item.placemark
            let addressParts = [
                placemark.thoroughfare,
                placemark.subThoroughfare,
                placemark.locality,
                placemark.country
            ].compactMap { $0 }

            return PlaceSearchResult(
                name: item.name ?? query,
                address: addressParts.joined(separator: ", "),
                latitude: placemark.coordinate.latitude,
                longitude: placemark.coordinate.longitude,
                category: item.pointOfInterestCategory?.rawValue,
                phoneNumber: item.phoneNumber,
                url: item.url
            )
        }
    }

    /// Şehir veya mekan adı için en doğru koordinatı MapKit ile bulur.
    func resolveCoordinate(for query: String) async -> CLLocationCoordinate2D? {
        guard let first = try? await searchPlaces(query: query).first else {
            return nil
        }
        return first.coordinate
    }

    /// Ardışık duraklar arasında yürüyüş veya araç yol tarifi çizer (MKDirections).
    func calculateRouteSegments(
        stops: [(name: String, coordinate: CLLocationCoordinate2D)],
        transportType: MKDirectionsTransportType = .walking
    ) async -> [DirectionsSegment] {
        guard stops.count >= 2 else { return [] }

        var segments: [DirectionsSegment] = []

        for index in 0..<(stops.count - 1) {
            let start = stops[index]
            let end = stops[index + 1]

            let request = MKDirections.Request()
            request.source = MKMapItem(placemark: MKPlacemark(coordinate: start.coordinate))
            request.destination = MKMapItem(placemark: MKPlacemark(coordinate: end.coordinate))
            request.transportType = transportType

            let directions = MKDirections(request: request)
            if let response = try? await directions.calculate(),
               let route = response.routes.first {
                let coords = extractCoordinates(from: route.polyline)
                let instructions = route.steps
                    .map(\.instructions)
                    .filter { !$0.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty }

                segments.append(
                    DirectionsSegment(
                        fromName: start.name,
                        toName: end.name,
                        polylineCoordinates: coords,
                        distanceMeters: route.distance,
                        expectedTravelMinutes: max(1, Int(ceil(route.expectedTravelTime / 60))),
                        stepInstructions: instructions
                    )
                )
            } else {
                // Çevrimdışı veya rota hesaplanamayan durumlarda kuş uçuşu çizgi fallback'i
                let startLoc = CLLocation(latitude: start.coordinate.latitude, longitude: start.coordinate.longitude)
                let endLoc = CLLocation(latitude: end.coordinate.latitude, longitude: end.coordinate.longitude)
                let dist = startLoc.distance(from: endLoc)
                segments.append(
                    DirectionsSegment(
                        fromName: start.name,
                        toName: end.name,
                        polylineCoordinates: [start.coordinate, end.coordinate],
                        distanceMeters: dist,
                        expectedTravelMinutes: max(1, Int(ceil(dist / 75.0))),
                        stepInstructions: ["\(start.name) noktasından \(end.name) yönüne ilerleyin."]
                    )
                )
            }
        }

        return segments
    }

    /// Google Places API anahtarı tanımlıysa ek mekan bilgisi (ör. çalışma saatleri) sorgular.
    func searchGooglePlacesIfConfigured(query: String) async -> [String] {
        guard let apiKey = config.googlePlacesAPIKey else { return [] }

        struct GooglePlacesRequest: Encodable {
            let textQuery: String
            let languageCode: String
        }

        struct GooglePlacesResponse: Decodable {
            let places: [Place]?
            struct Place: Decodable {
                let displayName: DisplayName?
                let formattedAddress: String?
                struct DisplayName: Decodable { let text: String }
            }
        }

        guard let url = URL(string: "https://places.googleapis.com/v1/places:searchText") else {
            return []
        }

        let headers = [
            "X-Goog-Api-Key": apiKey,
            "X-Goog-FieldMask": "places.displayName,places.formattedAddress"
        ]

        let response: GooglePlacesResponse? = try? await client.post(
            url: url,
            headers: headers,
            body: GooglePlacesRequest(textQuery: query, languageCode: "tr")
        )

        return response?.places?.compactMap { place in
            guard let name = place.displayName?.text else { return nil }
            if let address = place.formattedAddress {
                return "\(name) — \(address)"
            }
            return name
        } ?? []
    }

    private func extractCoordinates(from polyline: MKPolyline) -> [CLLocationCoordinate2D] {
        var coords = [CLLocationCoordinate2D](repeating: kCLLocationCoordinate2DInvalid, count: polyline.pointCount)
        polyline.getCoordinates(&coords, range: NSRange(location: 0, length: polyline.pointCount))
        return coords
    }
}
