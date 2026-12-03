import SwiftData
import SwiftUI

/// Sekme 1: Havalimanından Konaklamaya Varış Rehberi ve Karşılaştırmalı Ulaşım Ekranı.
struct ArrivalGuideView: View {
    @Environment(\.modelContext) private var modelContext
    @Environment(AppState.self) private var appState
    @Query(sort: \ArrivalGuideRecord.createdAt, order: .reverse) private var savedGuides: [ArrivalGuideRecord]

    @State private var viewModel = ArrivalViewModel()
    @State private var showPlannerForm = true

    private let quickAirports = [
        "Roma Fiumicino (FCO)",
        "Paris Charles de Gaulle (CDG)",
        "Londra Heathrow (LHR)",
        "Tokyo Haneda (HND)",
        "Barselona El Prat (BCN)",
        "Berlin Brandenburg (BER)"
    ]

    var body: some View {
        NavigationStack {
            ScrollView {
                VStack(spacing: 16) {
                    plannerCard
                    HotelRecommendationsSection(viewModel: viewModel)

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
                            icon: "airplane.arrival",
                            title: "Uçaktan Kapıya Adım Adım Varış Planı",
                            subtitle: "İniş yapacağınız havalimanını ve konaklama adresini girin; metro, tren, otobüs, servis ve taksi seçeneklerini süre, ücret ve bilet rehberiyle karşılaştıralım."
                        )
                    }
                }
                .padding()
            }
            .background(AppTheme.groupedBackground)
            .navigationTitle("Varış ve Ulaşım")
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

    private var plannerCard: some View {
        SectionCard {
            VStack(alignment: .leading, spacing: 14) {
                HStack {
                    Label("Varış Planlayıcı", systemImage: "airplane.circle.fill")
                        .font(.headline)
                        .foregroundStyle(AppTheme.primary)
                    Spacer()
                    if viewModel.currentGuide != nil {
                        Button(showPlannerForm ? "Gizle" : "Düzenle") {
                            withAnimation { showPlannerForm.toggle() }
                        }
                        .font(.caption.weight(.semibold))
                    }
                }

                if showPlannerForm {
                    VStack(alignment: .leading, spacing: 10) {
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

                        if !viewModel.countrySuggestions.isEmpty {
                            VStack(alignment: .leading, spacing: 0) {
                                ForEach(viewModel.countrySuggestions.prefix(5), id: \.self) { country in
                                    Button {
                                        viewModel.selectCountry(country)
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
                                        viewModel.airportSuggestions = []
                                    }
                                    .font(.caption2.weight(.medium))
                                    .padding(.horizontal, 10)
                                    .padding(.vertical, 6)
                                    .background(AppTheme.primary.opacity(0.1), in: Capsule())
                                }
                            }
                        }

                        Text("Otel veya Konaklama Adresi")
                            .font(.caption.weight(.semibold))
                            .foregroundStyle(.secondary)
                            .padding(.top, 4)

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

                        Button {
                            Task {
                                await viewModel.generateGuide(modelContext: modelContext, appState: appState)
                                if viewModel.currentGuide != nil {
                                    withAnimation { showPlannerForm = false }
                                }
                            }
                        } label: {
                            HStack {
                                if viewModel.isLoading {
                                    ProgressView()
                                        .tint(.white)
                                } else {
                                    Image(systemName: "sparkles")
                                }
                                Text(viewModel.isLoading ? "Varış Rehberi Hazırlanıyor..." : "Adım Adım Varış Rehberi Oluştur")
                                    .fontWeight(.semibold)
                            }
                            .frame(maxWidth: .infinity)
                            .padding(.vertical, 12)
                        }
                        .buttonStyle(.borderedProminent)
                        .disabled(viewModel.isLoading)
                    }
                } else if let guide = viewModel.currentGuide {
                    VStack(alignment: .leading, spacing: 4) {
                        Text("\(guide.airportName) (\(guide.airportCode)) → \(guide.destinationAddress)")
                            .font(.subheadline.weight(.semibold))
                        Text(guide.summary)
                            .font(.caption)
                            .foregroundStyle(.secondary)
                    }
                }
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

            // Araç türü filtresi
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
                Text("Kayıtlı Varış Rehberleriniz")
                    .font(.headline)
                ForEach(savedGuides.prefix(3)) { guide in
                    Button {
                        viewModel.loadSavedGuide(guide)
                        showPlannerForm = false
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
