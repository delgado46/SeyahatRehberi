import CoreLocation
import Foundation
import NaturalLanguage

/// Uygulamanın tüm yapay zeka, web araması ve harita servislerini tek çatı altında koordine eder.
/// API anahtarı yapılandırılmadığında kullanıcı deneyimini kesintiye uğratmamak için zengin Türkçe demo verisi sunar.
actor TravelGuideOrchestrator {
    static let shared = TravelGuideOrchestrator()

    private let llm: LLMService
    private let webSearch: WebSearchService
    private let places: PlacesService
    private let config: AppConfiguration

    private var translationCache: [String: String] = [:]

    init(
        llm: LLMService = .shared,
        webSearch: WebSearchService = .shared,
        places: PlacesService = .shared,
        config: AppConfiguration = .shared
    ) {
        self.llm = llm
        self.webSearch = webSearch
        self.places = places
        self.config = config
    }

    // MARK: - 1. Çeviri Servisleri (Her zaman Türkçeye)

    func translateToTurkish(text: String, hintLanguageCode: String? = nil) async throws -> TranslationResultDTO {
        let trimmed = text.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !trimmed.isEmpty else {
            return TranslationResultDTO(detectedLanguageName: "Belirsiz", detectedLanguageCode: "und", translatedText: "")
        }

        if let cached = translationCache[trimmed] {
            let detected = detectLanguageLocal(trimmed)
            return TranslationResultDTO(
                detectedLanguageName: detected.name,
                detectedLanguageCode: detected.code,
                translatedText: cached
            )
        }

        guard config.hasLLMKey else {
            let detected = detectLanguageLocal(trimmed)
            let fallback = offlineFallbackTranslation(for: trimmed, detectedLang: detected.name)
            return TranslationResultDTO(
                detectedLanguageName: detected.name,
                detectedLanguageCode: detected.code,
                translatedText: fallback
            )
        }

        let systemPrompt = """
        Sen profesyonel bir seyahat çevirmenisin. Verilen herhangi bir yabancı dildeki metni doğal, akıcı ve doğru Türkçeye çevir.
        Şu JSON şemasına tam uyan yanıt döndür:
        {
          "detectedLanguageName": "Algılanan dilin Türkçe adı (ör. İngilizce, İtalyanca, Japonca)",
          "detectedLanguageCode": "ISO 639-1 kodu (ör. en, it, ja)",
          "translatedText": "Türkçe çeviri"
        }
        """

        let userPrompt = hintLanguageCode.map { "Olası dil ipucu: \($0)\nMetin: \(trimmed)" } ?? "Metin: \(trimmed)"
        let result = try await llm.completeJSON(
            systemPrompt: systemPrompt,
            userPrompt: userPrompt,
            as: TranslationResultDTO.self,
            temperature: 0.1
        )
        translationCache[trimmed] = result.translatedText
        return result
    }

    func translateBatchToTurkish(_ lines: [String]) async throws -> BatchTranslationResponseDTO {
        let cleaned = lines.map { $0.trimmingCharacters(in: .whitespacesAndNewlines) }
        guard !cleaned.isEmpty else {
            return BatchTranslationResponseDTO(detectedLanguageName: "Belirsiz", translations: [])
        }

        // Tüm satırlar önbellekteyse ağ çağrısı yapma
        if cleaned.allSatisfy({ translationCache[$0] != nil }) {
            let detected = detectLanguageLocal(cleaned.joined(separator: " "))
            return BatchTranslationResponseDTO(
                detectedLanguageName: detected.name,
                translations: cleaned.map { translationCache[$0] ?? $0 }
            )
        }

        guard config.hasLLMKey else {
            let detected = detectLanguageLocal(cleaned.joined(separator: " "))
            let translated = cleaned.map { offlineFallbackTranslation(for: $0, detectedLang: detected.name) }
            return BatchTranslationResponseDTO(detectedLanguageName: detected.name, translations: translated)
        }

        let indexedInput = cleaned.enumerated().map { "\($0.offset + 1). \($0.element)" }.joined(separator: "\n")
        let systemPrompt = """
        Sen tabela, menü ve ekran görüntüsü çevirisi yapan bir uzmansın.
        Sana numaralanmış metin satırları verilecek. Her satırı aynı sırada kısa, net ve doğal Türkçeye çevir.
        Çıktıdaki "translations" dizisinin uzunluğu girişteki satır sayısıyla birebir aynı olmalıdır.
        Şu JSON şemasını döndür:
        {
          "detectedLanguageName": "Algılanan dilin Türkçe adı",
          "translations": ["1. satır çevirisi", "2. satır çevirisi"]
        }
        """

        let response = try await llm.completeJSON(
            systemPrompt: systemPrompt,
            userPrompt: indexedInput,
            as: BatchTranslationResponseDTO.self,
            temperature: 0.1
        )

        for (original, translated) in zip(cleaned, response.translations) {
            translationCache[original] = translated
        }

        return response
    }

    // MARK: - 2. Havalimanından Konaklamaya Varış Rehberi

    func generateArrivalGuide(
        airportQuery: String,
        destinationAddress: String,
        arrivalTime: Date,
        passengerCount: Int
    ) async throws -> ArrivalPlanDTO {
        guard config.hasLLMKey else {
            return demoArrivalPlan(airport: airportQuery, destination: destinationAddress)
        }

        var webContext = ""
        if config.hasWebSearchKey {
            let query = "\(airportQuery) to \(destinationAddress) airport transport train metro bus taxi ticket prices"
            if let outcome = try? await webSearch.search(query: query, maxResults: 4) {
                webContext = outcome.citations.map { "- \($0.title): \($0.snippet)" }.joined(separator: "\n")
            }
        }

        let formatter = DateFormatter()
        formatter.locale = Locale(identifier: "tr_TR")
        formatter.dateFormat = "HH:mm"
        let timeText = formatter.string(from: arrivalTime)

        let systemPrompt = """
        Sen yurt dışı seyahat uzmanısın. Kullanıcının uçaktan indiği andan konaklama adresinin kapısına kadar adım adım Türkçe varış rehberi oluştur.
        Metro, Tren, Otobüs, Havalimanı Servisi, Taksi ve Araç Çağırma (Uber/Bolt vb.) seçeneklerinden bu havalimanında mevcut olanların tamamını (en az 4-6 seçenek) karşılaştırmalı listele.
        Her ulaşım aracı için biletin nereden ve nasıl alınacağını (fiziksel gişe, otomat, resmi mobil uygulama, web sitesi, temassız kart) detaylı anlat.
        Ayrıca varsa günlük ulaşım veya indirimli turist kartlarını ekle.

        JSON şeması (enum rawValue değerlerine birebir uy):
        - mode: "Metro" | "Tren" | "Otobüs" | "Havalimanı Servisi" | "Taksi" | "Araç Çağırma"
        - channels[].type: "Fiziksel Gişe" | "Bilet Otomatı" | "Resmi Mobil Uygulama" | "Resmi Web Sitesi" | "Temassız Kart / Apple Pay"
        {
          "airportName": "string",
          "airportCode": "IATA 3 harf",
          "city": "string",
          "country": "string",
          "destinationAddress": "string",
          "currencyCode": "EUR/USD/GBP/JPY vb.",
          "summary": "kısa özet",
          "arrivalSteps": [
            {"stepNumber": 1, "title": "string", "detail": "string", "estimatedMinutes": 15, "tip": "string"}
          ],
          "transportOptions": [
            {
              "mode": "Tren",
              "providerName": "string",
              "routeLineName": "string",
              "estimatedMinutes": 35,
              "estimatedCostLocal": 14.0,
              "currencyCode": "EUR",
              "estimatedCostTRY": 520.0,
              "transfersCount": 0,
              "operatingHours": "05:30 - 23:30",
              "luggageFriendliness": "Yüksek (geniş bagaj alanı)",
              "notes": "string",
              "boardingPoint": "Terminal 3 alt kat peron",
              "transitLegs": [
                {"vehicleType": "bus", "lineCode": "Otobüs 40", "fromStop": "Biniş Durağı (Peron)", "toStop": "İniş Durağı", "direction": "Ön Tabela / Yön Adı", "durationMin": 15}
              ],
              "ticketGuide": {
                "title": "string",
                "category": "Havalimanı Ulaşımı",
                "city": "string",
                "priceSummary": "14 EUR (~520 TL)",
                "channels": [
                  {"type": "Bilet Otomatı", "name": "string", "instructions": "string", "urlString": null}
                ],
                "touristPasses": [
                  {"name": "string", "durationText": "72 Saat", "priceText": "38 EUR", "savingsNote": "string", "whereToBuy": "string"}
                ],
                "validationRules": "Biniş öncesi bileti okutmayı unutmayın.",
                "insiderTips": ["string"]
              }
            }
          ],
          "touristPasses": [
            {"name": "string", "durationText": "string", "priceText": "string", "savingsNote": "string", "whereToBuy": "string"}
          ]
        }
        """

        let userPrompt = """
        Havalimanı: \(airportQuery)
        Konaklama Adresi: \(destinationAddress)
        Tahmini İniş Saati: \(timeText)
        Yolcu Sayısı: \(passengerCount)
        \(webContext.isEmpty ? "" : "\nGüncel Web Kaynakları:\n\(webContext)")
        """

        return try await llm.completeJSON(
            systemPrompt: systemPrompt,
            userPrompt: userPrompt,
            as: ArrivalPlanDTO.self,
            temperature: 0.2
        )
    }

    // MARK: - 3. Rota, Gezi ve Yeme İçme Planlayıcı

    func generateTravelRoute(
        city: String,
        dayNumber: Int,
        interests: [String],
        budget: BudgetTier,
        tastePreferences: [TastePreference]
    ) async throws -> TravelRouteDTO {
        guard config.hasLLMKey else {
            return demoTravelRoute(city: city, dayNumber: dayNumber)
        }

        let googlePlacesHint = await places.searchGooglePlacesIfConfigured(query: "\(city) top sights local restaurants")

        let systemPrompt = """
        Sen profesyonel bir şehir rehberisin. Verilen şehir için coğrafi olarak mantıklı sırayla gezilecek 5-6 duraklı bir günlük rota ve bu duraklara yakın 4-6 yerel yemek mekanı oluştur.
        Her mekan için çalışma saatlerini, fiyat aralığını, öne çıkan yemekleri ve bütçe/damak tadı etiketlerini ekle.
        Bilet gerektiren müze/aktivite durakları için mutlaka ayrıntılı `ticketGuide` (gişe, otomat, resmi uygulama, web sitesi ve turist kartları) ekle.
        Tüm içerik Türkçe olsun.

        Enum değerleri:
        - budgetTier: "Ekonomik (₺)" | "Orta (₺₺)" | "Üst Segment (₺₺₺)"
        - tasteTags: "Yerel Klasik" | "Sokak Lezzeti" | "Helal Dostu" | "Vejetaryen" | "Deniz Ürünleri" | "Kahve & Tatlı"
        - channels[].type: "Fiziksel Gişe" | "Bilet Otomatı" | "Resmi Mobil Uygulama" | "Resmi Web Sitesi" | "Temassız Kart / Apple Pay"

        JSON şeması:
        {
          "city": "string",
          "country": "string",
          "title": "string",
          "dayNumber": 1,
          "overview": "string",
          "estimatedWalkingKm": 6.4,
          "stops": [
            {
              "orderIndex": 1,
              "name": "Türkçe isim",
              "localName": "Yerel isim",
              "category": "Tarihi Yapı / Müze / Meydan",
              "shortDescription": "string",
              "visitDurationMinutes": 90,
              "recommendedTimeSlot": "09:00 - 10:30",
              "latitude": 41.8902,
              "longitude": 12.4922,
              "address": "string",
              "transitTipFromPrevious": "Başlangıç noktası veya yürüme/metro tarifi",
              "requiresTicket": true,
              "ticketGuide": {
                "title": "string",
                "category": "Müze / Aktivite",
                "city": "string",
                "priceSummary": "string",
                "channels": [{"type": "Resmi Web Sitesi", "name": "string", "instructions": "string", "urlString": "https://..."}],
                "touristPasses": [{"name": "string", "durationText": "string", "priceText": "string", "savingsNote": "string", "whereToBuy": "string"}],
                "validationRules": "string",
                "insiderTips": ["string"]
              }
            }
          ],
          "restaurants": [
            {
              "name": "string",
              "nearStopName": "Durak adı",
              "cuisineType": "string",
              "budgetTier": "Orta (₺₺)",
              "tasteTags": ["Yerel Klasik"],
              "openingHours": "12:00 - 22:30",
              "priceRangeText": "15-25 EUR / kişi",
              "signatureDishes": ["Yemek 1", "Yemek 2"],
              "address": "string",
              "latitude": 41.891,
              "longitude": 12.490,
              "reservationTip": "string"
            }
          ]
        }
        """

        let userPrompt = """
        Şehir: \(city)
        Gün: \(dayNumber). Gün
        İlgi Alanları: \(interests.isEmpty ? "Tarih, kültür, yerel yaşam" : interests.joined(separator: ", "))
        Bütçe Tercihi: \(budget.rawValue)
        Damak Tadı Filtreleri: \(tastePreferences.isEmpty ? "Tümü" : tastePreferences.map(\.rawValue).joined(separator: ", "))
        \(googlePlacesHint.isEmpty ? "" : "\nMekan İpuçları:\n" + googlePlacesHint.joined(separator: "\n"))
        """

        var route = try await llm.completeJSON(
            systemPrompt: systemPrompt,
            userPrompt: userPrompt,
            as: TravelRouteDTO.self,
            temperature: 0.25
        )

        // Apple MapKit ile koordinatları doğrulayıp iyileştir
        let enrichedStops = await enrichStopCoordinates(route.stops, city: route.city)
        route = TravelRouteDTO(
            city: route.city,
            country: route.country,
            title: route.title,
            dayNumber: route.dayNumber,
            overview: route.overview,
            estimatedWalkingKm: route.estimatedWalkingKm,
            stops: enrichedStops,
            restaurants: route.restaurants
        )
        return route
    }

    private func enrichStopCoordinates(_ stops: [RouteStopDTO], city: String) async -> [RouteStopDTO] {
        var result: [RouteStopDTO] = []
        for stop in stops {
            if let coord = await places.resolveCoordinate(for: "\(stop.localName), \(city)") {
                result.append(
                    RouteStopDTO(
                        orderIndex: stop.orderIndex,
                        name: stop.name,
                        localName: stop.localName,
                        category: stop.category,
                        shortDescription: stop.shortDescription,
                        visitDurationMinutes: stop.visitDurationMinutes,
                        recommendedTimeSlot: stop.recommendedTimeSlot,
                        latitude: coord.latitude,
                        longitude: coord.longitude,
                        address: stop.address,
                        transitTipFromPrevious: stop.transitTipFromPrevious,
                        requiresTicket: stop.requiresTicket,
                        ticketGuide: stop.ticketGuide
                    )
                )
            } else {
                result.append(stop)
            }
        }
        return result
    }

    // MARK: - 4. Ülke Araştırma & Soru-Cevap Asistanı

    func askCountryAssistant(
        question: String,
        countryContext: String,
        conversationHistory: [LLMService.ChatMessage]
    ) async throws -> (answer: String, citations: [SourceCitation]) {
        guard config.hasLLMKey else {
            return demoAssistantAnswer(question: question, country: countryContext)
        }

        var citations: [SourceCitation] = []
        var webContextBlock = ""

        if config.hasWebSearchKey {
            let searchQuery = "\(countryContext) \(question) travel guide current rules"
            if let outcome = try? await webSearch.search(query: searchQuery, maxResults: 5) {
                citations = outcome.citations
                webContextBlock = outcome.citations.enumerated().map { index, cite in
                    "[\(index + 1)] \(cite.title) (\(cite.urlString)): \(cite.snippet)"
                }.joined(separator: "\n")
            }
        }

        let systemPrompt = """
        Sen yurt dışı seyahat araştırma asistanısın. Kullanıcının bulunduğu veya gideceği ülke (\(countryContext)) hakkında sorduğu soruları kısa, doğrulanmış, pratik ve tamamen Türkçe yanıtla.
        Priz tipi, bahşiş kültürü, yerel kurallar, güvenlik, vize, yerel SIM/eSIM, güncel etkinlikler, ödeme alışkanlıkları gibi konularda somut ve hemen uygulanabilir maddeler ver.
        Eğer web kaynakları sağlandıysa yanıtını güncel kaynaklara dayandır; emin olmadığın değişken fiyat/vize kuralları için resmi kontrol uyarısı ekle.
        """

        var messages = conversationHistory.suffix(6).map { $0 }
        let augmentedQuestion: String
        if webContextBlock.isEmpty {
            augmentedQuestion = "Ülke/Şehir: \(countryContext)\nSoru: \(question)"
        } else {
            augmentedQuestion = """
            Ülke/Şehir: \(countryContext)
            Soru: \(question)

            Güncel Web Arama Sonuçları:
            \(webContextBlock)
            """
        }
        messages.append(LLMService.ChatMessage(role: "user", content: augmentedQuestion))

        let answer = try await llm.completeText(
            systemPrompt: systemPrompt,
            messages: messages,
            temperature: 0.25
        )
        return (answer, citations)
    }

    // MARK: - Yerel Dil Algılama & Demo Fallback Verileri

    nonisolated func detectLanguageLocal(_ text: String) -> (code: String, name: String) {
        let recognizer = NLLanguageRecognizer()
        recognizer.processString(text)
        guard let dominant = recognizer.dominantLanguage else {
            return ("und", "Bilinmeyen Dil")
        }
        let code = dominant.rawValue
        let turkishLocale = Locale(identifier: "tr_TR")
        let displayName = turkishLocale.localizedString(forLanguageCode: code)?.capitalized ?? code.uppercased()
        return (code, displayName)
    }

    private func offlineFallbackTranslation(for text: String, detectedLang: String) -> String {
        let lower = text.lowercased()
        let phrasebook: [String: String] = [
            "exit": "Çıkış",
            "entrance": "Giriş",
            "ticket": "Bilet",
            "tickets": "Biletler",
            "platform": "Peron",
            "airport": "Havalimanı",
            "train": "Tren",
            "metro": "Metro",
            "bus": "Otobüs",
            "open": "Açık",
            "closed": "Kapalı",
            "push": "İtiniz",
            "pull": "Çekiniz",
            "menu": "Menü",
            "water": "Su",
            "coffee": "Kahve",
            "bill please": "Hesap lütfen",
            "where is the station": "İstasyon nerede?",
            "ausgang": "Çıkış",
            "eingang": "Giriş",
            "uscita": "Çıkış",
            "sortie": "Çıkış",
            "salida": "Çıkış"
        ]

        if let exact = phrasebook[lower] {
            return exact
        }
        return "[Önizleme Çevirisi • \(detectedLang)] \(text) — Gerçek zamanlı yapay zeka çevirisi için Ayarlar'dan LLM API anahtarı ekleyin."
    }

    private func demoArrivalPlan(airport: String, destination: String) -> ArrivalPlanDTO {
        let lower = airport.lowercased(with: Locale(identifier: "tr_TR"))
        let isRoma = airport.isEmpty || lower.contains("roma") || lower.contains("fco") || lower.contains("fiumicino") || lower.contains("italya")

        if !isRoma {
            let cleanedAirport = airport
                .components(separatedBy: "|").first?
                .components(separatedBy: "→").last?
                .trimmingCharacters(in: .whitespacesAndNewlines) ?? airport
            let parts = cleanedAirport.components(separatedBy: ",").map { $0.trimmingCharacters(in: .whitespacesAndNewlines) }
            let primaryLabel = parts.first ?? cleanedAirport
            let parsedCountry = parts.count > 1 ? parts.last ?? "" : ""
            let parsedCity = primaryLabel.components(separatedBy: "(").first?
                .replacingOccurrences(of: "Uluslararası", with: "")
                .replacingOccurrences(of: "Havalimanı", with: "")
                .trimmingCharacters(in: .whitespacesAndNewlines) ?? primaryLabel
            let city = parsedCity.isEmpty ? primaryLabel : parsedCity
            let targetDest = destination.isEmpty ? "\(city) Merkez" : destination

            let currency: String
            let rate: Double
            if lower.contains("londra") || lower.contains("lhr") || lower.contains("birleşik krallık") || lower.contains("ingiltere") {
                currency = "GBP"; rate = 46
            } else if lower.contains("tokyo") || lower.contains("hnd") || lower.contains("nrt") || lower.contains("japonya") {
                currency = "JPY"; rate = 0.23
            } else if lower.contains("dubai") || lower.contains("dxb") || lower.contains("bae") {
                currency = "AED"; rate = 9.6
            } else if lower.contains("new york") || lower.contains("jfk") || lower.contains("abd") {
                currency = "USD"; rate = 35.5
            } else if lower.contains("zürih") || lower.contains("zrh") || lower.contains("isviçre") {
                currency = "CHF"; rate = 41
            } else if lower.contains("prag") || lower.contains("prg") || lower.contains("çekya") {
                currency = "CZK"; rate = 1.5
            } else {
                currency = "EUR"; rate = 38
            }

            let trainLocal = max(1.0, (280.0 / rate).rounded())
            let busLocal = max(1.0, (140.0 / rate).rounded())
            let taxiLocal = max(1.0, (1650.0 / rate).rounded())

            let railTicket = TicketGuideDTO(
                title: "\(city) Havalimanı Raylı / Ekspres Bileti",
                category: "Havalimanı Ulaşımı",
                city: city,
                priceSummary: "~\(Int(trainLocal)) \(currency) (~\(Int(trainLocal * rate)) ₺)",
                channels: [
                    TicketPurchaseChannel(type: .ticketMachine, name: "\(city) Havalimanı Bilet Otomatları", instructions: "İngilizce menüden '\(city) Center / Airport Ticket' seçip temassız kartla satın alın.", urlString: nil),
                    TicketPurchaseChannel(type: .contactlessCard, name: "Temassız Kart / Apple Pay", instructions: "Turnikelerde veya bilet otomatlarında Apple Pay ile hızlı ödeme yapabilirsiniz.", urlString: nil)
                ],
                touristPasses: [],
                validationRules: "Kağıt bilet alırsanız biniş öncesi perondaki cihazda mutlaka onaylatın.",
                insiderTips: ["\(city) şehir merkezine trafikten etkilenmeden en hızlı ulaşım yöntemidir."]
            )
            let busTicket = TicketGuideDTO(
                title: "\(city) Havalimanı Otobüsü",
                category: "Havalimanı Ulaşımı",
                city: city,
                priceSummary: "~\(Int(busLocal)) \(currency) (~\(Int(busLocal * rate)) ₺)",
                channels: [
                    TicketPurchaseChannel(type: .contactlessCard, name: "Otobüs İçi / Durak Otomatı", instructions: "Geliş çıkışındaki otobüs peronlarından kartla bilet alabilirsiniz.", urlString: nil)
                ],
                touristPasses: [],
                validationRules: "Binişte kartınızı veya QR biletinizi okutun.",
                insiderTips: ["En ekonomik doğrudan ulaşım seçeneğidir."]
            )
            let taxiTicket = TicketGuideDTO(
                title: "\(city) Resmi Havalimanı Taksisi / Uber",
                category: "Havalimanı Ulaşımı",
                city: city,
                priceSummary: "~\(Int(taxiLocal)) \(currency) (~\(Int(taxiLocal * rate)) ₺)",
                channels: [
                    TicketPurchaseChannel(type: .physicalDesk, name: "Resmi TAXI Durağı", instructions: "Yalnızca terminal dışındaki resmi TAXI sırasından binin.", urlString: nil),
                    TicketPurchaseChannel(type: .mobileApp, name: "Uber / Bolt / Yerel Uygulama", instructions: "Sabit fiyatı uygulama içinde önceden görerek araç çağırın.", urlString: nil)
                ],
                touristPasses: [],
                validationRules: "Terminal içindeki yetkisiz teklifleri reddedin.",
                insiderTips: ["3-4 kişi veya valizli yolculukta doğrudan kapıya konforludur."]
            )

            return ArrivalPlanDTO(
                airportName: primaryLabel,
                airportCode: "INT",
                city: city,
                country: parsedCountry.isEmpty ? city : parsedCountry,
                destinationAddress: targetDest,
                currencyCode: currency,
                summary: "\(primaryLabel) inişinde pasaport ve bagaj sonrası ortalama 30-45 dakikada \(city) merkezine ulaşabilirsiniz. Trafiksiz ulaşım için havalimanı treni/metrosu, en ekonomik seçenek için belediye havalimanı otobüsü önerilir.",
                arrivalSteps: [
                    ArrivalStep(stepNumber: 1, title: "Pasaport Kontrolü", detail: "'Arrivals / Passport Control' tabelalarını izleyin. \(city) konaklama rezervasyonunuz ve dönüş biletiniz telefonunuzda hazır olsun.", estimatedMinutes: 25, tip: "Belgelerin çevrimdışı kopyasını saklayın."),
                    ArrivalStep(stepNumber: 2, title: "Bagaj Teslimi ve Gümrük", detail: "Uçuş numaranıza göre bant ekranını kontrol edip yeşil hattan (Nothing to Declare) çıkın.", estimatedMinutes: 15, tip: "Havalimanı döviz büroları yerine banka ATM'si veya kart kullanın (\(currency))."),
                    ArrivalStep(stepNumber: 3, title: "\(city) Ulaşım Peronuna Geçiş", detail: "Terminal çıkışından 'Trains / Metro', 'Bus' veya resmi 'TAXI' tabelalarını takip ederek \(targetDest) yönüne hareket edin.", estimatedMinutes: 10, tip: "Konaklama adresinin yerel yazılışını şoföre göstermeye hazır tutun.")
                ],
                transportOptions: [
                    TransportOptionDTO(
                        mode: .train,
                        providerName: "\(city) Havalimanı Raylı Hattı",
                        routeLineName: "\(city) Airport Express Tren / Metro",
                        estimatedMinutes: 30,
                        estimatedCostLocal: trainLocal,
                        currencyCode: currency,
                        estimatedCostTRY: (trainLocal * rate).rounded(),
                        transfersCount: 0,
                        operatingHours: "05:00 - 00:00",
                        luggageFriendliness: "Çok Yüksek",
                        notes: "Trafikten etkilenmeden \(city) ana merkez istasyonuna ulaşır.",
                        boardingPoint: "\(primaryLabel) Tren / Metro İstasyonu",
                        transitLegs: [
                            TransitLeg(vehicleType: "train", lineCode: "\(city) Airport Rail", fromStop: primaryLabel, toStop: "\(city) Merkez İstasyon", direction: "\(city) City Center", durationMin: 26)
                        ],
                        ticketGuide: railTicket
                    ),
                    TransportOptionDTO(
                        mode: .bus,
                        providerName: "\(city) Belediye Havalimanı Otobüsü",
                        routeLineName: "\(city) Airport Express Bus",
                        estimatedMinutes: 45,
                        estimatedCostLocal: busLocal,
                        currencyCode: currency,
                        estimatedCostTRY: (busLocal * rate).rounded(),
                        transfersCount: 0,
                        operatingHours: "05:00 - 00:30",
                        luggageFriendliness: "Yüksek",
                        notes: "\(city) şehir merkezine en ekonomik toplu taşıma hattıdır.",
                        boardingPoint: "\(primaryLabel) Geliş Otobüs Peronları",
                        transitLegs: [
                            TransitLeg(vehicleType: "bus", lineCode: "\(city) Airport Bus", fromStop: "\(primaryLabel) Otobüs Durağı", toStop: "\(city) Merkez", direction: "\(city) Center", durationMin: 45)
                        ],
                        ticketGuide: busTicket
                    ),
                    TransportOptionDTO(
                        mode: .taxi,
                        providerName: "\(city) Resmi Taksi / Uber",
                        routeLineName: "Kapıdan Kapıya Direkt Transfer",
                        estimatedMinutes: 30,
                        estimatedCostLocal: taxiLocal,
                        currencyCode: currency,
                        estimatedCostTRY: (taxiLocal * rate).rounded(),
                        transfersCount: 0,
                        operatingHours: "7/24",
                        luggageFriendliness: "Çok Yüksek",
                        notes: "Doğrudan \(targetDest) kapısına en konforlu seçenek.",
                        boardingPoint: "\(primaryLabel) Resmi TAXI Durağı",
                        transitLegs: [
                            TransitLeg(vehicleType: "taxi", lineCode: "Resmi Taksi / Uber", fromStop: "\(primaryLabel) TAXI", toStop: targetDest, direction: "Direkt Transfer", durationMin: 30)
                        ],
                        ticketGuide: taxiTicket
                    )
                ],
                touristPasses: [
                    TouristPassRecommendation(
                        name: "\(city) 24 / 72 Saatlik Şehir Ulaşım Kartı",
                        durationText: "24 / 72 Saat",
                        priceText: "~\(Int(max(1.0, (520.0 / rate).rounded()))) \(currency)",
                        savingsNote: "\(city) şehir içi metro, tramvay ve otobüslerde sınırsız biniş sağlar.",
                        whereToBuy: "\(primaryLabel) toplu taşıma otomatları"
                    )
                ]
            )
        }

        let targetAirport = airport.isEmpty ? "Roma Fiumicino Havalimanı (FCO)" : airport
        let targetDest = destination.isEmpty ? "Termini / Piazza Navona, Roma" : destination

        let trainTicket = TicketGuideDTO(
            title: "Leonardo Express Havalimanı Treni",
            category: "Havalimanı Ulaşımı",
            city: "Roma",
            priceSummary: "14 € (~520 ₺) • Tek yön",
            channels: [
                TicketPurchaseChannel(
                    type: .ticketMachine,
                    name: "Trenitalia Bilet Otomatları",
                    instructions: "Terminal 3 tren istasyonu girişindeki kırmızı/yeşil otomatlardan İngilizce menüyü seçin. 'Fiumicino Aeroporto -> Roma Termini' hattını seçip temassız kartla ödeyin.",
                    urlString: nil
                ),
                TicketPurchaseChannel(
                    type: .mobileApp,
                    name: "Trenitalia Resmi Uygulaması",
                    instructions: "Uçak iner inmez uygulama üzerinden QR kodlu dijital bilet alabilirsiniz; gişe sırası beklemezsiniz.",
                    urlString: "https://www.trenitalia.com"
                ),
                TicketPurchaseChannel(
                    type: .physicalDesk,
                    name: "Trenitalia Gişesi ve Tabacchi Büfeleri",
                    instructions: "İstasyon peron girişindeki gişeden veya terminaldeki 'T' tabelalı büfelerden nakit/kartla satın alınabilir.",
                    urlString: nil
                ),
                TicketPurchaseChannel(
                    type: .contactlessCard,
                    name: "Tap&Tap Temassız Geçiş",
                    instructions: "Turnikelerde doğrudan Apple Pay veya temassız banka kartınızı okutarak geçiş yapabilirsiniz.",
                    urlString: nil
                )
            ],
            touristPasses: [
                TouristPassRecommendation(
                    name: "Roma Pass 72 Saat",
                    durationText: "72 Saat",
                    priceText: "58,50 €",
                    savingsNote: "Şehir içi metro/otobüs sınırsız + 2 müze ücretsiz (Not: Havalimanı treni hariçtir).",
                    whereToBuy: "Havalimanı Turist Bilgi Noktası (PIT) veya romapass.it"
                )
            ],
            validationRules: "Kağıt bilet aldıysanız trene binmeden önce perondaki yeşil/sarı cihazlara mutlaka okutun; aksi halde yüksek ceza uygulanır.",
            insiderTips: [
                "Her 15 dakikada bir kalkar ve duraksız Termini'ye gider.",
                "Dijital QR biletin ayrıca makinada onaylatılmasına gerek yoktur."
            ]
        )

        let busTicket = TicketGuideDTO(
            title: "Terravision / SIT Havalimanı Otobüsü",
            category: "Havalimanı Ulaşımı",
            city: "Roma",
            priceSummary: "6 € - 7 € (~240 ₺) • Tek yön",
            channels: [
                TicketPurchaseChannel(
                    type: .website,
                    name: "Terravision Resmi Web Sitesi",
                    instructions: "Online alımda 6 €'dur. Uçağınız rötar yaparsa aynı gün sonraki otobüslere binebilirsiniz.",
                    urlString: "https://www.terravision.eu"
                ),
                TicketPurchaseChannel(
                    type: .physicalDesk,
                    name: "Terminal 3 Otobüs Peronu Gişeleri",
                    instructions: "Terminal 3 dışındaki 12-15 numaralı peronların hemen yanında gişe ve görevlilerden kartla alınabilir.",
                    urlString: nil
                )
            ],
            touristPasses: [],
            validationRules: "Telefondaki QR kodu otobüs kapısındaki görevliye göstermeniz yeterlidir.",
            insiderTips: [
                "Bütçe dostu en iyi seçenektir ancak 17:00-19:30 arası trafik nedeniyle süre uzayabilir."
            ]
        )

        let taxiTicket = TicketGuideDTO(
            title: "Resmi Beyaz Havalimanı Taksisi",
            category: "Havalimanı Ulaşımı",
            city: "Roma",
            priceSummary: "55 € (~2.035 ₺) • Sabit tarife (Aurelian Surları içi)",
            channels: [
                TicketPurchaseChannel(
                    type: .physicalDesk,
                    name: "Resmi Taksi Durağı (Terminal 1 & 3 Çıkışı)",
                    instructions: "Terminal içinde 'taksi' teklif eden korsan kişileri reddedin; yalnızca dışarıdaki resmi 'TAXI' tabelalı sıraya girin.",
                    urlString: nil
                ),
                TicketPurchaseChannel(
                    type: .mobileApp,
                    name: "FreeNow / itTaxi Uygulaması",
                    instructions: "Uygulama içinden sabit tarifeli resmi taksi çağırıp kredi kartı ile güvenli ödeme yapabilirsiniz.",
                    urlString: "https://www.free-now.com"
                )
            ],
            touristPasses: [],
            validationRules: "Binmeden önce şoföre sabit 55 € tarifesini ve kartla ödeme yapacağınızı teyit edin.",
            insiderTips: [
                "3-4 kişi ve büyük valizlerle seyahat ediyorsanız kişi başı maliyeti trene çok yaklaşır."
            ]
        )

        return ArrivalPlanDTO(
            airportName: targetAirport,
            airportCode: "FCO",
            city: "Roma",
            country: "İtalya",
            destinationAddress: targetDest,
            currencyCode: "EUR",
            summary: "Uçaktan indikten sonra ortalama 35-45 dakika içinde pasaport ve bagaj işlemlerini tamamlayıp doğrudan şehir merkezine geçebilirsiniz. En hızlı yol direkt havalimanı treni, en ekonomik yol ise ekspres havalimanı otobüsüdür.",
            arrivalSteps: [
                ArrivalStep(stepNumber: 1, title: "Pasaport Kontrolü", detail: "Terminal 3 'Non-EU / All Passports' tabelalarını takip edin. Otel rezervasyonunuz ve dönüş biletiniz telefonunuzda çevrimdışı hazır olsun.", estimatedMinutes: 25, tip: "AB dışı pasaport sırası öğle saatlerinde yoğun olabilir."),
                ArrivalStep(stepNumber: 2, title: "Bagaj Teslimi ve Gümrük", detail: "Uçuş numaranıza göre ekranlardan bant numarasını kontrol edin. Beyan edilecek eşyanız yoksa yeşil hattan (Nothing to Declare) çıkın.", estimatedMinutes: 15, tip: "Çıkışta ücretsiz içme suyu sebilleri bulunur."),
                ArrivalStep(stepNumber: 3, title: "İnternet (eSIM / Yerel SIM) ve Nakit", detail: "Havalimanı döviz bürolarının komisyonu yüksektir. İhtiyaç halinde yalnızca banka ATM'lerinden 'DCC olmadan (yerel para ile)' çekim yapın.", estimatedMinutes: 10, tip: "Havalimanı Wi-Fi ağı 'Airport Free Wi-Fi' ücretsizdir."),
                ArrivalStep(stepNumber: 4, title: "Ulaşım Peronuna Geçiş", detail: "Tren için üst geçitten 'Train / Treni' oklarını (5 dk yürüyüş), otobüs ve taksi için çıkış kapısından sağa doğru peron tabelalarını izleyin.", estimatedMinutes: 8, tip: "Biletinizi binişten önce otomat veya uygulamadan alın."),
                ArrivalStep(stepNumber: 5, title: "Konaklama Adresine Son Adım", detail: "Termini merkez istasyonundan konaklama adresinize metro (A/B hattı) veya 10-15 dakikalık kısa bir taksi/yürüyüş ile kapıya ulaşabilirsiniz.", estimatedMinutes: 15, tip: "Konaklama adresinin yerel yazılışını şoföre göstermek için kaydedin.")
            ],
            transportOptions: [
                TransportOptionDTO(
                    mode: .train,
                    providerName: "Trenitalia + ATAC",
                    routeLineName: "Leonardo Express → Otobüs 40 / 64",
                    estimatedMinutes: 42,
                    estimatedCostLocal: 15.5,
                    currencyCode: "EUR",
                    estimatedCostTRY: 590,
                    transfersCount: 1,
                    operatingHours: "06:08 - 23:23",
                    luggageFriendliness: "Çok Yüksek (geniş valiz rafları)",
                    notes: "Trafikten etkilenmez, 15 dakikada bir kalkar. Termini çıkışından 40 veya 64 nolu otobüsle doğrudan merkeze geçilir.",
                    boardingPoint: "Havalimanı Tren İstasyonu (Terminal 3 karşısı)",
                    transitLegs: [
                        TransitLeg(vehicleType: "train", lineCode: "Leonardo Express", fromStop: "Fiumicino Aeroporto (Peron 23/24)", toStop: "Roma Termini", direction: "Roma Termini (Direkt)", durationMin: 32),
                        TransitLeg(vehicleType: "bus", lineCode: "Otobüs 40 / 64", fromStop: "Termini (Peron G/H)", toStop: "Largo Argentina / Piazza Navona", direction: "Borgo Sant'Angelo / San Pietro yönü", durationMin: 10)
                    ],
                    ticketGuide: trainTicket
                ),
                TransportOptionDTO(
                    mode: .airportShuttle,
                    providerName: "Terravision / SIT Bus",
                    routeLineName: "Terravision (Peron 14) + Otobüs 64 / 70",
                    estimatedMinutes: 55,
                    estimatedCostLocal: 6,
                    currencyCode: "EUR",
                    estimatedCostTRY: 225,
                    transfersCount: 0,
                    operatingHours: "05:35 - 00:30",
                    luggageFriendliness: "Yüksek (bagaj alt bölmede taşınır)",
                    notes: "En ekonomik doğrudan seçenek. Online bilet alımı gişeden daha ucuzdur.",
                    boardingPoint: "Terminal 3 Dış Hatlar Çıkışı, Peron 14",
                    transitLegs: [
                        TransitLeg(vehicleType: "bus", lineCode: "Terravision #14", fromStop: "FCO Terminal 3 — Peron 14", toStop: "Roma Termini (Via Giolitti 38)", direction: "Roma Termini Express", durationMin: 55),
                        TransitLeg(vehicleType: "bus", lineCode: "Otobüs 64 / 70", fromStop: "Termini Otobüs Meydanı", toStop: "Piazza Navona / Argentina", direction: "San Pietro / Clodio yönü", durationMin: 12)
                    ],
                    ticketGuide: busTicket
                ),
                TransportOptionDTO(
                    mode: .metro,
                    providerName: "Trenitalia FL1 + Metro B / Tramvay 8",
                    routeLineName: "Tren FL1 → Metro B (Mavi) / Tramvay 8",
                    estimatedMinutes: 50,
                    estimatedCostLocal: 9.5,
                    currencyCode: "EUR",
                    estimatedCostTRY: 360,
                    transfersCount: 1,
                    operatingHours: "05:57 - 23:27",
                    luggageFriendliness: "Orta (aktarma yürüyüşü var)",
                    notes: "Trastevere veya Kolezyum civarında kalıyorsanız Termini'ye uğramadan doğrudan ulaşım sağlar.",
                    boardingPoint: "Havalimanı Tren İstasyonu, FL1 Peronu",
                    transitLegs: [
                        TransitLeg(vehicleType: "train", lineCode: "Tren FL1", fromStop: "Fiumicino Aeroporto", toStop: "Roma Trastevere / Ostiense", direction: "Orte / Fara Sabina yönü", durationMin: 27),
                        TransitLeg(vehicleType: "tram", lineCode: "Tramvay 8", fromStop: "Stazione Trastevere", toStop: "Largo Argentina / Piazza Venezia", direction: "Piazza Venezia yönü", durationMin: 15),
                        TransitLeg(vehicleType: "metro", lineCode: "Metro B (Mavi)", fromStop: "Piramide (Ostiense)", toStop: "Colosseo / Cavour", direction: "Rebibbia / Jonio yönü", durationMin: 8)
                    ],
                    ticketGuide: trainTicket
                ),
                TransportOptionDTO(
                    mode: .taxi,
                    providerName: "Roma Resmi Taksi",
                    routeLineName: "Kapıdan Kapıya Sabit Tarife",
                    estimatedMinutes: 40,
                    estimatedCostLocal: 55,
                    currencyCode: "EUR",
                    estimatedCostTRY: 2035,
                    transfersCount: 0,
                    operatingHours: "7/24",
                    luggageFriendliness: "Çok Yüksek (kapıya kadar)",
                    notes: "Şehir merkezi sur içi için resmi sabit 55 € tarife geçerlidir. 4 yolcuya kadar bagaj dahildir.",
                    boardingPoint: "Terminal 1 ve Terminal 3 Resmi Taksi Durağı",
                    transitLegs: [
                        TransitLeg(vehicleType: "taxi", lineCode: "Resmi Beyaz Taksi", fromStop: "Terminal 1 / 3 TAXI Durağı", toStop: "Konaklama Kapısı", direction: "Sabit 55 € Merkez Tarifesi", durationMin: 40)
                    ],
                    ticketGuide: taxiTicket
                ),
                TransportOptionDTO(
                    mode: .rideHailing,
                    providerName: "Uber Black / FreeNow",
                    routeLineName: "Uygulama Üzerinden Araç Çağırma",
                    estimatedMinutes: 38,
                    estimatedCostLocal: 68,
                    currencyCode: "EUR",
                    estimatedCostTRY: 2515,
                    transfersCount: 0,
                    operatingHours: "7/24",
                    luggageFriendliness: "Çok Yüksek",
                    notes: "İtalya'da Uber yalnızca Uber Black veya lisanslı taksi olarak çalışır. Ücret uygulama üzerinden şeffaf görünür.",
                    boardingPoint: "Terminal 3 NCC / Pick-up Alanı",
                    transitLegs: [
                        TransitLeg(vehicleType: "taxi", lineCode: "Uber / FreeNow", fromStop: "Terminal 3 NCC Pick-up", toStop: "Konaklama Kapısı", direction: "Uygulama İçi Sabit Fiyat", durationMin: 38)
                    ],
                    ticketGuide: taxiTicket
                )
            ],
            touristPasses: [
                TouristPassRecommendation(
                    name: "ATAC 48 / 72 Saat Şehir İçi Ulaşım Kartı",
                    durationText: "48 veya 72 Saat",
                    priceText: "12,50 € / 18 €",
                    savingsNote: "Şehir içi metro, tramvay ve otobüslerde sınırsız biniş sağlar. Tek bilet 1,50 €'dur.",
                    whereToBuy: "Metro istasyonlarındaki ATAC otomatları veya MooneyGo uygulaması"
                )
            ]
        )
    }

    private func demoTravelRoute(city: String, dayNumber: Int) -> TravelRouteDTO {
        let displayCity = city.isEmpty ? "Roma" : city
        let lowerCity = displayCity.lowercased(with: Locale(identifier: "tr_TR"))
        if !lowerCity.contains("roma") && !lowerCity.contains("rome") {
            let coords: (Double, Double)
            if lowerCity.contains("paris") { coords = (48.8566, 2.3522) }
            else if lowerCity.contains("berlin") { coords = (52.5200, 13.4050) }
            else if lowerCity.contains("londra") || lowerCity.contains("london") { coords = (51.5074, -0.1278) }
            else if lowerCity.contains("tokyo") { coords = (35.6762, 139.6503) }
            else if lowerCity.contains("amsterdam") { coords = (52.3676, 4.9041) }
            else if lowerCity.contains("barselona") || lowerCity.contains("barcelona") { coords = (41.3851, 2.1734) }
            else if lowerCity.contains("dubai") { coords = (25.2048, 55.2708) }
            else if lowerCity.contains("viyana") { coords = (48.2082, 16.3738) }
            else if lowerCity.contains("atina") { coords = (37.9838, 23.7275) }
            else { coords = (48.2082, 16.3738) }

            return TravelRouteDTO(
                city: displayCity,
                country: displayCity,
                title: "\(displayCity) Tarihi Merkez & Keşif Rotası (\(dayNumber). Gün)",
                dayNumber: dayNumber,
                overview: "\(displayCity) şehir merkezinin ikonik meydanları, müzeleri ve yerel lezzet duraklarını yürüyerek keşfedeceğiniz verimli günlük plan.",
                estimatedWalkingKm: 5.2,
                stops: [
                    RouteStopDTO(orderIndex: 1, name: "\(displayCity) Tarihi Meydanı", localName: "\(displayCity) Old Town", category: "Meydan", shortDescription: "\(displayCity) tarihi çekirdeği, mimari simgeler ve sabah kahvesi durakları.", visitDurationMinutes: 75, recommendedTimeSlot: "09:30 - 10:45", latitude: coords.0, longitude: coords.1, address: "\(displayCity) Merkez", transitTipFromPrevious: "Merkez metro / tramvay çıkışı", requiresTicket: false, ticketGuide: nil),
                    RouteStopDTO(orderIndex: 2, name: "\(displayCity) Kültür Müzesi & Katedral", localName: "\(displayCity) Museum", category: "Müze", shortDescription: "Şehrin sanat ve tarih mirasını yakından tanıyacağınız ana kültür durağı.", visitDurationMinutes: 100, recommendedTimeSlot: "11:15 - 13:00", latitude: coords.0 + 0.004, longitude: coords.1 + 0.005, address: "\(displayCity) Kültür Bölgesi", transitTipFromPrevious: "8 dk yürüyüş", requiresTicket: false, ticketGuide: nil),
                    RouteStopDTO(orderIndex: 3, name: "\(displayCity) Yerel Çarşı & Akşam Yürüyüşü", localName: "\(displayCity) Market", category: "Semt & Lezzet", shortDescription: "Yerel restoranlar, butikler ve gün batımı seyir noktası.", visitDurationMinutes: 90, recommendedTimeSlot: "15:30 - 17:00", latitude: coords.0 - 0.003, longitude: coords.1 + 0.004, address: "\(displayCity) Çarşı", transitTipFromPrevious: "10 dk yürüyüş", requiresTicket: false, ticketGuide: nil)
                ],
                restaurants: [
                    RestaurantDTO(name: "\(displayCity) Geleneksel Yerel Mutfağı", nearStopName: "\(displayCity) Tarihi Meydanı", cuisineType: "Yerel Mutfak", budgetTier: .moderate, tasteTags: [.localClassic, .vegetarian], openingHours: "11:30 - 22:30", priceRangeText: "Orta Bütçe", signatureDishes: ["Günün Yerel Yemeği", "Taze Çorba", "Ev Yapımı Tatlı"], address: "\(displayCity) Merkez", latitude: coords.0 + 0.002, longitude: coords.1 + 0.002, reservationTip: "Akşam yemeği için önceden yer ayırtmanız önerilir.")
                ]
            )
        }

        let colosseumTicket = TicketGuideDTO(
            title: "Kolezyum, Roma Forumu ve Palatino Tepesi Bileti",
            category: "Tarihi Alan & Müze",
            city: displayCity,
            priceSummary: "18 € (~665 ₺) • 24 Saat Geçerli Kombine",
            channels: [
                TicketPurchaseChannel(
                    type: .website,
                    name: "ticketing.colosseo.it (Tek Resmi Site)",
                    instructions: "Biletler ziyaret tarihinden tam 30 gün önce saatlik kontenjanla açılır. Pasaportunuzdaki ad-soyad ile birebir aynı yazmalısınız.",
                    urlString: "https://ticketing.colosseo.it"
                ),
                TicketPurchaseChannel(
                    type: .physicalDesk,
                    name: "Piazza del Colosseo Resmi Gişe",
                    instructions: "Aynı gün sınırlı sayıda bilet satılır; sabah 08:15 öncesi sırada olmanız önerilir.",
                    urlString: nil
                )
            ],
            touristPasses: [
                TouristPassRecommendation(
                    name: "Roma Pass 48/72 Saat",
                    durationText: "48 veya 72 Saat",
                    priceText: "36,50 € / 58,50 €",
                    savingsNote: "Kolezyum girişini kapsar ancak yine de online ücretsiz saat rezervasyonu zorunludur.",
                    whereToBuy: "romapass.it"
                )
            ],
            validationRules: "Girişte pasaport veya kimlik kontrolü zorunludur. Sıvı kapları boşaltılmalıdır.",
            insiderTips: [
                "Sokaktaki yüksek fiyatlı tur satıcılarından bilet almayın.",
                "Güneşten korunmak için sabah ilk seansı (08:30-09:30) seçin."
            ]
        )

        return TravelRouteDTO(
            city: displayCity,
            country: "İtalya",
            title: "\(displayCity) Klasik Tarih & Lezzet Rotası (\(dayNumber). Gün)",
            dayNumber: dayNumber,
            overview: "Antik merkezden başlayıp tarihi meydanlar ve sokak lezzetleriyle akşam gün batımına uzanan, yürüyerek rahatça gezilebilecek verimli günlük rota.",
            estimatedWalkingKm: 5.8,
            stops: [
                RouteStopDTO(
                    orderIndex: 1,
                    name: "Kolezyum",
                    localName: "Colosseo",
                    category: "Tarihi Yapı",
                    shortDescription: "Antik Roma'nın simge amfitiyatrosu. Sabah erken saatlerde kalabalık artmadan gezmek idealdir.",
                    visitDurationMinutes: 90,
                    recommendedTimeSlot: "09:00 - 10:30",
                    latitude: 41.8902,
                    longitude: 12.4922,
                    address: "Piazza del Colosseo, 1",
                    transitTipFromPrevious: "Başlangıç noktası (Metro B 'Colosseo' durağı çıkışı)",
                    requiresTicket: true,
                    ticketGuide: colosseumTicket
                ),
                RouteStopDTO(
                    orderIndex: 2,
                    name: "Roma Forumu ve Palatino",
                    localName: "Foro Romano",
                    category: "Arkeolojik Alan",
                    shortDescription: "İmparatorluğun kalbi olan antik tapınaklar ve senato kalıntıları. Kolezyum biletiyle aynı gün girilebilir.",
                    visitDurationMinutes: 75,
                    recommendedTimeSlot: "10:45 - 12:00",
                    latitude: 41.8925,
                    longitude: 12.4853,
                    address: "Via della Salara Vecchia, 5/6",
                    transitTipFromPrevious: "Kolezyum'dan 4 dakika yürüyüş",
                    requiresTicket: true,
                    ticketGuide: colosseumTicket
                ),
                RouteStopDTO(
                    orderIndex: 3,
                    name: "Trevi Çeşmesi",
                    localName: "Fontana di Trevi",
                    category: "Meydan & Anıt",
                    shortDescription: "Barok sanatın en ünlü çeşmesi. Yan sokaklarında geleneksel dondurmacılar ve espresso barları bulunur.",
                    visitDurationMinutes: 40,
                    recommendedTimeSlot: "13:30 - 14:10",
                    latitude: 41.9009,
                    longitude: 12.4833,
                    address: "Piazza di Trevi",
                    transitTipFromPrevious: "Via del Corso üzerinden 14 dakika yürüyüş",
                    requiresTicket: false,
                    ticketGuide: nil
                ),
                RouteStopDTO(
                    orderIndex: 4,
                    name: "Pantheon",
                    localName: "Pantheon",
                    category: "Tarihi Yapı",
                    shortDescription: "Yaklaşık 2000 yıllık devasa kubbesiyle mimarlık harikası. Giriş için kısa sürede alınabilen 5 € bilet gerekir.",
                    visitDurationMinutes: 50,
                    recommendedTimeSlot: "14:30 - 15:20",
                    latitude: 41.8986,
                    longitude: 12.4769,
                    address: "Piazza della Rotonda",
                    transitTipFromPrevious: "Trevi Çeşmesi'nden 8 dakika yürüyüş",
                    requiresTicket: true,
                    ticketGuide: TicketGuideDTO(
                        title: "Pantheon Giriş Bileti",
                        category: "Tarihi Yapı",
                        city: displayCity,
                        priceSummary: "5 € (~185 ₺)",
                        channels: [
                            TicketPurchaseChannel(type: .website, name: "Musei Italiani Resmi Portalı", instructions: "Online saat seçerek hızlı sıradan geçebilirsiniz.", urlString: "https://portale.museiitaliani.it"),
                            TicketPurchaseChannel(type: .physicalDesk, name: "Meydan Gişesi", instructions: "Nakit ve kart için iki ayrı sıra bulunur; nakit sırası genellikle daha hızlı ilerler.", urlString: nil)
                        ],
                        touristPasses: [],
                        validationRules: "Omuz ve dizleri örten kıyafet kuralına dikkat edin.",
                        insiderTips: ["Güneş tepedeyken kubbe açıklığından giren ışık huzmesi harika görünür."]
                    )
                ),
                RouteStopDTO(
                    orderIndex: 5,
                    name: "Navona Meydanı",
                    localName: "Piazza Navona",
                    category: "Meydan",
                    shortDescription: "Bernini'nin Dört Nehir Çeşmesi, sokak sanatçıları ve akşam yemeği için harika yan sokak restoranları.",
                    visitDurationMinutes: 60,
                    recommendedTimeSlot: "16:00 - 17:00",
                    latitude: 41.8992,
                    longitude: 12.4731,
                    address: "Piazza Navona",
                    transitTipFromPrevious: "Pantheon'dan 5 dakika yürüyüş",
                    requiresTicket: false,
                    ticketGuide: nil
                )
            ],
            restaurants: [
                RestaurantDTO(
                    name: "La Taverna dei Fori Imperiali",
                    nearStopName: "Roma Forumu ve Palatino",
                    cuisineType: "Geleneksel Roma Mutfağı",
                    budgetTier: .moderate,
                    tasteTags: [.localClassic, .vegetarian],
                    openingHours: "12:30 - 15:00, 19:30 - 22:30",
                    priceRangeText: "20 - 32 € / kişi",
                    signatureDishes: ["Cacio e Pepe (Peynirli & Karabiberli Makarna)", "Burrata'lı Ravioli", "Tiramisu"],
                    address: "Via della Madonna dei Monti, 9",
                    latitude: 41.8943,
                    longitude: 12.4889,
                    reservationTip: "Öğle yemeği için 1 gün önceden rezervasyon önerilir."
                ),
                RestaurantDTO(
                    name: "Supplizio",
                    nearStopName: "Navona Meydanı",
                    cuisineType: "Roma Sokak Lezzetleri",
                    budgetTier: .budget,
                    tasteTags: [.streetFood, .localClassic, .vegetarian],
                    openingHours: "11:30 - 21:30",
                    priceRangeText: "8 - 14 € / kişi",
                    signatureDishes: ["Klasik Domatesli & Mozzarella'lı Supplì", "Cacio e Pepe Supplì", "Tramezzini"],
                    address: "Via dei Banchi Vecchi, 143",
                    latitude: 41.8976,
                    longitude: 12.4682,
                    reservationTip: "Rezervasyon gerekmez, hızlı ayakta atıştırmalık için ideal."
                ),
                RestaurantDTO(
                    name: "Sant'Eustachio Il Caffè",
                    nearStopName: "Pantheon",
                    cuisineType: "Tarihi Kahve Evi",
                    budgetTier: .budget,
                    tasteTags: [.cafeDessert, .halalFriendly, .vegetarian],
                    openingHours: "07:30 - 22:00",
                    priceRangeText: "3 - 8 € / kişi",
                    signatureDishes: ["Gran Caffè (Özel Köpüklü Espresso)", "Cappuccino", "Taze Cornetto"],
                    address: "Piazza di S. Eustachio, 82",
                    latitude: 41.8981,
                    longitude: 12.4754,
                    reservationTip: "Bar başında ayakta içmek masada oturmaktan daha ekonomiktir."
                ),
                RestaurantDTO(
                    name: "Ristorante Pierluigi",
                    nearStopName: "Navona Meydanı",
                    cuisineType: "Akdeniz & Deniz Ürünleri",
                    budgetTier: .upscale,
                    tasteTags: [.seafood, .localClassic],
                    openingHours: "12:00 - 15:00, 19:00 - 23:30",
                    priceRangeText: "55 - 85 € / kişi",
                    signatureDishes: ["Deniz Ürünlü Linguine", "Izgara Levrek", "Limonlu Sorbe"],
                    address: "Piazza de' Ricci, 144",
                    latitude: 41.8964,
                    longitude: 12.4694,
                    reservationTip: "Akşam yemeği için en az birkaç gün önceden web sitesinden masa ayırtın."
                )
            ]
        )
    }

    private func demoAssistantAnswer(question: String, country: String) -> (String, [SourceCitation]) {
        let target = country.isEmpty ? "Seçili Ülke" : country
        let answer = """
        **\(target) Hakkında Hızlı Rehber (Önizleme Modu)**

        Sorunuz: *"\(question)"*

        • **Priz ve Voltaj:** Avrupa ülkelerinin çoğunda Türkiye ile uyumlu C/F tipi (230V) priz kullanılır; ancak Birleşik Krallık (Tip G), ABD/Japonya (Tip A/B) ve İsviçre (Tip J) için adaptör gerekir.
        • **Bahşiş ve Servis:** Birçok Avrupa restoranında faturada "Coperto" veya "Service Charge" yer alır; ekstra %5-10 bahşiş memnuniyete bağlıdır. ABD'de %15-20 beklenir; Japonya'da ise bahşiş bırakılmaz.
        • **İnternet (eSIM):** Yurt dışına çıkmadan eSIM paketini aktif edip inişte hemen çevrimiçi olabilirsiniz.
        • **Önemli Not:** Canlı web aramasıyla doğrulanmış güncel yanıtlar için Ayarlar > API Yapılandırması bölümüne LLM ve Tavily Web Arama anahtarlarınızı ekleyin.
        """
        let citations = [
            SourceCitation(
                title: "T.C. Dışişleri Bakanlığı — Ülke Seyahat Uyarıları",
                urlString: "https://www.mfa.gov.tr",
                snippet: "Güncel vize rejimi, pasaport geçerlilik süresi ve güvenlik duyuruları."
            )
        ]
        return (answer, citations)
    }

    // MARK: - 5. Puan, Yorum, Fiyat ve Tarihe Göre Otel Önerisi

    func recommendHotels(
        city: String,
        country: String,
        checkIn: Date,
        checkOut: Date,
        guests: Int
    ) async throws -> [HotelRecommendationDTO] {
        let formatter = DateFormatter()
        formatter.dateFormat = "yyyy-MM-dd"
        let checkInStr = formatter.string(from: checkIn)
        let checkOutStr = formatter.string(from: checkOut)
        let nights = max(1, Calendar.current.dateComponents([.day], from: checkIn, to: checkOut).day ?? 3)

        var hotels: [HotelRecommendationDTO]
        if config.hasLLMKey {
            var webContext = ""
            if config.hasWebSearchKey {
                let q = "best rated hotels in \(city) \(country) reviews prices \(checkInStr)"
                if let outcome = try? await webSearch.search(query: q, maxResults: 4) {
                    webContext = outcome.citations.map { "- \($0.title): \($0.snippet)" }.joined(separator: "\n")
                }
            }

            let systemPrompt = """
            Sen otel ve konaklama değerlendirme uzmanısın. Verilen şehir ve tarihler için puanı ve misafir yorumları en yüksek 4 gerçek tesisi (otel, apart/Airbnb ve ekonomik seçenek karışık) detaylı oda bilgileriyle Türkçe öner.
            budgetTier: "Ekonomik (₺)" | "Orta (₺₺)" | "Üst Segment (₺₺₺)"
            JSON şeması:
            {"hotels":[{"name":"","propertyType":"Otel","neighborhood":"","address":"","stars":4,"rating":9.1,"reviewCount":2400,"budgetTier":"Orta (₺₺)","nightlyPriceLocal":150,"currencyCode":"EUR","nightlyPriceTRY":5700,"reviewSummary":"","pros":["string"],"cons":["string"],"airportTransitNote":"","freeCancellation":true,"checkInTime":"14:00","checkOutTime":"11:00","breakfastInfo":"","amenities":["string"],"rooms":[{"name":"Standart Oda","sizeSqm":22,"bedType":"1 Çift Kişilik Yatak","maxGuests":2,"nightlyPriceLocal":150,"nightlyPriceTRY":5700,"breakfastIncluded":true,"amenities":["Wi-Fi","Klima"]}]}]}
            """
            let userPrompt = """
            Şehir: \(city), Ülke: \(country)
            Giriş: \(checkInStr), Çıkış: \(checkOutStr) (\(nights) gece), Misafir: \(guests)
            \(webContext.isEmpty ? "" : "\nGüncel Kaynaklar:\n\(webContext)")
            """
            let response = try await llm.completeJSON(
                systemPrompt: systemPrompt,
                userPrompt: userPrompt,
                as: HotelSearchResponseDTO.self,
                temperature: 0.2
            )
            hotels = response.hotels
        } else {
            hotels = demoHotels(city: city)
        }

        let daysAhead = max(0, Calendar.current.dateComponents([.day], from: Date(), to: checkIn).day ?? 14)
        let month = Calendar.current.component(.month, from: checkIn)
        let isPeak = (5...9).contains(month) || month == 12

        return hotels.enumerated().map { idx, hotel in
            var copy = hotel
            if daysAhead <= 3 && idx == 0 {
                copy.availabilityStatus = .full
                copy.availabilityLabel = "Seçili tarihlerde dolu"
            } else if isPeak && idx == 0 {
                copy.availabilityStatus = .limited
                copy.availabilityLabel = "Son 2 oda • Hızlı tükeniyor"
            } else {
                copy.availabilityStatus = .available
                copy.availabilityLabel = "Müsait • \(4 + idx) oda kaldı"
            }
            return copy
        }
    }

    private func demoHotels(city: String) -> [HotelRecommendationDTO] {
        let displayCity = city.isEmpty ? "Roma" : city
        return [
            HotelRecommendationDTO(
                name: displayCity.lowercased().contains("roma") ? "Hotel Artemide" : "\(displayCity) Grand Central Hotel",
                propertyType: "Otel",
                neighborhood: displayCity.lowercased().contains("roma") ? "Via Nazionale / Repubblica" : "\(displayCity) Merkez",
                address: displayCity.lowercased().contains("roma") ? "Via Nazionale, 22, Roma" : "Merkez Caddesi, \(displayCity)",
                stars: 4,
                rating: 9.4,
                reviewCount: 4820,
                budgetTier: .upscale,
                nightlyPriceLocal: 245,
                currencyCode: "EUR",
                nightlyPriceTRY: 9300,
                reviewSummary: "Misafirler yüksek temizlik puanı, ücretsiz minibar, zengin teras kahvaltısı ve havalimanı tren istasyonuna yürüme mesafesini övüyor.",
                pros: ["9.6 temizlik ve konum puanı", "Havalimanı trenine 8 dk yürüyüş", "Ücretsiz iptal seçeneği"],
                cons: ["Yüksek sezonda odalar hızlı tükenir"],
                airportTransitNote: "Havalimanı ekspres treninden 8 dk yürüyüş.",
                freeCancellation: true,
                checkInTime: "14:00",
                checkOutTime: "12:00",
                breakfastInfo: "Terasta zengin açık büfe kahvaltı dahil",
                amenities: ["Ücretsiz Minibar", "Çatı Terası & Spa", "Fiber Wi-Fi", "7/24 Resepsiyon"],
                rooms: [
                    HotelRoomDTO(name: "Superior Çift Kişilik Oda", sizeSqm: 22, bedType: "1 Queen veya 2 Tek Yatak", maxGuests: 2, nightlyPriceLocal: 245, nightlyPriceTRY: 9300, breakfastIncluded: true, amenities: ["Ücretsiz Minibar", "Yağmur Duş", "Kahve Makinesi"]),
                    HotelRoomDTO(name: "Deluxe Geniş Oda", sizeSqm: 28, bedType: "1 King Yatak + Oturma Köşesi", maxGuests: 3, nightlyPriceLocal: 305, nightlyPriceTRY: 11550, breakfastIncluded: true, amenities: ["Balkon", "Bornoz & Terlik", "Nespresso"])
                ]
            ),
            HotelRecommendationDTO(
                name: displayCity.lowercased().contains("roma") ? "Navona Terrace Loft (Airbnb / Apart)" : "\(displayCity) Central Loft (Apart)",
                propertyType: "Apart / Ev",
                neighborhood: displayCity.lowercased().contains("roma") ? "Piazza Navona / Tarihi Merkez" : "\(displayCity) Eski Şehir",
                address: displayCity.lowercased().contains("roma") ? "Via del Governo Vecchio, 42, Roma" : "Merkez Meydanı, \(displayCity)",
                stars: 4,
                rating: 9.2,
                reviewCount: 640,
                budgetTier: .moderate,
                nightlyPriceLocal: 162,
                currencyCode: "EUR",
                nightlyPriceTRY: 6150,
                reviewSummary: "Süper Ev Sahibi onaylı, tam donanımlı mutfaklı, çamaşır makineli ve tarihi merkeze yürüme mesafesinde daire.",
                pros: ["Tam mutfak & çamaşır makinesi", "Temassız şifreli giriş", "Yürüyerek her yere 5-15 dk"],
                cons: ["Tarihi binada asansör 1. kattan başlıyor"],
                airportTransitNote: "Merkez istasyondan 40/64 nolu otobüs veya direkt taksi.",
                freeCancellation: true,
                checkInTime: "15:00",
                checkOutTime: "10:30",
                breakfastInfo: "Tam donanımlı mutfak ve espresso makinesi",
                amenities: ["Tam Mutfak", "Süper Ev Sahibi", "Çamaşır Makinesi", "Klima"],
                rooms: [
                    HotelRoomDTO(name: "Stüdyo Tarihi Daire (1+0)", sizeSqm: 34, bedType: "1 Queen Yatak + Mutfak", maxGuests: 2, nightlyPriceLocal: 162, nightlyPriceTRY: 6150, breakfastIncluded: false, amenities: ["Tam Mutfak", "Espresso Makinesi", "Fiber Wi-Fi"]),
                    HotelRoomDTO(name: "Teraslı 1+1 Aile Dairesi", sizeSqm: 52, bedType: "1 King Yatak + Çift Kişilik Kanepe", maxGuests: 4, nightlyPriceLocal: 215, nightlyPriceTRY: 8150, breakfastIncluded: false, amenities: ["Özel Balkon", "Bulaşık Makinesi", "Aileye Uygun"])
                ]
            ),
            HotelRecommendationDTO(
                name: displayCity.lowercased().contains("roma") ? "The RomeHello Private Rooms" : "\(displayCity) Smart Budget Inn",
                propertyType: "Hostel / Ekonomik",
                neighborhood: "\(displayCity) Merkez",
                address: displayCity.lowercased().contains("roma") ? "Via Torino, 45, Roma" : "Metro Meydanı, \(displayCity)",
                stars: 3,
                rating: 9.1,
                reviewCount: 3890,
                budgetTier: .budget,
                nightlyPriceLocal: 92,
                currencyCode: "EUR",
                nightlyPriceTRY: 3495,
                reviewSummary: "Özel banyolu temiz odaları ve yüksek güvenlik puanıyla bütçe dostu en yüksek puanlı tesis.",
                pros: ["Uygun gecelik fiyat", "Metroya 3 dk mesafe", "9.3 temizlik puanı"],
                cons: ["Hafta sonları erken dolabiliyor"],
                airportTransitNote: "Merkez istasyondan 7 dk yürüyüş.",
                freeCancellation: true,
                checkInTime: "14:00",
                checkOutTime: "10:00",
                breakfastInfo: "Uygun fiyatlı kafe kahvaltısı ve ücretsiz ortak mutfak",
                amenities: ["Özel Banyolu Odalar", "7/24 Güvenlik", "Ortak Mutfak", "Bagaj Kilidi"],
                rooms: [
                    HotelRoomDTO(name: "Özel Banyolu Çift Kişilik Oda", sizeSqm: 16, bedType: "1 Çift Kişilik veya 2 Tek Yatak", maxGuests: 2, nightlyPriceLocal: 92, nightlyPriceTRY: 3495, breakfastIncluded: false, amenities: ["Özel Banyo", "Klima", "Hızlı Wi-Fi"])
                ]
            )
        ]
    }
}

