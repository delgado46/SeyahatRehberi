import SwiftUI

/// Uygulamanın ayrı Uçuş, Konaklama, Ulaşım, Rota, Çeviri, Asistan ve Kasa sekmeli ana iskeleti.
struct MainTabView: View {
    @Environment(AppState.self) private var appState
    @Environment(NetworkMonitor.self) private var networkMonitor
    @State private var arrivalViewModel = ArrivalViewModel()

    var body: some View {
        @Bindable var bindableState = appState

        VStack(spacing: 0) {
            if !networkMonitor.isConnected {
                offlineBanner
            }

            TabView(selection: $bindableState.selectedTab) {
                FlightInfoView(viewModel: arrivalViewModel)
                    .tabItem {
                        Label(MainTab.flight.title, systemImage: MainTab.flight.systemImage)
                    }
                    .tag(MainTab.flight)

                StayAndNavigationView(viewModel: arrivalViewModel)
                    .tabItem {
                        Label(MainTab.stay.title, systemImage: MainTab.stay.systemImage)
                    }
                    .tag(MainTab.stay)

                TransportGuideView(viewModel: arrivalViewModel)
                    .tabItem {
                        Label(MainTab.transport.title, systemImage: MainTab.transport.systemImage)
                    }
                    .tag(MainTab.transport)

                RoutePlannerView()
                    .tabItem {
                        Label(MainTab.routes.title, systemImage: MainTab.routes.systemImage)
                    }
                    .tag(MainTab.routes)

                TranslationHubView()
                    .tabItem {
                        Label(MainTab.translation.title, systemImage: MainTab.translation.systemImage)
                    }
                    .tag(MainTab.translation)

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
