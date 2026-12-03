import SwiftData
import SwiftUI
import UIKit

/// Sekme 1: Uçuş Bilgileri (Kalkış, Aktarmalar, İniş Ülkesi, Havalimanı, Saat ve Yolcu).
struct FlightInfoView: View {
    @Environment(AppState.self) private var appState
    @Bindable var viewModel: ArrivalViewModel

    private let quickCountries = [
        "İtalya", "Almanya", "Fransa", "İngiltere", "İspanya", "Hollanda",
        "Japonya", "BAE", "Yunanistan", "Avusturya", "Çekya", "ABD"
    ]

    private let quickAirports = [
        "Roma Fiumicino (FCO)",
        "Paris Charles de Gaulle (CDG)",
        "Londra Heathrow (LHR)",
        "Tokyo Haneda (HND)",
        "Barselona El Prat (BCN)",
        "Berlin Brandenburg (BER)",
        "Amsterdam Schiphol (AMS)",
        "Dubai Uluslararası (DXB)"
    ]

    var body: some View {
        NavigationStack {
            ScrollView {
                VStack(spacing: 16) {
                    SectionCard {
                        VStack(alignment: .leading, spacing: 12) {
                            Label("Uçuş ve Aktarma Bilgileri", systemImage: "airplane.departure")
                                .font(.headline)
                                .foregroundStyle(AppTheme.primary)

                            HStack {
                                Text("Uçağın Kalkış Noktası (İsteğe Bağlı)")
                                    .font(.caption.weight(.semibold))
                                    .foregroundStyle(.secondary)
                                Spacer()
                                if !viewModel.departureAirportQuery.isEmpty {
                                    Button("Temizle") {
                                        viewModel.departureAirportQuery = ""
                                    }
                                    .font(.caption2.weight(.semibold))
                                }
                            }

                            TextField("Örn: İstanbul (IST), Sabiha Gökçen (SAW), Ankara (ESB)...", text: $viewModel.departureAirportQuery)
                                .textFieldStyle(.roundedBorder)

                            HStack {
                                Text("Aktarma Bilgileri (İsteğe Bağlı)")
                                    .font(.caption.weight(.semibold))
                                    .foregroundStyle(.secondary)
                                Spacer()
                                Button("+ Aktarma Ekle") {
                                    viewModel.addLayover()
                                }
                                .font(.caption.weight(.semibold))
                            }

                            ForEach($viewModel.layovers) { $layover in
                                VStack(alignment: .leading, spacing: 6) {
                                    HStack {
                                        Text("Aktarma Havalimanı")
                                            .font(.caption2.weight(.bold))
                                            .foregroundStyle(AppTheme.accent)
                                        Spacer()
                                        Button("Kaldır", role: .destructive) {
                                            viewModel.removeLayover(id: layover.id)
                                        }
                                        .font(.caption2)
                                    }
                                    TextField("Örn: Frankfurt (FRA), Doha (DOH)", text: $layover.airportName)
                                        .textFieldStyle(.roundedBorder)
                                    HStack(spacing: 8) {
                                        TextField("Bekleme (2s 15dk)", text: $layover.waitDuration)
                                            .textFieldStyle(.roundedBorder)
                                        TextField("Bagaj / Transit Notu", text: $layover.baggageNote)
                                            .textFieldStyle(.roundedBorder)
                                    }
                                }
                                .padding(10)
                                .background(Color(.tertiarySystemGroupedBackground), in: RoundedRectangle(cornerRadius: 10))
                            }

                            Divider().padding(.vertical, 2)

                            HStack {
                                Text("İniş Yapılacak Ülke (İsteğe Bağlı)")
                                    .font(.caption.weight(.semibold))
                                    .foregroundStyle(.secondary)
                                Spacer()
                                if !viewModel.countryQuery.isEmpty {
                                    Button("Temizle") {
                                        viewModel.clearCountry()
                                    }
                                    .font(.caption2.weight(.semibold))
                                }
                            }

                            TextField(
                                "Örn: İtalya, Almanya, Japonya, Fransa...",
                                text: Binding(
                                    get: { viewModel.countryQuery },
                                    set: { viewModel.updateCountryQuery($0) }
                                )
                            )
                            .textFieldStyle(.roundedBorder)

                            ScrollView(.horizontal, showsIndicators: false) {
                                HStack(spacing: 6) {
                                    ForEach(quickCountries, id: \.self) { country in
                                        Button(country) {
                                            let mapped = country == "İngiltere" ? "Birleşik Krallık" : country
                                            viewModel.selectCountry(mapped)
                                            appState.activeCountryContext = mapped
                                            if let city = viewModel.detectedAirport?.city {
                                                appState.activeCityContext = city
                                            }
                                        }
                                        .font(.caption2.weight(.medium))
                                        .padding(.horizontal, 10)
                                        .padding(.vertical, 6)
                                        .background(AppTheme.accent.opacity(0.12), in: Capsule())
                                    }
                                }
                            }

                            if !viewModel.countrySuggestions.isEmpty {
                                VStack(alignment: .leading, spacing: 0) {
                                    ForEach(viewModel.countrySuggestions.prefix(5), id: \.self) { country in
                                        Button {
                                            viewModel.selectCountry(country)
                                            appState.activeCountryContext = country
                                            if let city = viewModel.detectedAirport?.city {
                                                appState.activeCityContext = city
                                            }
                                        } label: {
                                            HStack {
                                                Text(country)
                                                    .font(.caption.weight(.semibold))
                                                    .foregroundStyle(.primary)
                                                Spacer()
                                                Image(systemName: "flag.fill")
                                                    .font(.caption2)
                                                    .foregroundStyle(AppTheme.primary)
                                            }
                                            .padding(.vertical, 8)
                                            .padding(.horizontal, 10)
                                        }
                                        Divider()
                                    }
                                }
                                .background(Color(.tertiarySystemGroupedBackground), in: RoundedRectangle(cornerRadius: 10))
                            }

                            Text("İniş Yapılacak Havalimanı")
                                .font(.caption.weight(.semibold))
                                .foregroundStyle(.secondary)
                                .padding(.top, 2)

                            TextField(
                                "Örn: FCO, Roma, Charles de Gaulle, Münih...",
                                text: Binding(
                                    get: { viewModel.airportQuery },
                                    set: { viewModel.updateAirportQuery($0) }
                                )
                            )
                            .textFieldStyle(.roundedBorder)

                            if let detected = viewModel.detectedAirport {
                                BadgePill(
                                    "Tespit edildi: \(detected.city)\(detected.country.isEmpty ? "" : ", \(detected.country)") • \(detected.code)",
                                    icon: "checkmark.circle.fill",
                                    color: AppTheme.success
                                )
                            }

                            if !viewModel.airportSuggestions.isEmpty {
                                VStack(alignment: .leading, spacing: 0) {
                                    ForEach(viewModel.airportSuggestions) { suggestion in
                                        Button {
                                            viewModel.selectAirport(suggestion)
                                            appState.activeCityContext = suggestion.city
                                            if !suggestion.country.isEmpty {
                                                appState.activeCountryContext = suggestion.country
                                            }
                                        } label: {
                                            HStack {
                                                VStack(alignment: .leading, spacing: 2) {
                                                    Text(suggestion.name)
                                                        .font(.caption.weight(.semibold))
                                                        .foregroundStyle(.primary)
                                                    Text("\(suggestion.city)\(suggestion.country.isEmpty ? "" : ", \(suggestion.country)")")
                                                        .font(.caption2)
                                                        .foregroundStyle(.secondary)
                                                }
                                                Spacer()
                                                Text(suggestion.code)
                                                    .font(.caption2.weight(.bold))
                                                    .padding(.horizontal, 7)
                                                    .padding(.vertical, 4)
                                                    .foregroundStyle(AppTheme.primary)
                                                    .background(AppTheme.primary.opacity(0.12), in: RoundedRectangle(cornerRadius: 6))
                                            }
                                            .padding(.vertical, 8)
                                            .padding(.horizontal, 10)
                                        }
                                        Divider()
                                    }
                                }
                                .background(Color(.tertiarySystemGroupedBackground), in: RoundedRectangle(cornerRadius: 10))
                            }

                            ScrollView(.horizontal, showsIndicators: false) {
                                HStack(spacing: 6) {
                                    ForEach(quickAirports, id: \.self) { item in
                                        Button(item) {
                                            viewModel.updateAirportQuery(item)
                                            if let detected = viewModel.detectedAirport {
                                                viewModel.selectAirport(detected)
                                                appState.activeCityContext = detected.city
                                                if !detected.country.isEmpty {
                                                    appState.activeCountryContext = detected.country
                                                }
                                            }
                                        }
                                        .font(.caption2.weight(.medium))
                                        .padding(.horizontal, 10)
                                        .padding(.vertical, 6)
                                        .background(AppTheme.primary.opacity(0.1), in: Capsule())
                                    }
                                }
                            }

                            HStack(spacing: 12) {
                                DatePicker(
                                    "İniş Saati",
                                    selection: $viewModel.arrivalTime,
                                    displayedComponents: .hourAndMinute
                                )
                                .font(.caption.weight(.semibold))

                                Divider().frame(height: 22)

                                Stepper("Yolcu: \(viewModel.passengerCount)", value: $viewModel.passengerCount, in: 1...8)
                                    .font(.caption.weight(.semibold))
                            }
                            .padding(.top, 4)
                        }
                    }

                    // Sonraki sekmelere hızlı geçiş
                    HStack(spacing: 10) {
                        Button {
                            appState.selectedTab = .stay
                        } label: {
                            Label("Konaklama & Navigasyon", systemImage: "bed.double.fill")
                                .font(.subheadline.weight(.semibold))
                                .frame(maxWidth: .infinity)
                                .padding(.vertical, 12)
                        }
                        .buttonStyle(.borderedProminent)

                        Button {
                            appState.selectedTab = .transport
                        } label: {
                            Label("Ulaşım", systemImage: "tram.fill")
                                .font(.subheadline.weight(.semibold))
                                .frame(maxWidth: .infinity)
                                .padding(.vertical, 12)
                        }
                        .buttonStyle(.bordered)
                    }
                }
                .padding()
            }
            .background(AppTheme.groupedBackground)
            .navigationTitle("Uçuş Bilgileri")
            .toolbar {
                ToolbarItem(placement: .topBarTrailing) {
                    Button {
                        appState.showSettingsSheet = true
                    } label: {
                        Image(systemName: "gearshape")
                    }
                    .accessibilityLabel("Ayarlar")
                }
            }
        }
    }
}

/// Sekme 2: Konaklama Adresi, Navigasyon Bilgileri (GPS / Harita Linki / Yol Tarifi) ve Otel Önerileri.
struct StayAndNavigationView: View {
    @Environment(\.modelContext) private var modelContext
    @Environment(AppState.self) private var appState
    @Bindable var viewModel: ArrivalViewModel

    var body: some View {
        NavigationStack {
            ScrollView {
                VStack(spacing: 16) {
                    activeFlightStrip
                    stayAddressAndNavigationCard
                    HotelRecommendationsSection(viewModel: viewModel)
                }
                .padding()
            }
            .background(AppTheme.groupedBackground)
            .navigationTitle("Konaklama & Navigasyon")
            .toolbar {
                ToolbarItem(placement: .topBarTrailing) {
                    Button {
                        appState.showSettingsSheet = true
                    } label: {
                        Image(systemName: "gearshape")
                    }
                    .accessibilityLabel("Ayarlar")
                }
            }
        }
    }

    private var activeFlightStrip: some View {
        HStack(spacing: 10) {
            Image(systemName: "airplane.arrival")
                .foregroundStyle(AppTheme.primary)
            VStack(alignment: .leading, spacing: 2) {
                Text("Aktif İniş Noktası")
                    .font(.caption2.weight(.semibold))
                    .foregroundStyle(.secondary)
                Text(viewModel.airportQuery.isEmpty ? "Havalimanı seçilmedi" : viewModel.airportQuery)
                    .font(.caption.weight(.bold))
                    .lineLimit(1)
            }
            Spacer()
            Button("Uçuşu Değiştir") {
                appState.selectedTab = .flight
            }
            .font(.caption.weight(.semibold))
        }
        .padding(12)
        .background(AppTheme.surface, in: RoundedRectangle(cornerRadius: 14))
    }

    private var stayAddressAndNavigationCard: some View {
        SectionCard {
            VStack(alignment: .leading, spacing: 12) {
                HStack {
                    Label("Konaklama Adresi & Navigasyon", systemImage: "location.circle.fill")
                        .font(.headline)
                        .foregroundStyle(AppTheme.primary)
                    Spacer()
                    if let coords = viewModel.formattedCoordinateText {
                        BadgePill(coords, icon: "mappin.and.ellipse", color: AppTheme.success)
                    }
                }

                Text("Otel veya Konaklama Adresi")
                    .font(.caption.weight(.semibold))
                    .foregroundStyle(.secondary)

                TextField(
                    "Örn: Hotel Artemide, Via Nazionale, Roma",
                    text: Binding(
                        get: { viewModel.destinationAddress },
                        set: { viewModel.updateAddressQuery($0) }
                    )
                )
                .textFieldStyle(.roundedBorder)

                if !viewModel.addressSuggestions.isEmpty {
                    VStack(alignment: .leading, spacing: 0) {
                        ForEach(viewModel.addressSuggestions, id: \.self) { suggestion in
                            Button {
                                viewModel.selectSuggestion(suggestion)
                                Task { await viewModel.geocodeDestinationAddress(silent: true) }
                            } label: {
                                VStack(alignment: .leading, spacing: 2) {
                                    Text(suggestion.title)
                                        .font(.caption.weight(.semibold))
                                        .foregroundStyle(.primary)
                                    if !suggestion.subtitle.isEmpty {
                                        Text(suggestion.subtitle)
                                            .font(.caption2)
                                            .foregroundStyle(.secondary)
                                    }
                                }
                                .padding(.vertical, 8)
                                .padding(.horizontal, 10)
                                .frame(maxWidth: .infinity, alignment: .leading)
                            }
                            Divider()
                        }
                    }
                    .background(Color(.tertiarySystemGroupedBackground), in: RoundedRectangle(cornerRadius: 10))
                }

                Divider()

                Text("Harita Linki veya GPS Koordinatı (Google / Apple Maps / Waze)")
                    .font(.caption.weight(.semibold))
                    .foregroundStyle(.secondary)

                HStack(spacing: 8) {
                    TextField("Harita linki veya 41.9028, 12.4964 yapıştırın", text: $viewModel.destinationNavLink)
                        .textFieldStyle(.roundedBorder)
                        .autocorrectionDisabled()
                        .textInputAutocapitalization(.never)

                    Button("Linkten Oku") {
                        viewModel.parseNavigationInput()
                    }
                    .buttonStyle(.bordered)
                    .font(.caption.weight(.semibold))
                }

                HStack(spacing: 8) {
                    VStack(alignment: .leading, spacing: 4) {
                        Text("Enlem (Lat)")
                            .font(.caption2.weight(.semibold))
                            .foregroundStyle(.secondary)
                        TextField("41.902800", text: $viewModel.destinationLatitude)
                            .textFieldStyle(.roundedBorder)
                            .keyboardType(.numbersAndPunctuation)
                    }
                    VStack(alignment: .leading, spacing: 4) {
                        Text("Boylam (Lng)")
                            .font(.caption2.weight(.semibold))
                            .foregroundStyle(.secondary)
                        TextField("12.496400", text: $viewModel.destinationLongitude)
                            .textFieldStyle(.roundedBorder)
                            .keyboardType(.numbersAndPunctuation)
                    }
                }

                HStack(spacing: 8) {
                    Button {
                        Task { await viewModel.geocodeDestinationAddress() }
                    } label: {
                        HStack(spacing: 6) {
                            if viewModel.isGeocodingAddress {
                                ProgressView().controlSize(.small)
                            } else {
                                Image(systemName: "location.magnifyingglass")
                            }
                            Text("Adresten Konum Bul (GPS)")
                        }
                        .font(.caption.weight(.semibold))
                        .frame(maxWidth: .infinity)
                    }
                    .buttonStyle(.bordered)
                    .disabled(viewModel.isGeocodingAddress)

                    Button {
                        viewModel.saveStayNavigationOffline()
                    } label: {
                        Label("Navigasyonu Kaydet", systemImage: "square.and.arrow.down")
                            .font(.caption.weight(.semibold))
                            .frame(maxWidth: .infinity)
                    }
                    .buttonStyle(.borderedProminent)
                }

                Text("Kapı / Giriş / En Yakın Durak Notu (Çevrimdışı)")
                    .font(.caption.weight(.semibold))
                    .foregroundStyle(.secondary)

                TextField("Örn: Metro B Cavour çıkışı 4 dk yürüme, kapı kodu 4821#", text: $viewModel.destinationNavNote)
                    .textFieldStyle(.roundedBorder)

                if let status = viewModel.navStatusMessage {
                    HStack(spacing: 6) {
                        Image(systemName: "checkmark.circle.fill")
                        Text(status)
                    }
                    .font(.caption)
                    .foregroundStyle(AppTheme.success)
                }

                // Tek dokunuşla dış navigasyon butonları
                VStack(spacing: 8) {
                    HStack(spacing: 8) {
                        if let transitURL = viewModel.appleMapsDirectionsURL(transit: true) {
                            Link(destination: transitURL) {
                                Label("Apple Harita (Toplu Taşıma)", systemImage: "tram.fill")
                                    .font(.caption.weight(.semibold))
                                    .frame(maxWidth: .infinity)
                                    .padding(.vertical, 8)
                            }
                            .buttonStyle(.bordered)
                        }
                        if let walkURL = viewModel.appleMapsDirectionsURL(transit: false) {
                            Link(destination: walkURL) {
                                Label("Apple Harita (Yürüyüş)", systemImage: "figure.walk")
                                    .font(.caption.weight(.semibold))
                                    .frame(maxWidth: .infinity)
                                    .padding(.vertical, 8)
                            }
                            .buttonStyle(.bordered)
                        }
                    }

                    HStack(spacing: 8) {
                        if let googleURL = viewModel.googleMapsDirectionsURL() {
                            Link(destination: googleURL) {
                                Label("Google Maps", systemImage: "map.fill")
                                    .font(.caption.weight(.semibold))
                                    .frame(maxWidth: .infinity)
                                    .padding(.vertical, 8)
                            }
                            .buttonStyle(.bordered)
                        }
                        if let wazeURL = viewModel.wazeDirectionsURL() {
                            Link(destination: wazeURL) {
                                Label("Waze", systemImage: "car.fill")
                                    .font(.caption.weight(.semibold))
                                    .frame(maxWidth: .infinity)
                                    .padding(.vertical, 8)
                            }
                            .buttonStyle(.bordered)
                        }
                        if let coords = viewModel.formattedCoordinateText {
                            Button {
                                UIPasteboard.general.string = coords
                                viewModel.navStatusMessage = "Koordinat kopyalandı: \(coords)"
                            } label: {
                                Image(systemName: "doc.on.doc")
                                    .padding(.vertical, 8)
                            }
                            .buttonStyle(.bordered)
                            .accessibilityLabel("Koordinatı Kopyala")
                        }
                    }
                }

                Button {
                    viewModel.saveStayNavigationOffline(silent: true)
                    appState.selectedTab = .transport
                    Task {
                        await viewModel.generateGuide(modelContext: modelContext, appState: appState)
                    }
                } label: {
                    Label("Bu Adrese Havalimanı Ulaşımı Hazırla", systemImage: "tram.circle.fill")
                        .font(.subheadline.weight(.semibold))
                        .frame(maxWidth: .infinity)
                        .padding(.vertical, 12)
                }
                .buttonStyle(.borderedProminent)
            }
        }
    }
}

/// Sekme 3: Ulaşım Rehberi (Havalimanından Konaklamaya Numaralı Otobüs, Tren, Metro, Servis, Taksi).
struct TransportGuideView: View {
    @Environment(\.modelContext) private var modelContext
    @Environment(AppState.self) private var appState
    @Query(sort: \ArrivalGuideRecord.createdAt, order: .reverse) private var savedGuides: [ArrivalGuideRecord]
    @Bindable var viewModel: ArrivalViewModel

    var body: some View {
        NavigationStack {
            ScrollView {
                VStack(spacing: 16) {
                    tripSummaryCard

                    if let error = viewModel.errorMessage {
                        HStack(spacing: 8) {
                            Image(systemName: "exclamationmark.triangle.fill")
                            Text(error)
                                .font(.caption)
                        }
                        .padding(12)
                        .frame(maxWidth: .infinity, alignment: .leading)
                        .foregroundStyle(.red)
                        .background(Color.red.opacity(0.1), in: RoundedRectangle(cornerRadius: 12))
                    }

                    if let info = viewModel.saveConfirmationMessage {
                        HStack(spacing: 8) {
                            Image(systemName: "checkmark.icloud.fill")
                            Text(info)
                                .font(.caption.weight(.medium))
                        }
                        .padding(12)
                        .frame(maxWidth: .infinity, alignment: .leading)
                        .foregroundStyle(AppTheme.success)
                        .background(AppTheme.success.opacity(0.12), in: RoundedRectangle(cornerRadius: 12))
                    }

                    if let guide = viewModel.currentGuide {
                        quickCompareOverview(guide: guide)
                        arrivalStepsSection(guide: guide)
                        transportOptionsSection(guide: guide)
                        if !guide.touristPasses.isEmpty {
                            touristPassesSection(guide: guide)
                        }
                    } else if !savedGuides.isEmpty {
                        recentSavedGuidesSection
                    } else {
                        EmptyStateBanner(
                            icon: "tram.fill",
                            title: "Uçaktan Kapıya Adım Adım Ulaşım Planı",
                            subtitle: "Uçuş ve Konaklama sekmelerindeki bilgilerinizle numaralı otobüs, tren, metro, servis ve taksi seçeneklerini karşılaştırmalı olarak hazırlayın."
                        )
                    }
                }
                .padding()
            }
            .background(AppTheme.groupedBackground)
            .navigationTitle("Ulaşım Rehberi")
            .toolbar {
                ToolbarItem(placement: .topBarTrailing) {
                    Button {
                        appState.showSettingsSheet = true
                    } label: {
                        Image(systemName: "gearshape")
                    }
                    .accessibilityLabel("Ayarlar")
                }
            }
            .sheet(item: $viewModel.selectedTicketGuide) { ticketGuide in
                TicketGuideDetailView(guide: ticketGuide)
            }
            .onAppear {
                if viewModel.currentGuide == nil, let latest = savedGuides.first {
                    viewModel.loadSavedGuide(latest)
                }
            }
        }
    }

    private var tripSummaryCard: some View {
        SectionCard {
            VStack(alignment: .leading, spacing: 12) {
                Label("Uçuş + Konaklama Özeti", systemImage: "arrow.triangle.turn.up.right.diamond.fill")
                    .font(.headline)
                    .foregroundStyle(AppTheme.primary)

                VStack(alignment: .leading, spacing: 6) {
                    HStack(alignment: .top) {
                        Image(systemName: "airplane.arrival")
                            .foregroundStyle(AppTheme.primary)
                        Text(viewModel.airportQuery.isEmpty ? "Havalimanı seçilmedi" : viewModel.airportQuery)
                            .font(.subheadline.weight(.semibold))
                        Spacer()
                        Button("Düzenle") { appState.selectedTab = .flight }
                            .font(.caption.weight(.semibold))
                    }

                    HStack(alignment: .top) {
                        Image(systemName: "bed.double.fill")
                            .foregroundStyle(AppTheme.accent)
                        VStack(alignment: .leading, spacing: 2) {
                            Text(viewModel.destinationAddress.isEmpty ? "Konaklama adresi girilmedi" : viewModel.destinationAddress)
                                .font(.subheadline.weight(.semibold))
                            if let coords = viewModel.formattedCoordinateText {
                                Text("GPS: \(coords)")
                                    .font(.caption2)
                                    .foregroundStyle(AppTheme.success)
                            }
                            if !viewModel.destinationNavNote.isEmpty {
                                Text("Not: \(viewModel.destinationNavNote)")
                                    .font(.caption2)
                                    .foregroundStyle(.secondary)
                            }
                        }
                        Spacer()
                        Button("Düzenle") { appState.selectedTab = .stay }
                            .font(.caption.weight(.semibold))
                    }
                }

                // Hızlı navigasyon bağlantıları
                HStack(spacing: 8) {
                    if let appleURL = viewModel.appleMapsDirectionsURL(transit: true) {
                        Link(destination: appleURL) {
                            Label("Apple Harita", systemImage: "location.fill")
                                .font(.caption2.weight(.semibold))
                                .frame(maxWidth: .infinity)
                        }
                        .buttonStyle(.bordered)
                    }
                    if let googleURL = viewModel.googleMapsDirectionsURL() {
                        Link(destination: googleURL) {
                            Label("Google Maps", systemImage: "map.fill")
                                .font(.caption2.weight(.semibold))
                                .frame(maxWidth: .infinity)
                        }
                        .buttonStyle(.bordered)
                    }
                    if let wazeURL = viewModel.wazeDirectionsURL() {
                        Link(destination: wazeURL) {
                            Label("Waze", systemImage: "car.fill")
                                .font(.caption2.weight(.semibold))
                                .frame(maxWidth: .infinity)
                        }
                        .buttonStyle(.bordered)
                    }
                }

                Button {
                    Task {
                        await viewModel.generateGuide(modelContext: modelContext, appState: appState)
                    }
                } label: {
                    HStack {
                        if viewModel.isLoading {
                            ProgressView()
                                .tint(.white)
                        } else {
                            Image(systemName: "sparkles")
                        }
                        Text(viewModel.isLoading ? "Ulaşım Rehberi Hazırlanıyor..." : "Adım Adım Ulaşım Rehberi Oluştur")
                            .fontWeight(.semibold)
                    }
                    .frame(maxWidth: .infinity)
                    .padding(.vertical, 12)
                }
                .buttonStyle(.borderedProminent)
                .disabled(viewModel.isLoading)
            }
        }
    }

    private func quickCompareOverview(guide: ArrivalGuideRecord) -> some View {
        HStack(spacing: 12) {
            if let cheapest = guide.cheapestOption {
                VStack(alignment: .leading, spacing: 6) {
                    BadgePill("En Ucuz Seçenek", icon: "tag.fill", color: AppTheme.success)
                    Text(cheapest.mode.rawValue)
                        .font(.headline)
                    Text("\(String(format: "%.0f", cheapest.estimatedCostLocal)) \(cheapest.currencyCode) (~\(Int(cheapest.estimatedCostTRY)) ₺)")
                        .font(.subheadline.weight(.bold))
                        .foregroundStyle(AppTheme.success)
                    Text("\(cheapest.estimatedMinutes) dakika • \(cheapest.providerName)")
                        .font(.caption)
                        .foregroundStyle(.secondary)
                        .lineLimit(2)
                }
                .padding(14)
                .frame(maxWidth: .infinity, alignment: .leading)
                .background(AppTheme.surface, in: RoundedRectangle(cornerRadius: 16))
            }

            if let fastest = guide.fastestOption {
                VStack(alignment: .leading, spacing: 6) {
                    BadgePill("En Hızlı Seçenek", icon: "bolt.fill", color: AppTheme.accent)
                    Text(fastest.mode.rawValue)
                        .font(.headline)
                    Text("\(fastest.estimatedMinutes) dakika")
                        .font(.subheadline.weight(.bold))
                        .foregroundStyle(AppTheme.accent)
                    Text("\(String(format: "%.0f", fastest.estimatedCostLocal)) \(fastest.currencyCode) (~\(Int(fastest.estimatedCostTRY)) ₺)")
                        .font(.caption)
                        .foregroundStyle(.secondary)
                        .lineLimit(2)
                }
                .padding(14)
                .frame(maxWidth: .infinity, alignment: .leading)
                .background(AppTheme.surface, in: RoundedRectangle(cornerRadius: 16))
            }
        }
    }

    private func arrivalStepsSection(guide: ArrivalGuideRecord) -> some View {
        SectionCard {
            VStack(alignment: .leading, spacing: 12) {
                Label("Uçaktan Kapıya Adım Adım Süreç", systemImage: "list.number")
                    .font(.headline)

                ForEach(guide.steps.sorted(by: { $0.stepNumber < $1.stepNumber })) { step in
                    HStack(alignment: .top, spacing: 12) {
                        Text("\(step.stepNumber)")
                            .font(.caption.weight(.bold))
                            .foregroundStyle(.white)
                            .frame(width: 24, height: 24)
                            .background(AppTheme.primary, in: Circle())

                        VStack(alignment: .leading, spacing: 4) {
                            HStack {
                                Text(step.title)
                                    .font(.subheadline.weight(.semibold))
                                Spacer()
                                Text("~\(step.estimatedMinutes) dk")
                                    .font(.caption2.weight(.medium))
                                    .foregroundStyle(.secondary)
                            }
                            Text(step.detail)
                                .font(.caption)
                                .foregroundStyle(.secondary)
                            if let tip = step.tip, !tip.isEmpty {
                                Label(tip, systemImage: "lightbulb.fill")
                                    .font(.caption2)
                                    .foregroundStyle(AppTheme.accent)
                            }
                        }
                    }
                    if step.stepNumber < guide.steps.count {
                        Divider().padding(.leading, 36)
                    }
                }
            }
        }
    }

    private func transportOptionsSection(guide: ArrivalGuideRecord) -> some View {
        VStack(alignment: .leading, spacing: 12) {
            HStack {
                Text("Ulaşım Seçenekleri (\(viewModel.filteredAndSortedOptions.count))")
                    .font(.headline)
                Spacer()
            }
            .padding(.horizontal, 4)

            Picker("Sıralama", selection: $viewModel.sortOption) {
                ForEach(TransportSortOption.allCases) { option in
                    Text(option.rawValue).tag(option)
                }
            }
            .pickerStyle(.segmented)

            ScrollView(.horizontal, showsIndicators: false) {
                HStack(spacing: 8) {
                    filterChip(title: "Tümü", isSelected: viewModel.selectedModeFilter == nil) {
                        viewModel.selectedModeFilter = nil
                    }
                    ForEach(TransportMode.allCases) { mode in
                        if guide.transportOptions.contains(where: { $0.mode == mode }) {
                            filterChip(title: mode.rawValue, isSelected: viewModel.selectedModeFilter == mode) {
                                viewModel.selectedModeFilter = mode
                            }
                        }
                    }
                }
            }

            let cheapestId = guide.cheapestOption?.id
            let fastestId = guide.fastestOption?.id

            ForEach(viewModel.filteredAndSortedOptions) { option in
                TransportComparisonCard(
                    option: option,
                    isCheapest: option.id == cheapestId,
                    isFastest: option.id == fastestId
                ) { ticketGuide in
                    viewModel.selectedTicketGuide = ticketGuide
                }
            }
        }
    }

    private func touristPassesSection(guide: ArrivalGuideRecord) -> some View {
        SectionCard {
            VStack(alignment: .leading, spacing: 10) {
                Label("Şehir İçi Ulaşım & Turist Kartları", systemImage: "creditcard.fill")
                    .font(.headline)
                    .foregroundStyle(AppTheme.success)

                ForEach(guide.touristPasses) { pass in
                    VStack(alignment: .leading, spacing: 4) {
                        HStack {
                            Text(pass.name)
                                .font(.subheadline.weight(.bold))
                            Spacer()
                            BadgePill(pass.priceText, color: AppTheme.success)
                        }
                        Text("\(pass.durationText) • \(pass.savingsNote)")
                            .font(.caption)
                            .foregroundStyle(.secondary)
                        Text("Alım Noktası: \(pass.whereToBuy)")
                            .font(.caption2.weight(.medium))
                            .foregroundStyle(AppTheme.primary)
                    }
                    .padding(10)
                    .frame(maxWidth: .infinity, alignment: .leading)
                    .background(Color(.tertiarySystemGroupedBackground), in: RoundedRectangle(cornerRadius: 10))
                }
            }
        }
    }

    private var recentSavedGuidesSection: some View {
        SectionCard {
            VStack(alignment: .leading, spacing: 10) {
                Text("Kayıtlı Ulaşım Rehberleriniz")
                    .font(.headline)
                ForEach(savedGuides.prefix(3)) { guide in
                    Button {
                        viewModel.loadSavedGuide(guide)
                    } label: {
                        HStack {
                            VStack(alignment: .leading, spacing: 2) {
                                Text("\(guide.airportCode) → \(guide.city)")
                                    .font(.subheadline.weight(.semibold))
                                Text(guide.destinationAddress)
                                    .font(.caption)
                                    .foregroundStyle(.secondary)
                                    .lineLimit(1)
                            }
                            Spacer()
                            Image(systemName: "chevron.right")
                                .foregroundStyle(.secondary)
                        }
                        .padding(.vertical, 6)
                    }
                    .buttonStyle(.plain)
                }
            }
        }
    }

    private func filterChip(title: String, isSelected: Bool, action: @escaping () -> Void) -> some View {
        Button(action: action) {
            Text(title)
                .font(.caption.weight(.semibold))
                .padding(.horizontal, 12)
                .padding(.vertical, 7)
                .foregroundStyle(isSelected ? .white : .primary)
                .background(isSelected ? AppTheme.primary : AppTheme.surface, in: Capsule())
        }
    }
}

/// Geriye dönük uyumluluk sarmalayıcısı.
struct ArrivalGuideView: View {
    @State private var viewModel = ArrivalViewModel()

    var body: some View {
        TransportGuideView(viewModel: viewModel)
    }
}
