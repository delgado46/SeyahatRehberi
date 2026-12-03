import MapKit
import SwiftUI

/// Günlük rotanın duraklarını, restoranları ve yürüyüş çizgisini gösteren iOS 17 MapKit haritası.
struct RouteMapView: View {
    let stops: [RouteStopRecord]
    let restaurants: [RestaurantRecord]
    let segments: [PlacesService.DirectionsSegment]
    let onSelectStop: (RouteStopRecord) -> Void

    @State private var cameraPosition: MapCameraPosition = .automatic

    var body: some View {
        Map(position: $cameraPosition) {
            // Rota çizgileri
            ForEach(segments) { segment in
                if segment.polylineCoordinates.count >= 2 {
                    MapPolyline(coordinates: segment.polylineCoordinates)
                        .stroke(AppTheme.primary, style: StrokeStyle(lineWidth: 4, lineCap: .round, lineJoin: .round))
                }
            }

            // Numaralı Gezi Durakları
            ForEach(stops) { stop in
                Annotation(
                    "\(stop.orderIndex). \(stop.name)",
                    coordinate: CLLocationCoordinate2D(latitude: stop.latitude, longitude: stop.longitude)
                ) {
                    Button {
                        onSelectStop(stop)
                    } label: {
                        ZStack {
                            Circle()
                                .fill(AppTheme.primary)
                                .frame(width: 30, height: 30)
                                .shadow(radius: 3)
                            Text("\(stop.orderIndex)")
                                .font(.caption.weight(.bold))
                                .foregroundStyle(.white)
                        }
                    }
                }
            }

            // Yemek Mekanları
            ForEach(restaurants) { restaurant in
                Annotation(
                    restaurant.name,
                    coordinate: CLLocationCoordinate2D(latitude: restaurant.latitude, longitude: restaurant.longitude)
                ) {
                    ZStack {
                        Circle()
                            .fill(AppTheme.accent)
                            .frame(width: 24, height: 24)
                            .shadow(radius: 2)
                        Image(systemName: "fork.knife")
                            .font(.system(size: 11, weight: .bold))
                            .foregroundStyle(.white)
                    }
                }
            }

            UserAnnotation()
        }
        .mapControls {
            MapUserLocationButton()
            MapCompass()
            MapScaleView()
        }
        .frame(height: 290)
        .clipShape(RoundedRectangle(cornerRadius: 18, style: .continuous))
        .onAppear {
            fitCameraToStops()
        }
        .onChange(of: stops.count) { _, _ in
            fitCameraToStops()
        }
    }

    private func fitCameraToStops() {
        guard !stops.isEmpty else { return }
        let lats = stops.map(\.latitude)
        let lons = stops.map(\.longitude)
        guard let minLat = lats.min(), let maxLat = lats.max(),
              let minLon = lons.min(), let maxLon = lons.max() else { return }

        let center = CLLocationCoordinate2D(
            latitude: (minLat + maxLat) / 2,
            longitude: (minLon + maxLon) / 2
        )
        let span = MKCoordinateSpan(
            latitudeDelta: max((maxLat - minLat) * 1.6, 0.015),
            longitudeDelta: max((maxLon - minLon) * 1.6, 0.015)
        )
        cameraPosition = .region(MKCoordinateRegion(center: center, span: span))
    }
}
