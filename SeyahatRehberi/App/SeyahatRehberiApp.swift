import SwiftData
import SwiftUI

@main
struct SeyahatRehberiApp: App {
    @State private var appState = AppState()
    @Environment(\.scenePhase) private var scenePhase

    let sharedModelContainer: ModelContainer = {
        let schema = Schema([
            ArrivalGuideRecord.self,
            TransportOptionRecord.self,
            TicketGuideRecord.self,
            TravelRouteRecord.self,
            RouteStopRecord.self,
            RestaurantRecord.self,
            SavedTranslationRecord.self,
            AssistantMessageRecord.self
        ])
        let modelConfiguration = ModelConfiguration(schema: schema, isStoredInMemoryOnly: false)
        do {
            return try ModelContainer(for: schema, configurations: [modelConfiguration])
        } catch {
            fatalError("SwiftData ModelContainer başlatılamadı: \(error)")
        }
    }()

    var body: some Scene {
        WindowGroup {
            MainTabView()
                .environment(appState)
                .environment(LocationManager.shared)
                .environment(NetworkMonitor.shared)
                .tint(AppTheme.primary)
                .onOpenURL { url in
                    appState.handleDeepLink(url)
                }
                .onAppear {
                    appState.consumePendingSharedScreenshotIfAny()
                }
                .onChange(of: scenePhase) { _, newPhase in
                    if newPhase == .active {
                        appState.consumePendingSharedScreenshotIfAny()
                    }
                }
        }
        .modelContainer(sharedModelContainer)
    }
}
