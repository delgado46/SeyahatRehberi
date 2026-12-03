import PhotosUI
import SwiftData
import SwiftUI

/// Galeriden seçilen veya iOS Share Extension ile gönderilen ekran görüntülerindeki metinleri Vision OCR ile Türkçeye çevirir.
struct ScreenshotTranslationView: View {
    @Environment(\.modelContext) private var modelContext
    @Bindable var viewModel: TranslationViewModel

    var body: some View {
        ScrollView {
            VStack(spacing: 16) {
                // Üst Seçim & Share Extension Bilgi Kartı
                SectionCard {
                    VStack(alignment: .leading, spacing: 12) {
                        HStack {
                            Label("Ekran Görüntüsü & Fotoğraf OCR", systemImage: "doc.text.viewfinder")
                                .font(.headline)
                            Spacer()
                            if !viewModel.ocrDetectedLanguage.isEmpty {
                                BadgePill(viewModel.ocrDetectedLanguage, color: AppTheme.primary)
                            }
                        }

                        Text("Galeriden bir ekran görüntüsü seçin ya da herhangi bir uygulamada 'Paylaş → Seyahat Rehberi ile Çevir' seçeneğini kullanın.")
                            .font(.caption)
                            .foregroundStyle(.secondary)

                        PhotosPicker(
                            selection: $viewModel.selectedPhotoItem,
                            matching: .images,
                            photoLibrary: .shared()
                        ) {
                            HStack {
                                Image(systemName: "photo.badge.plus")
                                Text(viewModel.selectedImage == nil ? "Galeriden Görsel Seç" : "Farklı Görsel Seç")
                                    .fontWeight(.semibold)
                            }
                            .frame(maxWidth: .infinity)
                            .padding(.vertical, 12)
                        }
                        .buttonStyle(.borderedProminent)
                        .onChange(of: viewModel.selectedPhotoItem) { _, _ in
                            Task {
                                await viewModel.handlePickedPhotoItem()
                            }
                        }
                    }
                }

                if viewModel.isProcessingOCR {
                    SectionCard {
                        HStack(spacing: 12) {
                            ProgressView()
                            Text("Metinler Vision OCR ile okunup Türkçeye çevriliyor...")
                                .font(.subheadline)
                        }
                        .frame(maxWidth: .infinity, alignment: .leading)
                    }
                }

                if let error = viewModel.ocrErrorMessage {
                    Text(error)
                        .font(.caption)
                        .foregroundStyle(.red)
                        .frame(maxWidth: .infinity, alignment: .leading)
                }

                if let image = viewModel.selectedImage {
                    Picker("Görünüm", selection: $viewModel.showOverlayOnScreenshot) {
                        Text("Görsel Üzerinde").tag(true)
                        Text("Metin Karşılaştırma").tag(false)
                    }
                    .pickerStyle(.segmented)

                    if viewModel.showOverlayOnScreenshot {
                        annotatedImagePreview(image: image)
                    } else {
                        textComparisonList
                    }

                    if !viewModel.combinedTranslatedText.isEmpty {
                        HStack(spacing: 12) {
                            Button {
                                UIPasteboard.general.string = viewModel.combinedTranslatedText
                            } label: {
                                Label("Türkçeyi Kopyala", systemImage: "doc.on.doc")
                                    .frame(maxWidth: .infinity)
                            }
                            .buttonStyle(.bordered)

                            Button {
                                viewModel.speechEngine.speakTurkish(viewModel.combinedTranslatedText)
                            } label: {
                                Label("Sesli Oku", systemImage: "speaker.wave.2.fill")
                                    .frame(maxWidth: .infinity)
                            }
                            .buttonStyle(.bordered)

                            Button {
                                viewModel.saveTranslation(
                                    mode: "Ekran Görüntüsü",
                                    sourceLanguage: viewModel.ocrDetectedLanguage,
                                    original: viewModel.combinedOriginalText,
                                    translated: viewModel.combinedTranslatedText,
                                    modelContext: modelContext
                                )
                            } label: {
                                Label("Kaydet", systemImage: "bookmark.fill")
                            }
                            .buttonStyle(.borderedProminent)
                        }
                    }
                } else {
                    EmptyStateBanner(
                        icon: "photo.on.rectangle.angled",
                        title: "Menü, Mesaj veya Tabela Ekran Görüntüsü Çevirin",
                        subtitle: "WhatsApp, Safari veya Haritalar ekran görüntüsünü doğrudan iOS Paylaş menüsünden bu uygulamaya gönderebilirsiniz."
                    )
                }
            }
            .padding()
        }
    }

    private func annotatedImagePreview(image: UIImage) -> some View {
        let aspectRatio = image.size.width / max(image.size.height, 1)

        return ZStack {
            Image(uiImage: image)
                .resizable()
                .scaledToFit()
                .overlay {
                    GeometryReader { geo in
                        ForEach(viewModel.ocrBlocks) { block in
                            let rect = CGRect(
                                x: block.normalizedRect.origin.x * geo.size.width,
                                y: block.normalizedRect.origin.y * geo.size.height,
                                width: max(block.normalizedRect.width * geo.size.width, 44),
                                height: max(block.normalizedRect.height * geo.size.height, 20)
                            )
                            Text(block.translatedText)
                                .font(.system(size: min(max(rect.height * 0.62, 9), 15), weight: .semibold))
                                .foregroundStyle(.white)
                                .lineLimit(2)
                                .minimumScaleFactor(0.6)
                                .padding(.horizontal, 4)
                                .padding(.vertical, 2)
                                .frame(width: rect.width, height: rect.height, alignment: .leading)
                                .background(Color.black.opacity(0.78), in: RoundedRectangle(cornerRadius: 4))
                                .position(x: rect.midX, y: rect.midY)
                        }
                    }
                }
        }
        .aspectRatio(aspectRatio, contentMode: .fit)
        .clipShape(RoundedRectangle(cornerRadius: 16, style: .continuous))
        .shadow(color: .black.opacity(0.08), radius: 8, y: 4)
    }

    private var textComparisonList: some View {
        VStack(spacing: 10) {
            ForEach(viewModel.ocrBlocks) { block in
                SectionCard {
                    VStack(alignment: .leading, spacing: 6) {
                        Text(block.originalText)
                            .font(.caption)
                            .foregroundStyle(.secondary)
                        Text(block.translatedText)
                            .font(.subheadline.weight(.semibold))
                    }
                }
            }
        }
    }
}
