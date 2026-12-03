import SwiftUI

/// Ulaşım aracı, müze veya aktivite için özet Bilet Satın Alma Rehberi kartı.
struct TicketGuideCardView: View {
    let guide: TicketGuideRecord
    let onTapDetail: () -> Void

    var body: some View {
        Button(action: onTapDetail) {
            VStack(alignment: .leading, spacing: 10) {
                HStack(alignment: .top) {
                    VStack(alignment: .leading, spacing: 4) {
                        HStack(spacing: 6) {
                            Image(systemName: "ticket.fill")
                                .foregroundStyle(AppTheme.accent)
                            Text("Bilet Satın Alma Rehberi")
                                .font(.caption.weight(.bold))
                                .foregroundStyle(AppTheme.accent)
                        }
                        Text(guide.title)
                            .font(.subheadline.weight(.semibold))
                            .foregroundStyle(.primary)
                            .multilineTextAlignment(.leading)
                    }
                    Spacer()
                    Image(systemName: "chevron.right")
                        .font(.caption.weight(.semibold))
                        .foregroundStyle(.secondary)
                }

                Text(guide.priceSummary)
                    .font(.caption.weight(.medium))
                    .foregroundStyle(.secondary)

                ScrollView(.horizontal, showsIndicators: false) {
                    HStack(spacing: 6) {
                        ForEach(guide.channels) { channel in
                            BadgePill(channel.type.rawValue, icon: channel.type.systemImage, color: AppTheme.primary)
                        }
                    }
                }

                if let firstPass = guide.touristPasses.first {
                    HStack(spacing: 6) {
                        Image(systemName: "sparkles")
                            .font(.caption)
                            .foregroundStyle(AppTheme.success)
                        Text("İndirimli Kart: \(firstPass.name) (\(firstPass.priceText))")
                            .font(.caption.weight(.medium))
                            .foregroundStyle(AppTheme.success)
                            .lineLimit(1)
                    }
                }
            }
            .padding(14)
            .frame(maxWidth: .infinity, alignment: .leading)
            .background(AppTheme.accent.opacity(0.07), in: RoundedRectangle(cornerRadius: 14, style: .continuous))
            .overlay(
                RoundedRectangle(cornerRadius: 14, style: .continuous)
                    .strokeBorder(AppTheme.accent.opacity(0.22), lineWidth: 1)
            )
        }
        .buttonStyle(.plain)
    }
}
