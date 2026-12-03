import SwiftUI

/// Uygulamanın 5 sekmeli ana iskeleti ve çevrimdışı durum şeridi.
struct MainTabView: View {
    @Environment(AppState.self) private var appState
    @Environment(NetworkMonitor.self) private var networkMonitor

    var body: some View {
        @Bindable var bindableState = appState

        VStack(spacing: 0) {
            if !networkMonitor.isConnected {
                offlineBanner
            }

            TabView(selection: $bindableState.selectedTab) {
                ArrivalGuideView()
                    .tabItem {
                        Label(MainTab.arrival.title, systemImage: MainTab.arrival.systemImage)
                    }
                    .tag(MainTab.arrival)

                TranslationHubView()
                    .tabItem {
                        Label(MainTab.translation.title, systemImage: MainTab.translation.systemImage)
                    }
                    .tag(MainTab.translation)

                RoutePlannerView()
                    .tabItem {
                        Label(MainTab.routes.title, systemImage: MainTab.routes.systemImage)
                    }
                    .tag(MainTab.routes)

                CountryAssistantView()
                    .tabItem {
                        Label(MainTab.assistant.title, systemImage: MainTab.assistant.systemImage)
                    }
                    .tag(MainTab.assistant)

                SavedItemsView()
                    .tabItem {
                        Label(MainTab.saved.title, systemImage: MainTab.saved.systemImage)
                    }
                    .tag(MainTab.saved)
            }
        }
        .sheet(isPresented: $bindableState.showSettingsSheet) {
            SettingsView()
        }
    }

    private var offlineBanner: some View {
        HStack(spacing: 8) {
            Image(systemName: "wifi.slash")
                .font(.caption.weight(.bold))
            Text("Çevrimdışı Mod: Kaydedilen varış rehberleri, biletler ve rotalar kullanıma hazır.")
                .font(.caption.weight(.medium))
                .lineLimit(1)
            Spacer()
        }
        .padding(.horizontal, 14)
        .padding(.vertical, 8)
        .foregroundStyle(.white)
        .background(AppTheme.warning)
    }
}
