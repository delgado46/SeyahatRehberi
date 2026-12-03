import SwiftData
import SwiftUI

/// Sekme 3: Günlük Rota, Harita Yol Tarifi, Müze Bilet Rehberi ve Yerel Yeme-İçme Planlayıcısı.
struct RoutePlannerView: View {
    @Environment(\.modelContext) private var modelContext
    @Environment(AppState.self) private var appState
    @Environment(LocationManager.self) private var locationManager
    @Query(sort: \TravelRouteRecord.createdAt, order: .reverse) private var savedRoutes: [TravelRouteRecord]

    @State private var viewModel = RoutePlannerViewModel()
    @State private var showForm = true

    var body: some View {
        NavigationStack {
            ScrollView {
                VStack(spacing: 16) {
                    plannerFormCard

                    if let error = viewModel.errorMessage {
                        Text(error)
                            .font(.caption)
                            .foregroundStyle(.red)
                            .frame(maxWidth: .infinity, alignment: .leading)
                    }

                    if let route = viewModel.currentRoute {
                        if viewModel.generatedDayRoutes.count > 1 {
                            ScrollView(.horizontal, showsIndicators: false) {
                                HStack(spacing: 8) {
                                    ForEach(Array(viewModel.generatedDayRoutes.enumerated()), id: \.offset) { index, dayRoute in
                                        Button {
                                            viewModel.selectTripDay(index: index)
                                        } label: {
                                            VStack(alignment: .leading, spacing: 2) {
                                                Text("\(dayRoute.dayNumber). Gün")
                                                    .font(.caption.weight(.bold))
                                                Text(dayRoute.country)
                                                    .font(.caption2)
                                                    .opacity(0.85)
                                            }
                                            .padding(.horizontal, 12)
                                            .padding(.vertical, 8)
                                            .foregroundStyle(viewModel.selectedDayIndex == index ? .white : .primary)
                                            .background(viewModel.selectedDayIndex == index ? AppTheme.primary : AppTheme.surface, in: RoundedRectangle(cornerRadius: 12))
                                        }
                                    }
                                }
                            }
                        }

                        routeHeaderCard(route: route)
                        stayAreasCard(route: route)

                        RouteMapView(
                            stops: route.sortedStops,
                            restaurants: viewModel.filteredRestaurants,
                            segments: viewModel.directionSegments
                        ) { stop in
                            viewModel.openInAppleMaps(
                                name: stop.name,
                                latitude: stop.latitude,
                                longitude: stop.longitude
                            )
                        }

                        if !viewModel.directionSegments.isEmpty {
                            Button {
                                viewModel.showStepDirectionsSheet = true
                            } label: {
                                Label("Adım Adım Yol Tariflerini Gör (\(viewModel.directionSegments.count) etap)", systemImage: "figure.walk")
                                    .font(.subheadline.weight(.semibold))
                                    .frame(maxWidth: .infinity)
                                    .padding(.vertical, 10)
                            }
                            .buttonStyle(.bordered)
                        }

                        stopsSection(route: route)
                        restaurantsSection
                    } else {
                        EmptyStateBanner(
                            icon: "map.fill",
                            title: "Çok Günlü Ülke, Gezi ve Konaklama Planı",
                            subtitle: "Hangi ülkede kaç gün kalacağınızı seçin; her gün için ayrı rota, harita çizimi, kalınacak en iyi bölgeler ve yerel restoranları hazırlayalım."
                        )
                    }
                }
                .padding()
            }
            .background(AppTheme.groupedBackground)
            .navigationTitle("Rota ve Keşfet")
            .sheet(item: $viewModel.selectedTicketGuide) { ticket in
                TicketGuideDetailView(guide: ticket)
            }
            .sheet(isPresented: $viewModel.showStepDirectionsSheet) {
                directionsDrawerSheet
            }
            .onAppear {
                if viewModel.currentRoute == nil, let latest = savedRoutes.first {
                    viewModel.loadSavedRoute(latest)
                } else if !appState.activeCityContext.isEmpty && viewModel.cityQuery.isEmpty {
                    viewModel.cityQuery = appState.activeCityContext
                }
            }
        }
    }

    private func stayAreasCard(route: TravelRouteRecord) -> some View {
        SectionCard {
            VStack(alignment: .leading, spacing: 10) {
                HStack {
                    Label("Nerede Kalınır? (\(route.city))", systemImage: "bed.double.fill")
                        .font(.headline)
                        .foregroundStyle(AppTheme.accent)
                    Spacer()
                    BadgePill("Konaklama", color: AppTheme.accent)
                }
                ForEach(viewModel.stayAreasForCurrentRoute) { tip in
                    VStack(alignment: .leading, spacing: 4) {
                        HStack {
                            Text(tip.area)
                                .font(.subheadline.weight(.bold))
                            Spacer()
                            BadgePill(tip.priceNote, color: AppTheme.success)
                        }
                        Text("Kimler için: \(tip.bestFor)")
                            .font(.caption)
                            .foregroundStyle(.secondary)
                        Text("Ulaşım: \(tip.transit)")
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

    private var plannerFormCard: some View {
        SectionCard {
            VStack(alignment: .leading, spacing: 12) {
                HStack {
                    Label("Ülke & Gün Planlayıcı", systemImage: "point.topleft.down.to.point.bottomright.curvepath.fill")
                        .font(.headline)
                        .foregroundStyle(AppTheme.primary)
                    Spacer()
                    if viewModel.currentRoute != nil {
                        Button(showForm ? "Gizle" : "Yeni Plan") {
                            withAnimation { showForm.toggle() }
                        }
                        .font(.caption.weight(.semibold))
                    }
                }

                if showForm {
                    HStack {
                        BadgePill("Toplam: \(viewModel.totalPlannedDays) Gün • \(viewModel.countryStays.count) Ülke", color: AppTheme.success)
                        Spacer()
                        Button("+ Ülke Ekle") {
                            viewModel.addCountryStay()
                        }
                        .font(.caption.weight(.semibold))
                    }

                    ForEach($viewModel.countryStays) { $stay in
                        HStack(spacing: 8) {
                            Picker("Ülke", selection: $stay.country) {
                                ForEach(viewModel.availableCountries, id: \.self) { country in
                                    Text(country).tag(country)
                                }
                            }
                            .pickerStyle(.menu)
                            .frame(maxWidth: .infinity, alignment: .leading)
                            .padding(.horizontal, 8)
                            .padding(.vertical, 4)
                            .background(Color(.tertiarySystemGroupedBackground), in: RoundedRectangle(cornerRadius: 8))

                            Stepper("\(stay.days) Gün", value: $stay.days, in: 1...14)
                                .font(.caption.weight(.semibold))

                            if viewModel.countryStays.count > 1 {
                                Button(role: .destructive) {
                                    viewModel.removeCountryStay(id: stay.id)
                                } label: {
                                    Image(systemName: "xmark.circle.fill")
                                }
                            }
                        }
                    }

                    HStack(spacing: 8) {
                        TextField("Odak Şehir (Örn: Roma, Paris, Tokyo)", text: $viewModel.cityQuery)
                            .textFieldStyle(.roundedBorder)

                        Button {
                            viewModel.useCurrentLocation(locationManager)
                        } label: {
                            Image(systemName: "location.fill")
                                .padding(9)
                        }
                        .buttonStyle(.bordered)
                        .accessibilityLabel("Mevcut Konumumu Kullan")
                    }

                    VStack(alignment: .leading, spacing: 6) {
                        Text("İlgi Alanları")
                            .font(.caption.weight(.semibold))
                            .foregroundStyle(.secondary)

                        ScrollView(.horizontal, showsIndicators: false) {
                            HStack(spacing: 6) {
                                ForEach(viewModel.availableInterests, id: \.self) { interest in
                                    let isSelected = viewModel.selectedInterests.contains(interest)
                                    Button(interest) {
                                        viewModel.toggleInterest(interest)
                                    }
                                    .font(.caption.weight(.medium))
                                    .padding(.horizontal, 10)
                                    .padding(.vertical, 6)
                                    .foregroundStyle(isSelected ? .white : .primary)
                                    .background(isSelected ? AppTheme.primary : Color(.tertiarySystemGroupedBackground), in: Capsule())
                                }
                            }
                        }
                    }

                    Picker("Yeme-İçme Bütçesi", selection: $viewModel.selectedBudget) {
                        ForEach(BudgetTier.allCases) { tier in
                            Text(tier.rawValue).tag(tier)
                        }
                    }
                    .pickerStyle(.segmented)

                    Button {
                        Task {
                            await viewModel.generateRoute(modelContext: modelContext, appState: appState)
                            if viewModel.currentRoute != nil {
                                withAnimation { showForm = false }
                            }
                        }
                    } label: {
                        HStack {
                            if viewModel.isLoading {
                                ProgressView().tint(.white)
                            } else {
                                Image(systemName: "sparkles")
                            }
                            Text(viewModel.isLoading ? "Rota & Mekanlar Hazırlanıyor..." : "Günlük Rota Oluştur")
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
    }

    private func routeHeaderCard(route: TravelRouteRecord) -> some View {
        SectionCard {
            VStack(alignment: .leading, spacing: 8) {
                HStack {
                    BadgePill("\(route.dayNumber). Gün", icon: "calendar", color: AppTheme.primary)
                    BadgePill(String(format: "%.1f km yürüyüş", route.estimatedWalkingKm), icon: "figure.walk", color: AppTheme.accent)
                    Spacer()
                    BadgePill("Çevrimdışı Kayıtlı", icon: "checkmark.icloud.fill", color: AppTheme.success)
                }
                Text(route.title)
                    .font(.title3.weight(.bold))
                Text(route.overview)
                    .font(.subheadline)
                    .foregroundStyle(.secondary)
            }
        }
    }

    private func stopsSection(route: TravelRouteRecord) -> some View {
        VStack(alignment: .leading, spacing: 12) {
            Text("Sıralı Gezi Durakları (\(route.sortedStops.count))")
                .font(.headline)
                .padding(.horizontal, 4)

            ForEach(route.sortedStops) { stop in
                SectionCard {
                    VStack(alignment: .leading, spacing: 10) {
                        HStack(alignment: .top, spacing: 12) {
                            Text("\(stop.orderIndex)")
                                .font(.subheadline.weight(.bold))
                                .foregroundStyle(.white)
                                .frame(width: 28, height: 28)
                                .background(AppTheme.primary, in: Circle())

                            VStack(alignment: .leading, spacing: 4) {
                                HStack {
                                    Text(stop.name)
                                        .font(.headline)
                                    Spacer()
                                    Text(stop.recommendedTimeSlot)
                                        .font(.caption2.weight(.semibold))
                                        .foregroundStyle(AppTheme.primary)
                                }
                                Text("\(stop.localName) • \(stop.category) • ~\(stop.visitDurationMinutes) dk")
                                    .font(.caption)
                                    .foregroundStyle(.secondary)
                            }
                        }

                        Text(stop.shortDescription)
                            .font(.subheadline)
                            .foregroundStyle(.primary)

                        HStack {
                            Label(stop.transitTipFromPrevious, systemImage: "figure.walk")
                                .font(.caption)
                                .foregroundStyle(.secondary)
                            Spacer()
                            Button {
                                viewModel.openInAppleMaps(
                                    name: stop.name,
                                    latitude: stop.latitude,
                                    longitude: stop.longitude
                                )
                            } label: {
                                Label("Yol Tarifi", systemImage: "location.north.line.fill")
                                    .font(.caption.weight(.semibold))
                            }
                            .buttonStyle(.bordered)
                        }

                        if let ticketGuide = stop.ticketGuide {
                            TicketGuideCardView(guide: ticketGuide) {
                                viewModel.selectedTicketGuide = ticketGuide
                            }
                        }
                    }
                }
            }
        }
    }

    private var restaurantsSection: some View {
        VStack(alignment: .leading, spacing: 12) {
            Text("Rota Üzerindeki Yerel Yemek Mekanları")
                .font(.headline)
                .padding(.horizontal, 4)

            // Bütçe Filtresi
            ScrollView(.horizontal, showsIndicators: false) {
                HStack(spacing: 8) {
                    filterPill("Tüm Bütçeler", selected: viewModel.restaurantBudgetFilter == nil) {
                        viewModel.restaurantBudgetFilter = nil
                    }
                    ForEach(BudgetTier.allCases) { tier in
                        filterPill(tier.rawValue, selected: viewModel.restaurantBudgetFilter == tier) {
                            viewModel.restaurantBudgetFilter = tier
                        }
                    }
                }
            }

            // Damak Tadı Filtresi
            ScrollView(.horizontal, showsIndicators: false) {
                HStack(spacing: 8) {
                    filterPill("Tüm Lezzetler", selected: viewModel.restaurantTasteFilter == nil) {
                        viewModel.restaurantTasteFilter = nil
                    }
                    ForEach(TastePreference.allCases) { taste in
                        filterPill(taste.rawValue, selected: viewModel.restaurantTasteFilter == taste) {
                            viewModel.restaurantTasteFilter = taste
                        }
                    }
                }
            }

            if viewModel.filteredRestaurants.isEmpty {
                SectionCard {
                    Text("Seçili filtrelere uyan mekan bulunamadı. Filtreleri genişleterek tüm yerel önerileri görebilirsiniz.")
                        .font(.subheadline)
                        .foregroundStyle(.secondary)
                }
            } else {
                ForEach(viewModel.filteredRestaurants) { restaurant in
                    RestaurantDetailCard(restaurant: restaurant) {
                        viewModel.openInAppleMaps(
                            name: restaurant.name,
                            latitude: restaurant.latitude,
                            longitude: restaurant.longitude
                        )
                    }
                }
            }
        }
    }

    private var directionsDrawerSheet: some View {
        NavigationStack {
            List {
                ForEach(viewModel.directionSegments) { segment in
                    Section {
                        ForEach(segment.stepInstructions, id: \.self) { instruction in
                            Label(instruction, systemImage: "arrow.turn.up.right")
                                .font(.subheadline)
                        }
                    } header: {
                        HStack {
                            Text("\(segment.fromName) → \(segment.toName)")
                            Spacer()
                            Text("\(Int(segment.distanceMeters)) m • ~\(segment.expectedTravelMinutes) dk")
                        }
                    }
                }
            }
            .navigationTitle("Adım Adım Yol Tarifi")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .topBarTrailing) {
                    Button("Kapat") {
                        viewModel.showStepDirectionsSheet = false
                    }
                }
            }
        }
    }

    private func filterPill(_ title: String, selected: Bool, action: @escaping () -> Void) -> some View {
        Button(action: action) {
            Text(title)
                .font(.caption.weight(.semibold))
                .padding(.horizontal, 12)
                .padding(.vertical, 7)
                .foregroundStyle(selected ? .white : .primary)
                .background(selected ? AppTheme.accent : AppTheme.surface, in: Capsule())
        }
    }
}
