import SwiftData
import SwiftUI

/// Biletin gişe, otomat, resmi mobil uygulama veya web sitesinden nasıl alınacağını ve
/// indirimli turist / günlük ulaşım kartlarını ayrıntılı sunan ekran.
struct TicketGuideDetailView: View {
    @Environment(\.dismiss) private var dismiss
    @Environment(\.modelContext) private var modelContext

    @Bindable var guide: TicketGuideRecord
    @State private var savedFeedback = false

    var body: some View {
        NavigationStack {
            ScrollView {
                VStack(alignment: .leading, spacing: 16) {
                    headerCard
                    channelsSection
                    if !guide.touristPasses.isEmpty {
                        touristPassesSection
                    }
                    validationSection
                    if !guide.insiderTips.isEmpty {
                        tipsSection
                    }
                }
                .padding()
            }
            .background(AppTheme.groupedBackground)
            .navigationTitle("Bilet Rehberi")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .topBarLeading) {
                    Button("Kapat") { dismiss() }
                }
                ToolbarItem(placement: .topBarTrailing) {
                    Button {
                        toggleBookmark()
                    } label: {
                        Label(
                            guide.isBookmarked ? "Kaydedildi" : "Çevrimdışı Kaydet",
                            systemImage: guide.isBookmarked ? "bookmark.fill" : "bookmark"
                        )
                    }
                }
            }
        }
    }

    private var headerCard: some View {
        SectionCard {
            VStack(alignment: .leading, spacing: 10) {
                HStack {
                    BadgePill(guide.category, icon: "ticket.fill", color: AppTheme.accent)
                    BadgePill(guide.city, icon: "mappin.and.ellipse", color: AppTheme.primary)
                    Spacer()
                    if savedFeedback || guide.isBookmarked {
                        BadgePill("Çevrimdışı Hazır", icon: "checkmark.circle.fill", color: AppTheme.success)
                    }
                }

                Text(guide.title)
                    .font(.title3.weight(.bold))

                HStack(spacing: 8) {
                    Image(systemName: "banknote.fill")
                        .foregroundStyle(AppTheme.success)
                    Text(guide.priceSummary)
                        .font(.subheadline.weight(.semibold))
                }
            }
        }
    }

    private var channelsSection: some View {
        VStack(alignment: .leading, spacing: 10) {
            Text("Nereden ve Nasıl Alınır?")
                .font(.headline)
                .padding(.horizontal, 4)

            ForEach(guide.channels) { channel in
                SectionCard {
                    VStack(alignment: .leading, spacing: 8) {
                        HStack(spacing: 10) {
                            Image(systemName: channel.type.systemImage)
                                .font(.title3)
                                .foregroundStyle(AppTheme.primary)
                                .frame(width: 34, height: 34)
                                .background(AppTheme.primary.opacity(0.12), in: RoundedRectangle(cornerRadius: 10))

                            VStack(alignment: .leading, spacing: 2) {
                                Text(channel.type.rawValue)
                                    .font(.caption.weight(.bold))
                                    .foregroundStyle(AppTheme.primary)
                                Text(channel.name)
                                    .font(.subheadline.weight(.semibold))
                            }
                        }

                        Text(channel.instructions)
                            .font(.subheadline)
                            .foregroundStyle(.secondary)
                            .fixedSize(horizontal: false, vertical: true)

                        if let urlString = channel.urlString, let url = URL(string: urlString) {
                            Link(destination: url) {
                                HStack(spacing: 6) {
                                    Image(systemName: "arrow.up.right.square")
                                    Text("Resmi Sayfayı Aç")
                                        .font(.caption.weight(.semibold))
                                }
                                .padding(.horizontal, 12)
                                .padding(.vertical, 7)
                                .background(AppTheme.primary.opacity(0.12), in: Capsule())
                            }
                            .padding(.top, 2)
                        }
                    }
                }
            }
        }
    }

    private var touristPassesSection: some View {
        VStack(alignment: .leading, spacing: 10) {
            Text("İndirimli Turist ve Günlük Ulaşım Kartları")
                .font(.headline)
                .padding(.horizontal, 4)

            ForEach(guide.touristPasses) { pass in
                SectionCard {
                    VStack(alignment: .leading, spacing: 8) {
                        HStack {
                            Text(pass.name)
                                .font(.subheadline.weight(.bold))
                            Spacer()
                            BadgePill(pass.priceText, color: AppTheme.success)
                        }

                        Label("Geçerlilik: \(pass.durationText)", systemImage: "clock")
                            .font(.caption.weight(.medium))
                            .foregroundStyle(.secondary)

                        Text(pass.savingsNote)
                            .font(.subheadline)
                            .foregroundStyle(.primary)

                        Label("Satın Alma Noktası: \(pass.whereToBuy)", systemImage: "bag.fill")
                            .font(.caption)
                            .foregroundStyle(AppTheme.primary)
                    }
                }
            }
        }
    }

    private var validationSection: some View {
        SectionCard {
            VStack(alignment: .leading, spacing: 8) {
                Label("Bilet Onaylama ve Geçiş Kuralı", systemImage: "exclamationmark.triangle.fill")
                    .font(.subheadline.weight(.bold))
                    .foregroundStyle(AppTheme.warning)
                Text(guide.validationRules)
                    .font(.subheadline)
                    .foregroundStyle(.secondary)
            }
        }
    }

    private var tipsSection: some View {
        SectionCard {
            VStack(alignment: .leading, spacing: 8) {
                Label("Pratik İpuçları", systemImage: "lightbulb.fill")
                    .font(.subheadline.weight(.bold))
                    .foregroundStyle(AppTheme.primary)

                ForEach(guide.insiderTips, id: \.self) { tip in
                    HStack(alignment: .top, spacing: 8) {
                        Text("•")
                            .fontWeight(.bold)
                            .foregroundStyle(AppTheme.primary)
                        Text(tip)
                            .font(.subheadline)
                            .foregroundStyle(.secondary)
                    }
                }
            }
        }
    }

    private func toggleBookmark() {
        guide.isBookmarked.toggle()
        if guide.modelContext == nil {
            modelContext.insert(guide)
        }
        try? modelContext.save()
        savedFeedback = guide.isBookmarked
    }
}
