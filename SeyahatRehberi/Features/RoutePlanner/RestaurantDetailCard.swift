import SwiftUI

/// Rota duraklarına yakın yerel yemek mekanı kartı: çalışma saatleri, fiyat aralığı, öne çıkan yemekler ve yol tarifi.
struct RestaurantDetailCard: View {
    let restaurant: RestaurantRecord
    let onOpenMaps: () -> Void

    var body: some View {
        SectionCard {
            VStack(alignment: .leading, spacing: 10) {
                HStack(alignment: .top) {
                    VStack(alignment: .leading, spacing: 4) {
                        HStack(spacing: 6) {
                            BadgePill(restaurant.budgetTier.shortSymbol, color: AppTheme.success)
                            BadgePill("Yakın: \(restaurant.nearStopName)", icon: "mappin", color: AppTheme.primary)
                        }
                        Text(restaurant.name)
                            .font(.headline)
                        Text(restaurant.cuisineType)
                            .font(.caption)
                            .foregroundStyle(.secondary)
                    }
                    Spacer()
                    Button(action: onOpenMaps) {
                        Image(systemName: "arrow.triangle.turn.up.right.diamond.fill")
                            .font(.title3)
                            .foregroundStyle(AppTheme.primary)
                    }
                    .accessibilityLabel("Yol Tarifi Al")
                }

                // Çalışma Saatleri & Fiyat Aralığı
                HStack(spacing: 14) {
                    Label(restaurant.openingHours, systemImage: "clock")
                        .font(.caption)
                        .foregroundStyle(.secondary)
                    Spacer()
                    Label(restaurant.priceRangeText, systemImage: "banknote")
                        .font(.caption.weight(.semibold))
                        .foregroundStyle(AppTheme.success)
                }

                // Öne Çıkan Yemekler
                if !restaurant.signatureDishes.isEmpty {
                    VStack(alignment: .leading, spacing: 6) {
                        Text("Öne Çıkan Yemekler")
                            .font(.caption.weight(.bold))
                            .foregroundStyle(.secondary)

                        ScrollView(.horizontal, showsIndicators: false) {
                            HStack(spacing: 6) {
                                ForEach(restaurant.signatureDishes, id: \.self) { dish in
                                    Text(dish)
                                        .font(.caption2.weight(.medium))
                                        .padding(.horizontal, 10)
                                        .padding(.vertical, 5)
                                        .background(AppTheme.accent.opacity(0.12), in: Capsule())
                                        .foregroundStyle(AppTheme.accent)
                                }
                            }
                        }
                    }
                }

                // Damak Tadı Etiketleri
                if !restaurant.tasteTags.isEmpty {
                    ScrollView(.horizontal, showsIndicators: false) {
                        HStack(spacing: 6) {
                            ForEach(restaurant.tasteTags) { tag in
                                Text(tag.rawValue)
                                    .font(.caption2)
                                    .padding(.horizontal, 8)
                                    .padding(.vertical, 4)
                                    .background(Color(.tertiarySystemGroupedBackground), in: Capsule())
                            }
                        }
                    }
                }

                if !restaurant.reservationTip.isEmpty {
                    Label(restaurant.reservationTip, systemImage: "info.circle")
                        .font(.caption2)
                        .foregroundStyle(.secondary)
                }
            }
        }
    }
}
