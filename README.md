# SeyahatRehberi (iOS 17+ / SwiftUI)

Yurt dışı seyahatlerinde kullanıcıya uçtan uca rehberlik eden, tamamen **Türkçe** arayüze ve **Türkçeye yönelik** çeviri akışlarına sahip iOS 17+ mobil uygulaması.

## Özellikler

1. **Varış ve Ulaşım (`ArrivalGuideView`)**: Havalimanından konaklama adresine uçaktan iniş anından kapıya kadar adım adım rehber; Metro, Tren, Otobüs, Havalimanı Servisi, Taksi ve Araç Çağırma seçeneklerinin süre ve fiyat (yerel + ₺) karşılaştırması.
2. **Bilet Satın Alma Rehberi (`TicketGuideDetailView`)**: Her ulaşım aracı ve müze için gişe, bilet otomatı, resmi mobil uygulama, web sitesi ve temassız kart yönergeleri ile indirimli turist / günlük ulaşım kartı önerileri.
3. **Çeviri Modülü (`TranslationHubView`)**:
   - **Canlı Dinleme**: `AVAudioEngine`, `SFSpeechRecognizer`, `NLLanguageRecognizer` ve `AVSpeechSynthesizer` ile otomatik dil algılayarak gerçek zamanlı Türkçe çeviri ve sesli okuma.
   - **Ekran Görüntüsü OCR**: `PhotosPicker` ve **iOS Share Extension (`SeyahatRehberiShareExtension`)** aracılığıyla gelen görsellerde `Vision` (`VNRecognizeTextRequest`) OCR + görsel üzerinde Türkçe yerleşim.
   - **Canlı Kamera Çevirisi**: `AVCaptureSession` + `Vision` ile kadrajdaki tabela, menü ve belgelerin tam üzerine gerçek zamanlı Türkçe çeviri yerleştirme (dondurma ve fener destekli).
4. **Rota ve Keşfet (`RoutePlannerView`)**: Konum (`CoreLocation`) veya şehir bazlı günlük gezi rotaları, `MapKit` harita çizimi ve `MKDirections` adım adım yürüyüş yol tarifi, bütçe ve damak tadı filtreli yerel yemek mekanları.
5. **Ülke Asistanı (`CountryAssistantView`)**: Web araması destekli (`Tavily` + `LLM`) Türkçe soru-cevap sohbeti ve doğrulanmış kaynak bağlantıları.
6. **Kaydedilenler (`SavedItemsView`)**: İnternet bağlantısı zayıf veya yokken çevrimdışı erişim için `SwiftData` tabanlı yerel saklama ve `NWPathMonitor` ağ izleyici.

## Xcode Kurulumu

1. API anahtarları için yapılandırma dosyasını oluşturun:
   ```bash
   cp Config/Secrets.xcconfig.example Config/Secrets.xcconfig
   ```
   `Config/Secrets.xcconfig` içindeki `LLM_API_KEY`, `WEB_SEARCH_API_KEY` (ve isteğe bağlı `GOOGLE_PLACES_API_KEY`) alanlarını doldurun. *(Not: Anahtar girmeden de uygulamayı yerleşik Türkçe önizleme verileriyle test edebilir veya uygulama içindeki Ayarlar ekranından iOS Keychain'e girebilirsiniz.)*

2. XcodeGen ile `.xcodeproj` projesini üretin:
   ```bash
   brew install xcodegen
   xcodegen generate
   open SeyahatRehberi.xcodeproj
   ```

3. Xcode'da **Signing & Capabilities** bölümünden kendi Apple Developer Team'inizi hem `SeyahatRehberi` hem `SeyahatRehberiShareExtension` hedefleri için seçin ve App Group (`group.com.seyahatrehberi.shared`) yeteneğinin iki hedefte de eşleştiğini doğrulayın.
