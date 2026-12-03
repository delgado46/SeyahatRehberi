import SwiftData
import SwiftUI

/// Sekme 2: Canlı Dinleme, Ekran Görüntüsü (OCR) ve Canlı Kamera çevirisini tek sekmede birleştiren merkez.
struct TranslationHubView: View {
    @Environment(AppState.self) private var appState
    @State private var viewModel = TranslationViewModel()

    var body: some View {
        @Bindable var bindableState = appState

        NavigationStack {
            VStack(spacing: 0) {
                Picker("Çeviri Modu", selection: $bindableState.selectedTranslationMode) {
                    ForEach(TranslationModeTab.allCases) { mode in
                        Text(mode.rawValue)
                            .tag(mode)
                    }
                }
                .pickerStyle(.segmented)
                .padding(.horizontal)
                .padding(.vertical, 10)
                .background(Color(.systemBackground))

                if let toast = viewModel.savedToastMessage {
                    HStack(spacing: 6) {
                        Image(systemName: "checkmark.circle.fill")
                        Text(toast)
                            .font(.caption.weight(.semibold))
                    }
                    .padding(.horizontal, 14)
                    .padding(.vertical, 8)
                    .foregroundStyle(.white)
                    .background(AppTheme.success, in: Capsule())
                    .padding(.bottom, 6)
                    .transition(.move(edge: .top).combined(with: .opacity))
                }

                Group {
                    switch appState.selectedTranslationMode {
                    case .liveAudio:
                        LiveAudioTranslationView(viewModel: viewModel)
                    case .screenshot:
                        ScreenshotTranslationView(viewModel: viewModel)
                    case .liveCamera:
                        LiveCameraTranslationView(viewModel: viewModel)
                    }
                }
                .frame(maxWidth: .infinity, maxHeight: .infinity)
            }
            .background(AppTheme.groupedBackground)
            .navigationTitle("Türkçeye Çeviri")
            .navigationBarTitleDisplayMode(.inline)
            .onChange(of: appState.pendingSharedImage) { _, newImage in
                if let image = newImage {
                    appState.selectedTranslationMode = .screenshot
                    appState.pendingSharedImage = nil
                    Task {
                        await viewModel.processScreenshot(image)
                    }
                }
            }
            .onAppear {
                if let image = appState.pendingSharedImage {
                    appState.selectedTranslationMode = .screenshot
                    appState.pendingSharedImage = nil
                    Task {
                        await viewModel.processScreenshot(image)
                    }
                }
            }
            .onChange(of: appState.selectedTranslationMode) { oldMode, newMode in
                if oldMode == .liveAudio && newMode != .liveAudio {
                    viewModel.speechEngine.stopListening()
                }
                if oldMode == .liveCamera && newMode != .liveCamera {
                    viewModel.cameraManager.stopCamera()
                }
            }
        }
    }
}
