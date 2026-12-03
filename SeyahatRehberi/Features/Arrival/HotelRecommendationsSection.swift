import SwiftUI

/// Giriş/çıkış tarihlerini doğrulayıp puan, misafir yorumu, fiyat ve müsaitliğe göre otel öneren SwiftUI bölümü.
struct HotelRecommendationsSection: View {
    @Bindable var viewModel: ArrivalViewModel

    var body: some View {
        SectionCard {
            VStack(alignment: .leading, spacing: 12) {
                HStack {
                    Label("Otel Önerileri & Müsaitlik", systemImage: "bed.double.fill")
                        .font(.headline)
                        .foregroundStyle(AppTheme.accent)
                    Spacer()
                    BadgePill("\(viewModel.stayNights) Gece", color: AppTheme.primary)
                }

                Text("Puanı ve misafir yorumları en yüksek otelleri tarihlerinize göre fiyat ve müsaitlik durumuyla listeleyin.")
                    .font(.caption)
                    .foregroundStyle(.secondary)

                HStack(spacing: 10) {
                    DatePicker("Giriş", selection: $viewModel.checkInDate, in: Date()..., displayedComponents: .date)
                        .font(.caption.weight(.semibold))
                        .onChange(of: viewModel.checkInDate) { _, newValue in
                            if viewModel.checkOutDate <= newValue {
                                viewModel.checkOutDate = Calendar.current.date(byAdding: .day, value: 3, to: newValue) ?? newValue.addingTimeInterval(259200)
                            }
                        }

                    DatePicker("Çıkış", selection: $viewModel.checkOutDate, in: (Calendar.current.date(byAdding: .day, value: 1, to: viewModel.checkInDate) ?? viewModel.checkInDate)..., displayedComponents: .date)
                        .font(.caption.weight(.semibold))
                }

                if let dateError = viewModel.hotelDateValidationError {
                    Text(dateError)
                        .font(.caption)
                        .foregroundStyle(.red)
                }

                HStack {
                    Toggle("Sadece Müsaitler", isOn: $viewModel.onlyShowAvailableHotels)
                        .font(.caption.weight(.semibold))
                        .toggleStyle(.switch)

                    Spacer()

                    Picker("Sıralama", selection: $viewModel.hotelSortMode) {
                        Text("Puan & Yorum").tag(ArrivalViewModel.HotelSortMode.rating)
                        Text("En Ucuz").tag(ArrivalViewModel.HotelSortMode.cheapest)
                    }
                    .pickerStyle(.menu)
                }

                Button {
                    Task {
                        await viewModel.searchRecommendedHotels()
                    }
                } label: {
                    HStack {
                        if viewModel.isLoadingHotels {
                            ProgressView().tint(.white)
                        } else {
                            Image(systemName: "calendar.badge.checkmark")
                        }
                        Text(viewModel.isLoadingHotels ? "Oteller ve Tarihler Kontrol Ediliyor..." : "Tarihleri Kontrol Et ve Otel Öner")
                            .fontWeight(.semibold)
                    }
                    .frame(maxWidth: .infinity)
                    .padding(.vertical, 11)
                }
                .buttonStyle(.borderedProminent)
                .tint(AppTheme.accent)
                .disabled(viewModel.isLoadingHotels || viewModel.hotelDateValidationError != nil)

                if !viewModel.displayedHotels.isEmpty {
                    ForEach(viewModel.displayedHotels) { hotel in
                        hotelCard(hotel)
                    }
                }
            }
        }
    }

    private func hotelCard(_ hotel: HotelRecommendationDTO) -> some View {
        let nights = max(1, viewModel.stayNights)
        let totalLocal = Int(hotel.nightlyPriceLocal) * nights
        let totalTRY = Int(hotel.nightlyPriceTRY) * nights
        let availColor: Color = hotel.availabilityStatus == .available
            ? AppTheme.success
            : (hotel.availabilityStatus == .limited ? AppTheme.warning : .red)

        return VStack(alignment: .leading, spacing: 10) {
            HStack(alignment: .top) {
                VStack(alignment: .leading, spacing: 4) {
                    HStack(spacing: 6) {
                        BadgePill(hotel.availabilityLabel, color: availColor)
                        if let propType = hotel.propertyType, !propType.isEmpty {
                            BadgePill(propType, color: AppTheme.accent)
                        }
                        BadgePill(hotel.budgetTier.shortSymbol, color: AppTheme.primary)
                        if hotel.freeCancellation {
                            BadgePill("Ücretsiz İptal", color: AppTheme.success)
                        }
                    }
                    Text("\(hotel.name) \(String(repeating: "★", count: min(5, hotel.stars)))")
                        .font(.subheadline.weight(.bold))
                    Text("\(hotel.neighborhood) • \(hotel.reviewCount) yorum")
                        .font(.caption2)
                        .foregroundStyle(.secondary)
                }
                Spacer()
                VStack(spacing: 2) {
                    Text(String(format: "%.1f", hotel.rating))
                        .font(.headline.weight(.bold))
                        .foregroundStyle(.white)
                    Text(hotel.rating >= 9.0 ? "Olağanüstü" : "Çok İyi")
                        .font(.system(size: 9, weight: .semibold))
                        .foregroundStyle(.white.opacity(0.9))
                }
                .padding(.horizontal, 10)
                .padding(.vertical, 6)
                .background(AppTheme.primary, in: RoundedRectangle(cornerRadius: 10))
            }

            HStack {
                VStack(alignment: .leading, spacing: 2) {
                    Text("Gecelik")
                        .font(.caption2)
                        .foregroundStyle(.secondary)
                    Text("\(Int(hotel.nightlyPriceLocal)) \(hotel.currencyCode) (~\(Int(hotel.nightlyPriceTRY)) ₺)")
                        .font(.caption.weight(.bold))
                }
                Spacer()
                VStack(alignment: .trailing, spacing: 2) {
                    Text("\(nights) Gece Toplam")
                        .font(.caption2)
                        .foregroundStyle(.secondary)
                    Text("\(totalLocal) \(hotel.currencyCode) (~\(totalTRY) ₺)")
                        .font(.caption.weight(.bold))
                        .foregroundStyle(AppTheme.primary)
                }
            }
            .padding(10)
            .background(Color(.tertiarySystemGroupedBackground), in: RoundedRectangle(cornerRadius: 10))

            if let checkIn = hotel.checkInTime, let checkOut = hotel.checkOutTime {
                Label("Giriş: \(checkIn) • Çıkış: \(checkOut)", systemImage: "clock")
                    .font(.caption2.weight(.medium))
                    .foregroundStyle(.secondary)
            }

            if let breakfast = hotel.breakfastInfo, !breakfast.isEmpty {
                Label(breakfast, systemImage: "cup.and.saucer.fill")
                    .font(.caption2)
                    .foregroundStyle(.secondary)
            }

            Text(hotel.reviewSummary)
                .font(.caption)
                .foregroundStyle(.secondary)

            ForEach(hotel.pros, id: \.self) { pro in
                Text("+ \(pro)")
                    .font(.caption2.weight(.medium))
                    .foregroundStyle(AppTheme.success)
            }

            if let rooms = hotel.rooms, !rooms.isEmpty {
                VStack(alignment: .leading, spacing: 6) {
                    Text("Oda Seçenekleri ve Özellikleri")
                        .font(.caption.weight(.bold))
                        .foregroundStyle(.primary)

                    ForEach(rooms) { room in
                        VStack(alignment: .leading, spacing: 3) {
                            HStack {
                                Text(room.name)
                                    .font(.caption.weight(.semibold))
                                Spacer()
                                Text("\(Int(room.nightlyPriceLocal)) \(hotel.currencyCode)/gece")
                                    .font(.caption2.weight(.bold))
                                    .foregroundStyle(AppTheme.primary)
                            }
                            Text("\(room.sizeSqm) m² • \(room.bedType) • Maks. \(room.maxGuests) kişi\(room.breakfastIncluded ? " • Kahvaltı Dahil" : "")")
                                .font(.caption2)
                                .foregroundStyle(.secondary)
                            if !room.amenities.isEmpty {
                                Text(room.amenities.joined(separator: " · "))
                                    .font(.caption2)
                                    .foregroundStyle(AppTheme.accent)
                            }
                        }
                        .padding(8)
                        .frame(maxWidth: .infinity, alignment: .leading)
                        .background(Color(.tertiarySystemGroupedBackground), in: RoundedRectangle(cornerRadius: 8))
                    }
                }
            }

            Button {
                viewModel.selectHotelAsDestination(hotel)
            } label: {
                Text("Bu Tesisi Seç (Varış Adresi Yap)")
                    .font(.caption.weight(.semibold))
                    .frame(maxWidth: .infinity)
            }
            .buttonStyle(.borderedProminent)

            ScrollView(.horizontal, showsIndicators: false) {
                HStack(spacing: 6) {
                    platformLinkChip(title: "Booking", hotel: hotel, key: "booking")
                    platformLinkChip(title: "Airbnb", hotel: hotel, key: "airbnb")
                    platformLinkChip(title: "Google", hotel: hotel, key: "google")
                    platformLinkChip(title: "Agoda", hotel: hotel, key: "agoda")
                    platformLinkChip(title: "Hotels.com", hotel: hotel, key: "hotelscom")
                    platformLinkChip(title: "Tripadvisor", hotel: hotel, key: "tripadvisor")
                }
            }
        }
        .padding(12)
        .background(Color(.secondarySystemGroupedBackground), in: RoundedRectangle(cornerRadius: 14))
        .overlay(
            RoundedRectangle(cornerRadius: 14)
                .strokeBorder(Color.primary.opacity(0.08), lineWidth: 1)
        )
    }

    @ViewBuilder
    private func platformLinkChip(title: String, hotel: HotelRecommendationDTO, key: String) -> some View {
        if let url = viewModel.platformURL(for: hotel, platform: key) {
            Link(destination: url) {
                Label(title, systemImage: "arrow.up.right")
                    .font(.caption2.weight(.semibold))
            }
            .buttonStyle(.bordered)
            .controlSize(.small)
        }
    }
}
