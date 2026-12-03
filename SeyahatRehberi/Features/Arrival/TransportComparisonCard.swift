import SwiftUI

/// Havalimanı ulaşım seçeneklerini süre, maliyet, aktarma ve bilet rehberiyle karşılaştıran kart.
struct TransportComparisonCard: View {
    let option: TransportOptionRecord
    let isCheapest: Bool
    let isFastest: Bool
    let onOpenTicketGuide: (TicketGuideRecord) -> Void

    var body: some View {
        SectionCard {
            VStack(alignment: .leading, spacing: 12) {
                HStack(alignment: .top, spacing: 12) {
                    Image(systemName: option.mode.systemImage)
                        .font(.title2)
                        .foregroundStyle(AppTheme.primary)
                        .frame(width: 44, height: 44)
                        .background(AppTheme.primary.opacity(0.12), in: RoundedRectangle(cornerRadius: 12))

                    VStack(alignment: .leading, spacing: 4) {
                        HStack(spacing: 6) {
                            Text(option.mode.rawValue)
                                .font(.caption.weight(.bold))
                                .foregroundStyle(AppTheme.primary)
                            if isCheapest {
                                BadgePill("En Ucuz", icon: "tag.fill", color: AppTheme.success)
                            }
                            if isFastest {
                                BadgePill("En Hızlı", icon: "bolt.fill", color: AppTheme.accent)
                            }
                        }

                        Text(option.routeLineName)
                            .font(.headline)
                        Text(option.providerName)
                            .font(.caption)
                            .foregroundStyle(.secondary)
                    }

                    Spacer()
                }

                if !option.transitLegs.isEmpty {
                    VStack(alignment: .leading, spacing: 8) {
                        Text("Bineceğiniz Taşıt & Hat Numaraları")
                            .font(.caption.weight(.bold))
                            .foregroundStyle(.primary)

                        ForEach(Array(option.transitLegs.enumerated()), id: \.element.id) { index, leg in
                            HStack(alignment: .top, spacing: 8) {
                                Text("\(index + 1). \(leg.lineCode)")
                                    .font(.caption2.weight(.bold))
                                    .foregroundStyle(.white)
                                    .padding(.horizontal, 8)
                                    .padding(.vertical, 4)
                                    .background(legColor(for: leg.vehicleType), in: RoundedRectangle(cornerRadius: 7))

                                VStack(alignment: .leading, spacing: 2) {
                                    Text("\(leg.fromStop) → \(leg.toStop)")
                                        .font(.caption.weight(.semibold))
                                    Text("Yön Tabelası: \(leg.direction) • ~\(leg.durationMin) dk")
                                        .font(.caption2)
                                        .foregroundStyle(AppTheme.primary)
                                }
                            }
                        }
                    }
                    .padding(10)
                    .frame(maxWidth: .infinity, alignment: .leading)
                    .background(Color(.tertiarySystemGroupedBackground), in: RoundedRectangle(cornerRadius: 12))
                }

                // Karşılaştırma Metrikleri
                HStack(spacing: 12) {
                    metricBox(
                        icon: "clock.fill",
                        title: "Tahmini Süre",
                        value: "\(option.estimatedMinutes) dk"
                    )
                    metricBox(
                        icon: "banknote.fill",
                        title: "Tahmini Ücret",
                        value: formattedPrice
                    )
                    metricBox(
                        icon: "arrow.triangle.branch",
                        title: "Aktarma",
                        value: option.transfersCount == 0 ? "Direkt" : "\(option.transfersCount) aktarma"
                    )
                }

                VStack(alignment: .leading, spacing: 6) {
                    Label("Biniş Noktası: \(option.boardingPoint)", systemImage: "mappin.and.ellipse")
                        .font(.caption)
                        .foregroundStyle(.primary)
                    Label("Çalışma Saatleri: \(option.operatingHours)", systemImage: "calendar.badge.clock")
                        .font(.caption)
                        .foregroundStyle(.secondary)
                    Label("Bagaj Uygunluğu: \(option.luggageFriendliness)", systemImage: "suitcase.rolling.fill")
                        .font(.caption)
                        .foregroundStyle(.secondary)
                }

                if !option.notes.isEmpty {
                    Text(option.notes)
                        .font(.subheadline)
                        .foregroundStyle(.secondary)
                }

                if let ticketGuide = option.ticketGuide {
                    TicketGuideCardView(guide: ticketGuide) {
                        onOpenTicketGuide(ticketGuide)
                    }
                }
            }
        }
    }

    private var formattedPrice: String {
        let localStr = option.estimatedCostLocal.truncatingRemainder(dividingBy: 1) == 0
            ? String(format: "%.0f %@", option.estimatedCostLocal, option.currencyCode)
            : String(format: "%.1f %@", option.estimatedCostLocal, option.currencyCode)
        return "\(localStr)\n(~\(Int(option.estimatedCostTRY)) ₺)"
    }

    private func metricBox(icon: String, title: String, value: String) -> some View {
        VStack(alignment: .leading, spacing: 4) {
            HStack(spacing: 4) {
                Image(systemName: icon)
                    .font(.caption2)
                    .foregroundStyle(AppTheme.primary)
                Text(title)
                    .font(.caption2)
                    .foregroundStyle(.secondary)
            }
            Text(value)
                .font(.caption.weight(.bold))
                .fixedSize(horizontal: false, vertical: true)
        }
        .padding(10)
        .frame(maxWidth: .infinity, alignment: .leading)
        .background(Color(.tertiarySystemGroupedBackground), in: RoundedRectangle(cornerRadius: 10))
    }

    private func legColor(for vehicleType: String) -> Color {
        switch vehicleType.lowercased() {
        case "bus": return AppTheme.accent
        case "train": return AppTheme.success
        case "tram": return .purple
        case "taxi": return AppTheme.warning
        default: return AppTheme.primary
        }
    }
}
