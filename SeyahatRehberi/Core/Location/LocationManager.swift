import CoreLocation
import Foundation
import Observation

/// CoreLocation yöneticisi: kullanıcının mevcut koordinatını, şehrini ve ülkesini çözümler.
@MainActor
@Observable
final class LocationManager: NSObject {
    static let shared = LocationManager()

    private let manager = CLLocationManager()
    private let geocoder = CLGeocoder()

    var currentLocation: CLLocation?
    var currentCity: String?
    var currentCountry: String?
    var authorizationStatus: CLAuthorizationStatus
    var lastError: String?

    override init() {
        self.authorizationStatus = manager.authorizationStatus
        super.init()
        manager.delegate = self
        manager.desiredAccuracy = kCLLocationAccuracyHundredMeters
    }

    func requestPermissionAndUpdate() {
        switch manager.authorizationStatus {
        case .notDetermined:
            manager.requestWhenInUseAuthorization()
        case .authorizedWhenInUse, .authorizedAlways:
            manager.requestLocation()
        case .denied, .restricted:
            lastError = "Konum izni kapalı. Ayarlar > Gizlilik bölümünden açabilirsiniz."
        @unknown default:
            break
        }
    }

    private func reverseGeocode(_ location: CLLocation) {
        Task {
            do {
                let placemarks = try await geocoder.reverseGeocodeLocation(location, preferredLocale: Locale(identifier: "tr_TR"))
                if let placemark = placemarks.first {
                    self.currentCity = placemark.locality ?? placemark.administrativeArea
                    self.currentCountry = placemark.country
                }
            } catch {
                self.lastError = "Şehir bilgisi çözümlenemedi."
            }
        }
    }
}

extension LocationManager: CLLocationManagerDelegate {
    nonisolated func locationManagerDidChangeAuthorization(_ manager: CLLocationManager) {
        let status = manager.authorizationStatus
        Task { @MainActor in
            self.authorizationStatus = status
            if status == .authorizedWhenInUse || status == .authorizedAlways {
                manager.requestLocation()
            }
        }
    }

    nonisolated func locationManager(_ manager: CLLocationManager, didUpdateLocations locations: [CLLocation]) {
        guard let location = locations.last else { return }
        Task { @MainActor in
            self.currentLocation = location
            self.lastError = nil
            self.reverseGeocode(location)
        }
    }

    nonisolated func locationManager(_ manager: CLLocationManager, didFailWithError error: Error) {
        Task { @MainActor in
            self.lastError = "Konum alınamadı: \(error.localizedDescription)"
        }
    }
}
