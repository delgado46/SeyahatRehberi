import SwiftData
import SwiftUI

/// Sekme 4: Web araması yapabilen Türkçe Ülke Araştırma ve Soru-Cevap Asistanı.
struct CountryAssistantView: View {
    @Environment(\.modelContext) private var modelContext
    @Environment(AppState.self) private var appState
    @Environment(LocationManager.self) private var locationManager
    @Query(sort: \AssistantMessageRecord.createdAt, order: .forward) private var messages: [AssistantMessageRecord]

    @State private var viewModel = AssistantViewModel()

    var body: some View {
        NavigationStack {
            VStack(spacing: 0) {
                countryContextBar

                ScrollViewReader { proxy in
                    ScrollView {
                        LazyVStack(spacing: 14) {
                            quickTopicsStrip

                            if messages.isEmpty {
                                EmptyStateBanner(
                                    icon: "globe.europe.africa.fill",
                                    title: "\(viewModel.countryContext) Hakkında Her Şeyi Sorun",
                                    subtitle: "Priz tipi, bahşiş kültürü, yerel kurallar, vize, SIM kart, güvenlik ve güncel etkinlikleri web kaynaklarıyla tarayıp kısa Türkçe yanıtlar verelim."
                                )
                            } else {
                                ForEach(messages) { message in
                                    messageBubble(message)
                                        .id(message.id)
                                }
                            }

                            if viewModel.isSearchingAndAnswering {
                                HStack(spacing: 10) {
                                    ProgressView()
                                    Text("Güncel web kaynakları taranıyor...")
                                        .font(.caption.weight(.medium))
                                        .foregroundStyle(.secondary)
                                    Spacer()
                                }
                                .padding(14)
                                .background(AppTheme.surface, in: RoundedRectangle(cornerRadius: 14))
                                .id("loading_indicator")
                            }

                            if let error = viewModel.errorMessage {
                                Text(error)
                                    .font(.caption)
                                    .foregroundStyle(.red)
                                    .frame(maxWidth: .infinity, alignment: .leading)
                            }
                        }
                        .padding()
                    }
                    .onChange(of: messages.count) { _, _ in
                        if let lastID = messages.last?.id {
                            withAnimation {
                                proxy.scrollTo(lastID, anchor: .bottom)
                            }
                        }
                    }
                }

                inputComposerBar
            }
            .background(AppTheme.groupedBackground)
            .navigationTitle("Ülke Asistanı")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .topBarTrailing) {
                    if !messages.isEmpty {
                        Button("Temizle") {
                            viewModel.clearConversation(messages: messages, modelContext: modelContext)
                        }
                        .font(.caption.weight(.semibold))
                    }
                }
            }
            .onAppear {
                if let currentCountry = locationManager.currentCountry, !currentCountry.isEmpty {
                    viewModel.countryContext = currentCountry
                } else if !appState.activeCountryContext.isEmpty {
                    viewModel.countryContext = appState.activeCountryContext
                }
            }
        }
    }

    private var countryContextBar: some View {
        HStack(spacing: 10) {
            Image(systemName: "flag.fill")
                .foregroundStyle(AppTheme.primary)
            Text("Ülke / Şehir:")
                .font(.caption.weight(.semibold))
                .foregroundStyle(.secondary)
            TextField("Örn: İtalya, Japonya, Almanya", text: $viewModel.countryContext)
                .font(.subheadline.weight(.semibold))
                .textFieldStyle(.plain)
            Button {
                locationManager.requestPermissionAndUpdate()
                if let country = locationManager.currentCountry {
                    viewModel.countryContext = country
                }
            } label: {
                Image(systemName: "location.circle.fill")
                    .foregroundStyle(AppTheme.primary)
            }
            .accessibilityLabel("Bulunduğum ülkeyi algıla")
        }
        .padding(.horizontal, 16)
        .padding(.vertical, 10)
        .background(Color(.systemBackground))
        .overlay(Divider(), alignment: .bottom)
    }

    private var quickTopicsStrip: some View {
        ScrollView(.horizontal, showsIndicators: false) {
            HStack(spacing: 8) {
                ForEach(viewModel.quickTopics) { topic in
                    Button {
                        let prompt = topic.promptTemplate(viewModel.countryContext)
                        Task {
                            await viewModel.sendMessage(
                                customPrompt: prompt,
                                existingMessages: messages,
                                modelContext: modelContext
                            )
                        }
                    } label: {
                        HStack(spacing: 6) {
                            Image(systemName: topic.icon)
                                .font(.caption)
                            Text(topic.title)
                                .font(.caption.weight(.semibold))
                        }
                        .padding(.horizontal, 12)
                        .padding(.vertical, 8)
                        .foregroundStyle(AppTheme.primary)
                        .background(AppTheme.primary.opacity(0.11), in: Capsule())
                    }
                    .disabled(viewModel.isSearchingAndAnswering)
                }
            }
        }
    }

    private func messageBubble(_ message: AssistantMessageRecord) -> some View {
        HStack {
            if message.isUser { Spacer(minLength: 42) }

            VStack(alignment: .leading, spacing: 10) {
                if !message.isUser {
                    HStack {
                        BadgePill(message.countryContext, icon: "sparkles", color: AppTheme.primary)
                        Spacer()
                        Button {
                            viewModel.toggleBookmark(message, modelContext: modelContext)
                        } label: {
                            Image(systemName: message.isBookmarked ? "bookmark.fill" : "bookmark")
                                .font(.caption)
                                .foregroundStyle(message.isBookmarked ? AppTheme.accent : .secondary)
                        }
                    }
                }

                Text(LocalizedStringKey(message.content))
                    .font(.subheadline)
                    .foregroundStyle(message.isUser ? .white : .primary)
                    .textSelection(.enabled)

                if !message.citations.isEmpty {
                    VStack(alignment: .leading, spacing: 6) {
                        Text("Doğrulanan Kaynaklar")
                            .font(.caption2.weight(.bold))
                            .foregroundStyle(.secondary)

                        ForEach(message.citations) { citation in
                            if let url = URL(string: citation.urlString) {
                                Link(destination: url) {
                                    HStack(spacing: 6) {
                                        Image(systemName: "link.circle.fill")
                                            .font(.caption)
                                        Text(citation.title)
                                            .font(.caption2.weight(.medium))
                                            .lineLimit(1)
                                        Spacer()
                                        Image(systemName: "arrow.up.right")
                                            .font(.caption2)
                                    }
                                    .padding(.horizontal, 10)
                                    .padding(.vertical, 6)
                                    .background(Color(.tertiarySystemGroupedBackground), in: RoundedRectangle(cornerRadius: 8))
                                }
                            }
                        }
                    }
                    .padding(.top, 4)
                }
            }
            .padding(14)
            .background(
                message.isUser ? AppTheme.primary : AppTheme.surface,
                in: RoundedRectangle(cornerRadius: 16, style: .continuous)
            )

            if !message.isUser { Spacer(minLength: 20) }
        }
    }

    private var inputComposerBar: some View {
        HStack(spacing: 10) {
            TextField("Türkçe sorunuzu yazın...", text: $viewModel.inputText, axis: .vertical)
                .lineLimit(1...4)
                .padding(.horizontal, 14)
                .padding(.vertical, 10)
                .background(Color(.secondarySystemBackground), in: RoundedRectangle(cornerRadius: 20))

            Button {
                Task {
                    await viewModel.sendMessage(
                        existingMessages: messages,
                        modelContext: modelContext
                    )
                }
            } label: {
                Image(systemName: "arrow.up.circle.fill")
                    .font(.system(size: 34))
                    .foregroundStyle(
                        viewModel.inputText.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty || viewModel.isSearchingAndAnswering
                        ? Color.secondary.opacity(0.4)
                        : AppTheme.primary
                    )
            }
            .disabled(viewModel.inputText.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty || viewModel.isSearchingAndAnswering)
        }
        .padding(.horizontal, 14)
        .padding(.vertical, 10)
        .background(Color(.systemBackground))
        .overlay(Divider(), alignment: .top)
    }
}
