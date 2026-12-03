import Foundation
import Network
import Observation

/// NWPathMonitor ile çevrimiçi / zayıf bağlantı / çevrimdışı durumunu takip eder.
@Observable
final class NetworkMonitor {
    static let shared = NetworkMonitor()

    private(set) var isConnected: Bool = true
    private(set) var isExpensive: Bool = false
    private(set) var isConstrained: Bool = false

    private let monitor = NWPathMonitor()
    private let queue = DispatchQueue(label: "com.seyahatrehberi.networkmonitor")

    var statusText: String {
        if !isConnected {
            return "Çevrimdışı Mod — Kaydedilen veriler kullanılabilir"
        } else if isConstrained {
            return "Düşük Veri Modu"
        } else if isExpensive {
            return "Hücresel Veri / Roaming"
        } else {
            return "Çevrimiçi"
        }
    }

    private init() {
        monitor.pathUpdateHandler = { [weak self] path in
            DispatchQueue.main.async {
                self?.isConnected = path.status == .satisfied
                self?.isExpensive = path.isExpensive
                self?.isConstrained = path.isConstrained
            }
        }
        monitor.start(queue: queue)
    }

    deinit {
        monitor.cancel()
    }
}
