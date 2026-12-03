import MapKit
import SwiftData
import SwiftUI

/// Sekme 5: İnternet bağlantısı zayıf veya yokken tüm varış rehberleri, bilet bilgileri,
/// rotalar, çeviriler ve asistan notlarına çevrimdışı erişim sağlayan kasa.
struct SavedItemsView: View {
    enum SavedCategory: String, CaseIterable, Identifiable {
        case arrivals = "Varışlar"
        case tickets = "Biletler"
        case routes = "Rotalar"
        case notes = "Notlar"

        var id: String { rawValue }
    }

    @Environment(\.modelContext) private var modelContext
    @Environment(AppState.self) private var appState
    @Environment(NetworkMonitor.self) private var networkMonitor

    @Query(sort: \ArrivalGuideRecord.createdAt, order: .reverse) private var arrivalGuides: [ArrivalGuideRecord]
    @Query(sort: \TicketGuideRecord.createdAt, order: .reverse) private var ticketGuides: [TicketGuideRecord]
    @Query(sort: \TravelRouteRecord.createdAt, order: .reverse) private var routes: [TravelRouteRecord]
    @Query(sort: \SavedTranslationRecord.createdAt, order: .reverse) private var translations: [SavedTranslationRecord]
    @Query(filter: #Predicate<AssistantMessageRecord> { $0.isBookmarked == true }, sort: \AssistantMessageRecord.createdAt, order: .reverse)
    private var bookmarkedAnswers: [AssistantMessageRecord]

    @State private var selectedCategory: SavedCategory = .arrivals
    @State private var selectedTicket: TicketGuideRecord?

    var body: some View {
        NavigationStack {
            VStack(spacing: 0) {
                offlineStatusHeader

                Picker("Kategori", selection: $selectedCategory) {
                    ForEach(SavedCategory.allCases) { category in
                        Text(category.rawValue).tag(category)
                    }
                }
                .pickerStyle(.segmented)
                .padding(.horizontal)
                .padding(.vertical, 10)

                Group {
                    switch selectedCategory {
                    case .arrivals:
                        arrivalsList
                    case .tickets:
                        ticketsList
                    case .routes:
                        routesList
                    case .notes:
                        notesList
                    }
                }
            }
            .background(AppTheme.groupedBackground)
            .navigationTitle("Kaydedilenler")
            .toolbar {
                ToolbarItem(placement: .topBarTrailing) {
                    Button {
                        appState.showSettingsSheet = true
                    } label: {
                        Image(systemName: "gearshape")
                    }
                }
            }
            .sheet(item: $selectedTicket) { ticket in
                TicketGuideDetailView(guide: ticket)
            }
        }
    }

    private var offlineStatusHeader: some View {
        HStack(spacing: 8) {
            Image(systemName: networkMonitor.isConnected ? "checkmark.icloud.fill" : "icloud.slash.fill")
                .foregroundStyle(networkMonitor.isConnected ? AppTheme.success : AppTheme.warning)
            Text(networkMonitor.statusText)
                .font(.caption.weight(.semibold))
            Spacer()
            Text("SwiftData Çevrimdışı")
                .font(.caption2)
                .foregroundStyle(.secondary)
        }
        .padding(.horizontal, 16)
        .padding(.vertical, 8)
        .background(Color(.systemBackground))
        .overlay(Divider(), alignment: .bottom)
    }

    private var arrivalsList: some View {
        Group {
            if arrivalGuides.isEmpty {
                EmptyStateBanner(
                    icon: "airplane.arrival",
                    title: "Henüz Kayıtlı Varış Rehberi Yok",
                    subtitle: "Varış ve Ulaşım sekmesinden oluşturduğunuz tüm havalimanı rehberleri otomatik olarak çevrimdışı saklanır."
                )
            } else {
                List {
                    ForEach(arrivalGuides) { guide in
                        NavigationLink {
                            OfflineArrivalDetailView(guide: guide)
                        } label: {
                            VStack(alignment: .leading, spacing: 6) {
                                HStack {
                                    BadgePill(guide.airportCode, icon: "airplane", color: AppTheme.primary)
                                    Text(guide.city)
                                        .font(.headline)
                                    Spacer()
                                    Text(guide.createdAt.formatted(date: .abbreviated, time: .omitted))
                                        .font(.caption2)
                                        .foregroundStyle(.secondary)
                                }
                                Text(guide.destinationAddress)
                                    .font(.subheadline)
                                    .foregroundStyle(.secondary)
                                    .lineLimit(1)
                                Text("\(guide.steps.count) adım • \(guide.transportOptions.count) ulaşım seçeneği")
                                    .font(.caption)
                                    .foregroundStyle(AppTheme.primary)
                            }
                            .padding(.vertical, 4)
                        }
                    }
                    .onDelete { offsets in
                        for index in offsets {
                            modelContext.delete(arrivalGuides[index])
                        }
                        try? modelContext.save()
                    }
                }
            }
        }
    }

    private var ticketsList: some View {
        Group {
            if ticketGuides.isEmpty {
                EmptyStateBanner(
                    icon: "ticket.fill",
                    title: "Kayıtlı Bilet Rehberi Yok",
                    subtitle: "Ulaşım araçları ve müzeler için oluşturulan bilet satın alma rehberleri burada çevrimdışı olarak listelenir."
                )
            } else {
                List {
                    ForEach(ticketGuides) { ticket in
                        Button {
                            selectedTicket = ticket
                        } label: {
                            VStack(alignment: .leading, spacing: 6) {
                                HStack {
                                    BadgePill(ticket.category, color: AppTheme.accent)
                                    BadgePill(ticket.city, color: AppTheme.primary)
                                    Spacer()
                                    if ticket.isBookmarked {
                                        Image(systemName: "bookmark.fill")
                                            .font(.caption)
                                            .foregroundStyle(AppTheme.accent)
                                    }
                                }
                                Text(ticket.title)
                                    .font(.headline)
                                    .foregroundStyle(.primary)
                                Text(ticket.priceSummary)
                                    .font(.caption)
                                    .foregroundStyle(.secondary)
                            }
                            .padding(.vertical, 4)
                        }
                    }
                    .onDelete { offsets in
                        for index in offsets {
                            modelContext.delete(ticketGuides[index])
                        }
                        try? modelContext.save()
                    }
                }
            }
        }
    }

    private var routesList: some View {
        Group {
            if routes.isEmpty {
                EmptyStateBanner(
                    icon: "map.fill",
                    title: "Kayıtlı Gezi Rotası Yok",
                    subtitle: "Rota ve Keşfet sekmesinden oluşturduğunuz günlük rotalar çevrimdışı erişim için burada saklanır."
                )
            } else {
                List {
                    ForEach(routes) { route in
                        NavigationLink {
                            OfflineRouteDetailView(route: route)
                        } label: {
                            VStack(alignment: .leading, spacing: 6) {
                                HStack {
                                    BadgePill("\(route.dayNumber). Gün", color: AppTheme.primary)
                                    Text(route.city)
                                        .font(.caption.weight(.semibold))
                                        .foregroundStyle(.secondary)
                                    Spacer()
                                    Text(String(format: "%.1f km", route.estimatedWalkingKm))
                                        .font(.caption2)
                                        .foregroundStyle(.secondary)
                                }
                                Text(route.title)
                                    .font(.headline)
                                Text("\(route.stops.count) durak • \(route.restaurants.count) yerel restoran")
                                    .font(.caption)
                                    .foregroundStyle(AppTheme.accent)
                            }
                            .padding(.vertical, 4)
                        }
                    }
                    .onDelete { offsets in
                        for index in offsets {
                            modelContext.delete(routes[index])
                        }
                        try? modelContext.save()
                    }
                }
            }
        }
    }

    private var notesList: some View {
        Group {
            if translations.isEmpty && bookmarkedAnswers.isEmpty {
                EmptyStateBanner(
                    icon: "bookmark.fill",
                    title: "Kayıtlı Çeviri veya Asistan Notu Yok",
                    subtitle: "Önemli çevirileri ve ülke araştırması yanıtlarını yer imine ekleyerek internet yokken okuyabilirsiniz."
                )
            } else {
                List {
                    if !translations.isEmpty {
                        Section("Kaydedilen Çeviriler") {
                            ForEach(translations) { item in
                                VStack(alignment: .leading, spacing: 6) {
                                    HStack {
                                        BadgePill(item.sourceMode, color: AppTheme.primary)
                                        BadgePill(item.sourceLanguageName, color: AppTheme.accent)
                                    }
                                    Text(item.originalText)
                                        .font(.caption)
                                        .foregroundStyle(.secondary)
                                    Text(item.translatedText)
                                        .font(.subheadline.weight(.semibold))
                                }
                                .padding(.vertical, 4)
                            }
                            .onDelete { offsets in
                                for index in offsets {
                                    modelContext.delete(translations[index])
                                }
                                try? modelContext.save()
                            }
                        }
                    }

                    if !bookmarkedAnswers.isEmpty {
                        Section("Kaydedilen Ülke Araştırma Notları") {
                            ForEach(bookmarkedAnswers) { answer in
                                VStack(alignment: .leading, spacing: 6) {
                                    BadgePill(answer.countryContext, icon: "flag.fill", color: AppTheme.success)
                                    Text(LocalizedStringKey(answer.content))
                                        .font(.subheadline)
                                }
                                .padding(.vertical, 4)
                            }
                            .onDelete { offsets in
                                for index in offsets {
                                    bookmarkedAnswers[index].isBookmarked = false
                                }
                                try? modelContext.save()
                            }
                        }
                    }
                }
            }
        }
    }
}

/// Çevrimdışı kaydedilen varış rehberinin salt-okunur detay görünümü.
private struct OfflineArrivalDetailView: View {
    let guide: ArrivalGuideRecord
    @State private var selectedTicket: TicketGuideRecord?

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 16) {
                SectionCard {
                    VStack(alignment: .leading, spacing: 6) {
                        Text("\(guide.airportName) (\(guide.airportCode))")
                            .font(.headline)
                        Text("Hedef: \(guide.destinationAddress)")
                            .font(.subheadline)
                            .foregroundStyle(.secondary)
                        Text(guide.summary)
                            .font(.caption)
                            .foregroundStyle(.secondary)
                    }
                }

                SectionCard {
                    VStack(alignment: .leading, spacing: 10) {
                        Text("Adım Adım Varış")
                            .font(.headline)
                        ForEach(guide.steps.sorted(by: { $0.stepNumber < $1.stepNumber })) { step in
                            VStack(alignment: .leading, spacing: 2) {
                                Text("\(step.stepNumber). \(step.title) (~\(step.estimatedMinutes) dk)")
                                    .font(.subheadline.weight(.semibold))
                                Text(step.detail)
                                    .font(.caption)
                                    .foregroundStyle(.secondary)
                            }
                            Divider()
                        }
                    }
                }

                let cheapestId = guide.cheapestOption?.id
                let fastestId = guide.fastestOption?.id

                ForEach(guide.transportOptions.sorted(by: { $0.estimatedCostTRY < $1.estimatedCostTRY })) { option in
                    TransportComparisonCard(
                        option: option,
                        isCheapest: option.id == cheapestId,
                        isFastest: option.id == fastestId
                    ) { ticket in
                        selectedTicket = ticket
                    }
                }
            }
            .padding()
        }
        .background(AppTheme.groupedBackground)
        .navigationTitle("\(guide.airportCode) → \(guide.city)")
        .navigationBarTitleDisplayMode(.inline)
        .sheet(item: $selectedTicket) { ticket in
            TicketGuideDetailView(guide: ticket)
        }
    }
}

/// Çevrimdışı kaydedilen gezi rotasının detay görünümü.
private struct OfflineRouteDetailView: View {
    let route: TravelRouteRecord
    @State private var selectedTicket: TicketGuideRecord?

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 16) {
                SectionCard {
                    VStack(alignment: .leading, spacing: 6) {
                        Text(route.title)
                            .font(.headline)
                        Text(route.overview)
                            .font(.subheadline)
                            .foregroundStyle(.secondary)
                    }
                }

                Text("Duraklar")
                    .font(.headline)
                ForEach(route.sortedStops) { stop in
                    SectionCard {
                        VStack(alignment: .leading, spacing: 8) {
                            Text("\(stop.orderIndex). \(stop.name) (\(stop.recommendedTimeSlot))")
                                .font(.subheadline.weight(.bold))
                            Text(stop.shortDescription)
                                .font(.caption)
                                .foregroundStyle(.secondary)
                            Text("Adres: \(stop.address)")
                                .font(.caption2)
                                .foregroundStyle(.secondary)
                            if let ticket = stop.ticketGuide {
                                TicketGuideCardView(guide: ticket) {
                                    selectedTicket = ticket
                                }
                            }
                        }
                    }
                }

                if !route.restaurants.isEmpty {
                    Text("Yerel Yemek Mekanları")
                        .font(.headline)
                    ForEach(route.restaurants) { restaurant in
                        RestaurantDetailCard(restaurant: restaurant) {
                            let coord = CLLocationCoordinate2D(latitude: restaurant.latitude, longitude: restaurant.longitude)
                            let mapItem = MKMapItem(placemark: MKPlacemark(coordinate: coord))
                            mapItem.name = restaurant.name
                            mapItem.openInMaps(launchOptions: [
                                MKLaunchOptionsDirectionsModeKey: MKLaunchOptionsDirectionsModeWalking
                            ])
                        }
                    }
                }
            }
            .padding()
        }
        .background(AppTheme.groupedBackground)
        .navigationTitle(route.city)
        .navigationBarTitleDisplayMode(.inline)
        .sheet(item: $selectedTicket) { ticket in
            TicketGuideDetailView(guide: ticket)
        }
    }
}
