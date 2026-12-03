// Seyahat Rehberi — Yerleşik Çevrimdışı Türkçe Seyahat Veri Tabanı
// LLM / Tavily API anahtarı girildiğinde canlı yapay zeka + web araması kullanılır;
// anahtar yoksa veya internet kesilirse aşağıdaki doğrulanmış rehberler anında çalışır.

window.TRAVEL_DB = {
  arrivals: {
    roma: {
      airportName: "Roma Fiumicino Havalimanı",
      airportCode: "FCO",
      city: "Roma",
      country: "İtalya",
      currencyCode: "EUR",
      summary: "Uçaktan inişten ortalama 35-45 dakika sonra pasaport ve bagajı geçip şehir merkezine hareket edebilirsiniz. En hızlı seçenek direkt Leonardo Express treni, en ucuz seçenek ise havalimanı otobüsüdür.",
      steps: [
        { stepNumber: 1, title: "Pasaport Kontrolü", detail: "Terminal 3 'All Passports / Non-EU' tabelalarını izleyin. Otel rezervasyonunuz ve dönüş biletiniz telefonunuzda çevrimdışı hazır olsun.", estimatedMinutes: 25, tip: "Öğle saatlerinde sıra uzayabilir; pasaportunuzu kılıfından çıkararak ilerleyin." },
        { stepNumber: 2, title: "Bagaj Teslimi ve Gümrük", detail: "Uçuş ekranlarından bant numaranızı kontrol edin. Beyan edilecek ürününüz yoksa yeşil hattan (Nothing to Declare) çıkın.", estimatedMinutes: 15, tip: "Bagaj salonunda ücretsiz içme suyu sebilleri bulunur." },
        { stepNumber: 3, title: "İnternet (eSIM) ve Nakit", detail: "Havalimanı döviz bürolarında makas yüksektir. Gerekirse yalnızca banka ATM'lerinden 'yerel para (EUR)' seçeneğiyle çekim yapın.", estimatedMinutes: 10, tip: "'Airport Free Wi-Fi' ağı ücretsizdir." },
        { stepNumber: 4, title: "Ulaşım Peronuna Geçiş", detail: "Tren için 'Treni / Train' üst geçidini (5 dk), otobüsler için Terminal 3 dışındaki 12-15 nolu peronları, taksi için resmi 'TAXI' sırasını izleyin.", estimatedMinutes: 8, tip: "Terminal içinde taksi teklif eden korsan kişilere itibar etmeyin." },
        { stepNumber: 5, title: "Konaklama Kapısına Varış", detail: "Roma Termini'den otelinize Metro A/B hattı, otobüs veya kısa bir yürüyüşle geçebilirsiniz.", estimatedMinutes: 15, tip: "Otel adresinin İtalyanca yazılışını kaydedin." }
      ],
      touristPasses: [
        { name: "ATAC 48 / 72 Saat Şehir İçi Kartı", durationText: "48 veya 72 Saat", priceText: "12,50 € / 18 €", savingsNote: "Şehir içi metro, tramvay ve otobüslerde sınırsız kullanım (tek biniş 1,50 €).", whereToBuy: "Metro istasyonu ATAC otomatları veya MooneyGo uygulaması" },
        { name: "Roma Pass 72 Saat", durationText: "72 Saat", priceText: "58,50 €", savingsNote: "Sınırsız şehir içi toplu taşıma + 2 müze ücretsiz (Havalimanı treni hariçtir).", whereToBuy: "Havalimanı Turist Bilgi Noktası (PIT) veya romapass.it" }
      ],
      transportOptions: [
        {
          mode: "Tren",
          providerName: "Trenitalia + ATAC",
          routeLineName: "Leonardo Express → Otobüs 40 / 64",
          estimatedMinutes: 42,
          estimatedCostLocal: 15.5,
          currencyCode: "EUR",
          estimatedCostTRY: 590,
          transfersCount: 1,
          operatingHours: "06:08 - 23:23",
          luggageFriendliness: "Çok Yüksek (geniş valiz rafları)",
          boardingPoint: "Havalimanı Tren İstasyonu (Terminal 3 karşısı)",
          notes: "Trafikten etkilenmeden 32 dk'da Termini'ye ulaşır; oteliniz Navona/merkezdeyse ön kapıdan 40 veya 64 nolu otobüse aktarma yapılır.",
          transitLegs: [
            { vehicleType: "train", lineCode: "Leonardo Express", fromStop: "Fiumicino Aeroporto (Peron 23/24)", toStop: "Roma Termini", direction: "Roma Termini (Direkt / Duraksız)", durationMin: 32 },
            { vehicleType: "bus", lineCode: "Otobüs 40 veya 64", fromStop: "Termini (Piazza dei Cinquecento - Peron G/H)", toStop: "Corso Vittorio Emanuele / Argentina", direction: "Borgo Sant'Angelo / San Pietro yönü", durationMin: 10 }
          ],
          ticketGuide: {
            title: "Leonardo Express + Şehir İçi Otobüs 40/64",
            category: "Havalimanı Ulaşımı",
            city: "Roma",
            priceSummary: "14 € (Tren) + 1,50 € (Otobüs 40/64) = 15,50 € (~590 ₺)",
            channels: [
              { type: "Bilet Otomatı", name: "Trenitalia Kırmızı/Yeşil Otomatlar", instructions: "İngilizce menüyü seçip 'Fiumicino Aeroporto → Roma Termini' hattını seçin. Temassız kart veya nakit geçerlidir." },
              { type: "Resmi Mobil Uygulama", name: "Trenitalia Uygulaması", instructions: "Uçak iner inmez QR kodlu bilet alabilirsiniz; gişe sırası beklemezsiniz.", url: "https://www.trenitalia.com" },
              { type: "Temassız Kart / Apple Pay", name: "Otobüs 40/64 İçinde Tap&Go", instructions: "Termini'den 40 veya 64 nolu otobüse binince doğrudan Apple Pay / temassız kartınızı cihazda okutun (1,50 €)." }
            ],
            touristPasses: [
              { name: "Roma Pass 72 Saat", durationText: "72 Saat", priceText: "58,50 €", savingsNote: "Şehir içi otobüs (40/64) ve metroları kapsar (Leonardo Express ayrıca alınır).", whereToBuy: "romapass.it" }
            ],
            validationRules: "Kağıt tren biletini binmeden önce perondaki yeşil/sarı cihazlara mutlaka okutun.",
            insiderTips: ["40 Express daha az durakta durduğu için 64'ten daha hızlıdır.", "Gece 23:30 sonrası Termini'den merkez yönüne nMA / nMB gece otobüsleri çalışır."]
          }
        },
        {
          mode: "Havalimanı Servisi",
          providerName: "Terravision / SIT Bus",
          routeLineName: "Terravision (Peron 14) + Otobüs 64 / 70",
          estimatedMinutes: 55,
          estimatedCostLocal: 6,
          currencyCode: "EUR",
          estimatedCostTRY: 230,
          transfersCount: 0,
          operatingHours: "05:35 - 00:30",
          luggageFriendliness: "Yüksek (valizler alt bagajda)",
          boardingPoint: "Terminal 3 Dış Hatlar Çıkışı, Otobüs Peronu 14",
          notes: "En ekonomik direkt seçenek. Online alımda 6 €, gişede 7 €'dur. SIT Bus (Peron 12) ayrıca Vatikan/Cavour durağında da indirir.",
          transitLegs: [
            { vehicleType: "bus", lineCode: "Terravision #14", fromStop: "FCO Terminal 3 — Peron 14", toStop: "Roma Termini (Via Giolitti 38)", direction: "Roma Termini Express", durationMin: 55 },
            { vehicleType: "bus", lineCode: "Otobüs 64 veya 70", fromStop: "Termini Otobüs Meydanı", toStop: "Piazza Navona / Largo Argentina", direction: "San Pietro / Clodio yönü (isteğe bağlı)", durationMin: 12 }
          ],
          ticketGuide: {
            title: "Terravision Havalimanı Otobüsü (Peron 14)",
            category: "Havalimanı Ulaşımı",
            city: "Roma",
            priceSummary: "6 € (~230 ₺) • Online tek yön",
            channels: [
              { type: "Resmi Web Sitesi", name: "terravision.eu", instructions: "Online bileti alınca gelen QR kodu şoföre göstermeniz yeterlidir. Uçağınız rötar yaparsa sonraki sefere binebilirsiniz.", url: "https://www.terravision.eu" },
              { type: "Fiziksel Gişe", name: "Terminal 3 Peron 14 Gişesi", instructions: "Peron 14 yanındaki gişeden kartla veya nakit alınabilir." }
            ],
            touristPasses: [],
            validationRules: "Telefondaki QR kodu binişte okutmanız yeterlidir.",
            insiderTips: ["Vatikan veya Navona'ya gidiyorsanız Peron 12'den kalkan SIT Bus Shuttle ile 'Piazza Cavour' durağında inebilirsiniz."]
          }
        },
        {
          mode: "Metro",
          providerName: "Trenitalia FL1 + ATAC Metro B / Tramvay 8",
          routeLineName: "Tren FL1 → Metro B (Mavi) / Tramvay 8",
          estimatedMinutes: 50,
          estimatedCostLocal: 9.5,
          currencyCode: "EUR",
          estimatedCostTRY: 360,
          transfersCount: 1,
          operatingHours: "05:57 - 23:27",
          luggageFriendliness: "Orta (aktarma yürüyüşü var)",
          boardingPoint: "Havalimanı Tren İstasyonu, FL1 Peronu",
          notes: "Trastevere veya Kolezyum civarında kalıyorsanız Termini'ye uğramadan FL1 + Tramvay 8 veya Metro B ile ulaşabilirsiniz.",
          transitLegs: [
            { vehicleType: "train", lineCode: "Tren FL1", fromStop: "Fiumicino Aeroporto", toStop: "Roma Trastevere veya Roma Ostiense", direction: "Orte / Fara Sabina yönü", durationMin: 27 },
            { vehicleType: "tram", lineCode: "Tramvay 8", fromStop: "Stazione Trastevere (çıkış önü)", toStop: "Largo di Torre Argentina / Piazza Venezia", direction: "Piazza Venezia yönü (Merkez için)", durationMin: 15 },
            { vehicleType: "metro", lineCode: "Metro B (Mavi)", fromStop: "Piramide (Ostiense aktarması)", toStop: "Colosseo / Cavour / Termini", direction: "Rebibbia / Jonio yönü (Kolezyum için)", durationMin: 8 }
          ],
          ticketGuide: {
            title: "FL1 Bölgesel Tren + Metro B / Tramvay 8",
            category: "Havalimanı Ulaşımı",
            city: "Roma",
            priceSummary: "8 € (FL1) + 1,50 € (Metro/Tramvay) = 9,50 € (~360 ₺)",
            channels: [
              { type: "Bilet Otomatı", name: "Trenitalia + ATAC Otomatları", instructions: "FL1 treni için 8 € bilet alın; Tramvay 8 veya Metro B'de Apple Pay / temassız kartla 1,50 € okutun." }
            ],
            touristPasses: [],
            validationRules: "FL1 kağıt biletini binmeden önce peronda mutlaka onaylatın.",
            insiderTips: ["Piazza Navona/Campo de' Fiori için Trastevere'den Tramvay 8'e binmek çok pratiktir."]
          }
        },
        {
          mode: "Taksi",
          providerName: "Roma Resmi Beyaz Taksi",
          routeLineName: "Kapıdan Kapıya Sabit Tarife",
          estimatedMinutes: 40,
          estimatedCostLocal: 55,
          currencyCode: "EUR",
          estimatedCostTRY: 2090,
          transfersCount: 0,
          operatingHours: "7/24",
          luggageFriendliness: "Çok Yüksek (doğrudan kapıya)",
          boardingPoint: "Terminal 1 ve Terminal 3 Resmi Taksi Durağı",
          notes: "Aurelian Surları içi (tarihi merkez) için resmi sabit 55 € tarife geçerlidir; 4 yolcu ve bagaj dahildir.",
          transitLegs: [
            { vehicleType: "taxi", lineCode: "Resmi Beyaz Taksi", fromStop: "Terminal 1 / 3 Resmi TAXI Durağı", toStop: "Konaklama Kapısı (Direkt)", direction: "Sabit 55 € Merkez Tarifesi", durationMin: 40 }
          ],
          ticketGuide: {
            title: "Roma Resmi Havalimanı Taksisi",
            category: "Havalimanı Ulaşımı",
            city: "Roma",
            priceSummary: "55 € (~2.090 ₺) • Sabit tarife",
            channels: [
              { type: "Fiziksel Gişe", name: "Resmi TAXI Durağı", instructions: "Sadece kapısında belediye arması bulunan resmi beyaz taksilere binin." },
              { type: "Resmi Mobil Uygulama", name: "FreeNow / itTaxi", instructions: "Uygulama üzerinden resmi taksi çağırıp kartla güvenli ödeme yapabilirsiniz.", url: "https://www.free-now.com" }
            ],
            touristPasses: [],
            validationRules: "Binmeden önce sabit 55 € tarifesini ve kartla ödeme yapacağınızı teyit edin.",
            insiderTips: ["3-4 kişiyseniz kişi başı ücreti trene çok yaklaşır ve valizle kapıya kadar gidersiniz."]
          }
        },
        {
          mode: "Araç Çağırma",
          providerName: "Uber Black / FreeNow",
          routeLineName: "Uygulama Üzerinden Özel Araç",
          estimatedMinutes: 38,
          estimatedCostLocal: 68,
          currencyCode: "EUR",
          estimatedCostTRY: 2580,
          transfersCount: 0,
          operatingHours: "7/24",
          luggageFriendliness: "Çok Yüksek",
          boardingPoint: "Terminal 3 NCC / Pick-up Alanı",
          notes: "İtalya'da Uber lisanslı siyah araçlarla çalışır; fiyat uygulama içinde önceden netleşir.",
          transitLegs: [
            { vehicleType: "taxi", lineCode: "Uber / FreeNow", fromStop: "Terminal 3 NCC Pick-up Alanı", toStop: "Konaklama Kapısı", direction: "Uygulama İçi Sabit Fiyat", durationMin: 38 }
          ],
          ticketGuide: {
            title: "Uber / FreeNow Havalimanı Transferi",
            category: "Havalimanı Ulaşımı",
            city: "Roma",
            priceSummary: "65-75 € (~2.580 ₺)",
            channels: [
              { type: "Resmi Mobil Uygulama", name: "Uber veya FreeNow", instructions: "Bagaj teslimi sonrası uygulamadan 'FCO Terminal 3' seçerek araç çağırın." }
            ],
            touristPasses: [],
            validationRules: "Plakayı kontrol ederek araca binin.",
            insiderTips: ["Gece geç inişlerde güvenli ve şeffaf fiyatlı alternatiftir."]
          }
        }
      ]
    },
    paris: {
      airportName: "Paris Charles de Gaulle Havalimanı",
      airportCode: "CDG",
      city: "Paris",
      country: "Fransa",
      currencyCode: "EUR",
      summary: "CDG'den Paris merkeze en hızlı raylı hat RER B'dir. En ucuz otobüsler 350 ve 351 numaralı belediye otobüsleri, direkt servis ise RoissyBus'tır.",
      steps: [
        { stepNumber: 1, title: "Pasaport ve Gümrük", detail: "Terminal 1 veya 2'de 'Tous Passeports' yönlendirmesini takip edin.", estimatedMinutes: 30, tip: "AB dışı pasaportlarda bekleme 20-40 dk sürebilir." },
        { stepNumber: 2, title: "Bagaj ve Terminal Geçişi", detail: "Terminal 1'e indiyseniz ücretsiz CDGVAL treniyle RER B istasyonuna geçin.", estimatedMinutes: 15, tip: "CDGVAL 4 dakikada bir kalkar." },
        { stepNumber: 3, title: "Bilet Alımı (Navigo / RER B)", detail: "Bonjour RATP uygulamasından veya iPhone Apple Cüzdan'dan doğrudan bilet yükleyebilirsiniz.", estimatedMinutes: 8, tip: "Otomat kuyruğu beklemeden telefonla turnikeden geçebilirsiniz." },
        { stepNumber: 4, title: "Şehir Merkezine Ulaşım", detail: "RER B ile Châtelet-Les Halles'e inip Metro 1/4/7/14 hatlarına ücretsiz aktarma yapabilirsiniz.", estimatedMinutes: 35, tip: "Çantanızı ve telefonunuzu kapı kenarında güvende tutun." }
      ],
      touristPasses: [
        { name: "Navigo Easy + Günlük Kart", durationText: "24 Saat", priceText: "12 € (Havalimanı hariç)", savingsNote: "Şehir içi metro/otobüs sınırsız. Havalimanı tek yön bileti 13 €'dur.", whereToBuy: "iPhone Apple Cüzdan / Bonjour RATP uygulaması" }
      ],
      transportOptions: [
        {
          mode: "Tren",
          providerName: "RATP / SNCF",
          routeLineName: "RER B → Metro 1 / 4 / 14",
          estimatedMinutes: 38,
          estimatedCostLocal: 13,
          currencyCode: "EUR",
          estimatedCostTRY: 495,
          transfersCount: 1,
          operatingHours: "04:56 - 23:56",
          luggageFriendliness: "Orta (yoğun saatlerde kalabalık)",
          boardingPoint: "Aéroport CDG 2 TGV / Terminal 3 İstasyonu",
          notes: "En hızlı ve güvenilir raylı ulaşım; şehir içi metro aktarması aynı bilete dahildir.",
          transitLegs: [
            { vehicleType: "train", lineCode: "RER B (Mavi)", fromStop: "Aéroport CDG 2 / Terminal 3", toStop: "Gare du Nord veya Châtelet-Les Halles", direction: "Robinson / Saint-Rémy-lès-Chevreuse yönü", durationMin: 32 },
            { vehicleType: "metro", lineCode: "Metro 1 (Sarı)", fromStop: "Châtelet", toStop: "Saint-Paul / Louvre-Rivoli / Concorde", direction: "Château de Vincennes veya La Défense yönü", durationMin: 6 }
          ],
          ticketGuide: {
            title: "Paris Havalimanı RER B + Metro Bileti",
            category: "Havalimanı Ulaşımı",
            city: "Paris",
            priceSummary: "13 € (~495 ₺) • Metro aktarması dahil",
            channels: [
              { type: "Resmi Mobil Uygulama", name: "Bonjour RATP / Apple Cüzdan", instructions: "iPhone'da Apple Cüzdan → '+' → Ulaşım Kartı → Fransa (Navigo) seçerek anında havalimanı bileti yükleyin.", url: "https://www.bonjour-ratp.fr" },
              { type: "Bilet Otomatı", name: "RATP Bilet Otomatları", instructions: "İngilizce dil seçip 'Airport Ticket' alın; temassız kart geçerlidir." }
            ],
            touristPasses: [],
            validationRules: "Bileti çıkış turnikesinden geçene kadar saklayın; kontrol sık yapılır.",
            insiderTips: ["Gece 00:00 sonrası RER B yerine N140 veya N143 numaralı Noctilien gece otobüsleri çalışır."]
          }
        },
        {
          mode: "Otobüs",
          providerName: "RATP Belediye Otobüsü",
          routeLineName: "Otobüs 350 / 351 (En Ekonomik)",
          estimatedMinutes: 75,
          estimatedCostLocal: 2.5,
          currencyCode: "EUR",
          estimatedCostTRY: 95,
          transfersCount: 0,
          operatingHours: "06:00 - 22:30",
          luggageFriendliness: "Orta (standart şehir otobüsü)",
          boardingPoint: "CDG Roissypole (Terminal 3 Otobüs İstasyonu)",
          notes: "En ucuz seçenek! 350 nolu otobüs Porte de la Chapelle'e, 351 nolu otobüs Nation meydanına gider.",
          transitLegs: [
            { vehicleType: "bus", lineCode: "Otobüs 350", fromStop: "Roissypole (CDG Terminal 3)", toStop: "Porte de la Chapelle (Metro 12)", direction: "Porte de la Chapelle yönü", durationMin: 65 },
            { vehicleType: "bus", lineCode: "Otobüs 351 (Alternatif)", fromStop: "Roissypole (CDG Terminal 3)", toStop: "Paris Nation (Metro 1, 2, 6, 9)", direction: "Nation yönü", durationMin: 75 }
          ],
          ticketGuide: {
            title: "RATP Otobüs 350 / 351 Bileti",
            category: "Havalimanı Ulaşımı",
            city: "Paris",
            priceSummary: "2 € - 2,50 € (~95 ₺)",
            channels: [
              { type: "Resmi Mobil Uygulama", name: "Bonjour RATP (Ticket Bus-Tram)", instructions: "Standart otobüs bileti 350 ve 351 hatlarında geçerlidir." }
            ],
            touristPasses: [],
            validationRules: "Ön kapıdan binip cihazda okutun.",
            insiderTips: ["Nation durağına giden 351 hattından doğrudan Metro 1'e aktarma yapabilirsiniz."]
          }
        },
        {
          mode: "Havalimanı Servisi",
          providerName: "RATP",
          routeLineName: "RoissyBus (CDG → Opéra)",
          estimatedMinutes: 65,
          estimatedCostLocal: 13,
          currencyCode: "EUR",
          estimatedCostTRY: 495,
          transfersCount: 0,
          operatingHours: "06:00 - 00:30",
          luggageFriendliness: "Yüksek",
          boardingPoint: "Tüm Terminaller RoissyBus Durağı",
          notes: "Doğrudan Paris Opéra meydanına gider; merdiven/aktarma derdi yoktur.",
          transitLegs: [
            { vehicleType: "bus", lineCode: "RoissyBus", fromStop: "CDG Terminal 1 / 2 / 3", toStop: "Paris Opéra (Rue Scribe)", direction: "Paris-Opéra (Direkt)", durationMin: 65 }
          ],
          ticketGuide: {
            title: "RoissyBus Bileti",
            category: "Havalimanı Ulaşımı",
            city: "Paris",
            priceSummary: "13 € (~495 ₺)",
            channels: [
              { type: "Resmi Mobil Uygulama", name: "Bonjour RATP", instructions: "Telefonunuza havalimanı otobüs bileti yükleyip okutabilirsiniz." },
              { type: "Bilet Otomatı", name: "Durak Otomatı", instructions: "RoissyBus durağındaki mavi otomatlardan kartla alınabilir." }
            ],
            touristPasses: [],
            validationRules: "Binişte cihazda okutun.",
            insiderTips: ["Opéra'dan Metro 3, 7, 8 ve 29/95 nolu otobüslere kolayca geçilir."]
          }
        },
        {
          mode: "Taksi",
          providerName: "Resmi Paris Taksi",
          routeLineName: "Sabit Tarife (Sağ / Sol Yaka)",
          estimatedMinutes: 48,
          estimatedCostLocal: 56,
          currencyCode: "EUR",
          estimatedCostTRY: 2130,
          transfersCount: 0,
          operatingHours: "7/24",
          luggageFriendliness: "Çok Yüksek",
          boardingPoint: "Resmi TAXI Çıkış Kapıları",
          notes: "Sağ Yaka (Rive Droite) 56 €, Sol Yaka (Rive Gauche) 65 € sabit tarifedir.",
          transitLegs: [
            { vehicleType: "taxi", lineCode: "Resmi Taksi (G7)", fromStop: "Terminal Resmi TAXI Sırası", toStop: "Konaklama Kapısı", direction: "Sağ Yaka 56 € / Sol Yaka 65 € Sabit", durationMin: 48 }
          ],
          ticketGuide: {
            title: "Paris Resmi Havalimanı Taksisi",
            category: "Havalimanı Ulaşımı",
            city: "Paris",
            priceSummary: "56 € - 65 € (~2.130 ₺)",
            channels: [
              { type: "Fiziksel Gişe", name: "Resmi Taksi Sırası", instructions: "Sadece terminal dışındaki resmi 'TAXI' tabelalı sıradan binin." },
              { type: "Resmi Mobil Uygulama", name: "G7 Taxi", instructions: "Paris'in resmi taksi uygulamasıdır.", url: "https://www.g7.fr" }
            ],
            touristPasses: [],
            validationRules: "Bagaj için ekstra ücret yoktur.",
            insiderTips: ["3-4 kişi için ekonomik ve rahattır."]
          }
        }
      ]
    },
    tokyo: {
      airportName: "Tokyo Haneda Havalimanı",
      airportCode: "HND",
      city: "Tokyo",
      country: "Japonya",
      currencyCode: "JPY",
      summary: "Haneda'dan merkeze Tokyo Monorail + JR Yamanote (JY) veya Keikyu Airport Line + Toei Asakusa (A) hatlarıyla 25-35 dakikada ulaşılır.",
      steps: [
        { stepNumber: 1, title: "Visit Japan Web QR & Pasaport", detail: "Uçuş öncesi doldurduğunuz Visit Japan Web QR kodunu pasaport ve gümrükte okutun.", estimatedMinutes: 25, tip: "QR kodun ekran görüntüsünü çevrimdışı saklayın." },
        { stepNumber: 2, title: "Apple Cüzdan'a Suica Ekleme", detail: "iPhone → Cüzdan → '+' → Ulaşım Kartı → Japonya → Suica seçip Apple Pay ile 2.000-3.000 JPY yükleyin.", estimatedMinutes: 3, tip: "Fiziksel kart aramanıza hiç gerek kalmaz!" },
        { stepNumber: 3, title: "Tren / Monorail Binişi", detail: "Terminal 3 alt katından Tokyo Monorail (Hamamatsucho yönü) veya Keikyu Line (Shinagawa yönü) peronuna inin.", estimatedMinutes: 6, tip: "Tabelalar İngilizce ve hat kodludur (JY, A, KK)." }
      ],
      touristPasses: [
        { name: "Tokyo Subway Ticket (24/48/72 Saat)", durationText: "72 Saat", priceText: "1.500 ¥ (~350 ₺)", savingsNote: "Tokyo Metro + Toei hatlarında sınırsız yolculuk.", whereToBuy: "Haneda Terminal 3 Turist Danışma veya Klook" }
      ],
      transportOptions: [
        {
          mode: "Tren",
          providerName: "Tokyo Monorail + JR East",
          routeLineName: "Tokyo Monorail (MO) → JR Yamanote (JY)",
          estimatedMinutes: 34,
          estimatedCostLocal: 730,
          currencyCode: "JPY",
          estimatedCostTRY: 170,
          transfersCount: 1,
          operatingHours: "05:11 - 00:05",
          luggageFriendliness: "Yüksek",
          boardingPoint: "Terminal 3, 2. Kat Monorail Girişi",
          notes: "En hızlı ve manzaralı seçenek; Hamamatsucho'da yeşil JR Yamanote (JY) hattına geçilir.",
          transitLegs: [
            { vehicleType: "train", lineCode: "Tokyo Monorail (MO)", fromStop: "Haneda Airport Terminal 3 (MO08)", toStop: "Hamamatsucho (MO01)", direction: "Haneda Express — Hamamatsucho yönü", durationMin: 14 },
            { vehicleType: "train", lineCode: "JR Yamanote (JY)", fromStop: "Hamamatsucho (JY28)", toStop: "Shibuya (JY20) / Shinjuku (JY17) / Tokyo (JY01)", direction: "Saat yönü (Shibuya/Shinjuku) veya tersi (Tokyo)", durationMin: 20 }
          ],
          ticketGuide: {
            title: "Tokyo Monorail + JR Yamanote (Suica)",
            category: "Havalimanı Ulaşımı",
            city: "Tokyo",
            priceSummary: "520 ¥ + 210 ¥ = 730 ¥ (~170 ₺)",
            channels: [
              { type: "Temassız Kart / Apple Pay", name: "iPhone Apple Cüzdan (Suica / PASMO)", instructions: "Telefonu turnikeye yaklaştırın; Express Transit ile anında geçersiniz." },
              { type: "Bilet Otomatı", name: "Monorail Bilet Otomatı", instructions: "İngilizce menüden tek yön bilet alabilirsiniz." }
            ],
            touristPasses: [],
            validationRules: "Hem girişte hem çıkışta aynı kartı/telefonu okutun.",
            insiderTips: ["Japonya'da Suica/PASMO market ve içecek otomatlarında da geçer."]
          }
        },
        {
          mode: "Metro",
          providerName: "Keikyu + Toei Subway",
          routeLineName: "Keikyu Line (KK) → Asakusa Metro (A)",
          estimatedMinutes: 32,
          estimatedCostLocal: 580,
          currencyCode: "JPY",
          estimatedCostTRY: 135,
          transfersCount: 0,
          operatingHours: "05:26 - 23:48",
          luggageFriendliness: "Yüksek",
          boardingPoint: "Terminal 3, B2 Katı Keikyu Peronu",
          notes: "Ginza, Shimbashi ve Asakusa bölgelerine aktarmasız (bazı seferler doğrudan Asakusa Metro hattına devam eder).",
          transitLegs: [
            { vehicleType: "train", lineCode: "Keikyu Airport (KK)", fromStop: "Haneda Terminal 3 (KK16)", toStop: "Shinagawa (KK01) → Higashi-Ginza (A11)", direction: "Airport Rapid Limited Express (Asakusa/Narita yönü)", durationMin: 32 }
          ],
          ticketGuide: {
            title: "Keikyu Airport Line Bileti",
            category: "Havalimanı Ulaşımı",
            city: "Tokyo",
            priceSummary: "330 ¥ - 580 ¥ (~135 ₺)",
            channels: [
              { type: "Temassız Kart / Apple Pay", name: "Apple Cüzdan Suica", instructions: "Turnikeye telefonunuzu okutmanız yeterli." }
            ],
            touristPasses: [],
            validationRules: "Giriş ve çıkışta okutun.",
            insiderTips: ["Ginza ve Asakusa otelleri için en ekonomik ve direkt hattır."]
          }
        },
        {
          mode: "Havalimanı Servisi",
          providerName: "Airport Limousine Bus",
          routeLineName: "Limousine Bus — Peron 3/4 (Shinjuku/Shibuya)",
          estimatedMinutes: 45,
          estimatedCostLocal: 1400,
          currencyCode: "JPY",
          estimatedCostTRY: 325,
          transfersCount: 0,
          operatingHours: "06:00 - 00:20",
          luggageFriendliness: "Çok Yüksek (valizleri görevliler yerleştirir)",
          boardingPoint: "Terminal 3 Geliş Katı Otobüs Peronu 3 / 4",
          notes: "Büyük valizlerle doğrudan Busta Shinjuku veya Shibuya istasyonu önüne gider.",
          transitLegs: [
            { vehicleType: "bus", lineCode: "Limousine Bus #3", fromStop: "Haneda Terminal 3 — Peron 3", toStop: "Shinjuku Expressway Bus Terminal (Busta)", direction: "Shinjuku Station West / Busta Shinjuku", durationMin: 45 }
          ],
          ticketGuide: {
            title: "Limousine Bus Bileti",
            category: "Havalimanı Ulaşımı",
            city: "Tokyo",
            priceSummary: "1.400 ¥ (~325 ₺)",
            channels: [
              { type: "Fiziksel Gişe", name: "Turuncu Limousine Bus Gişesi", instructions: "Geliş salonundan çıkınca hemen karşınızda; kredi kartı geçerlidir." }
            ],
            touristPasses: [],
            validationRules: "Biletteki saat ve peron numarasını takip edin.",
            insiderTips: ["Aktarma yapmadan otel yakınına gitmek isteyenler için en konforlu seçenektir."]
          }
        },
        {
          mode: "Taksi",
          providerName: "Tokyo Resmi Taksi / GO App",
          routeLineName: "Sabit Bölge Tarifesi",
          estimatedMinutes: 35,
          estimatedCostLocal: 8500,
          currencyCode: "JPY",
          estimatedCostTRY: 1980,
          transfersCount: 0,
          operatingHours: "7/24",
          luggageFriendliness: "Çok Yüksek",
          boardingPoint: "Terminal 3 Taksi Durağı",
          notes: "Arka kapılar şoför tarafından otomatik açılıp kapanır; elinizle kapatmayın.",
          transitLegs: [
            { vehicleType: "taxi", lineCode: "GO Taxi / Resmi Taksi", fromStop: "Terminal 3 Taksi Durağı", toStop: "Konaklama Kapısı", direction: "Sabit Bölge Tarifesi", durationMin: 35 }
          ],
          ticketGuide: {
            title: "Tokyo Havalimanı Taksisi",
            category: "Havalimanı Ulaşımı",
            city: "Tokyo",
            priceSummary: "7.500 - 9.500 ¥ (~1.980 ₺)",
            channels: [
              { type: "Resmi Mobil Uygulama", name: "GO / Uber Japan", instructions: "Uygulamadan çağırabilir veya duraktan binebilirsiniz. Kredi kartı ve Suica geçer." }
            ],
            touristPasses: [],
            validationRules: "Japonya'da takside bahşiş verilmez.",
            insiderTips: ["Otel adresini Japonca yazısıyla şoföre göstermek çok hızlandırır."]
          }
        }
      ]
    },
    londra: {
      airportName: "Londra Heathrow Havalimanı",
      airportCode: "LHR",
      city: "Londra",
      country: "Birleşik Krallık",
      currencyCode: "GBP",
      summary: "Heathrow'dan merkeze en dengeli hat Elizabeth Line (Mor Hat), en ekonomik metro ise Piccadilly Line (Lacivert Hat)'tır. Tüm turnikelerde doğrudan Apple Pay / temassız kart geçer.",
      steps: [
        { stepNumber: 1, title: "Pasaport ve Bagaj", detail: "Terminal 2, 3, 4 veya 5'ten çıkışta 'Underground / Elizabeth Line' tabelalarını izleyin.", estimatedMinutes: 35, tip: "UK Border görevlisine kalacağınız otel adresini göstermeye hazır olun." },
        { stepNumber: 2, title: "Bilet Almadan Temassız Geçiş", detail: "Oyster kart almanıza gerek yoktur; iPhone Apple Pay veya temassız kredi kartınız günlük ücret tavanıyla otomatik en ucuz tarifeyi uygular.", estimatedMinutes: 2, tip: "Giriş ve çıkışta hep AYNI kartı/cihazı okutun." },
        { stepNumber: 3, title: "Hatta Biniş", detail: "Paddington, Bond Street, Tottenham Court Road (Soho) için Elizabeth Line; Piccadilly Circus, Leicester Sq için Piccadilly Line kullanın.", estimatedMinutes: 40, tip: "Gece 00:00 sonrası N9 numaralı kırmızı gece otobüsü çalışır." }
      ],
      touristPasses: [
        { name: "Temassız Kart / Apple Pay Günlük Tavan", durationText: "Günlük Otomatik", priceText: "8,50 £ (Zone 1-2 tavan)", savingsNote: "Aynı kartla gün boyu ne kadar binerseniz binin tavan ücreti aşmaz.", whereToBuy: "Doğrudan turnikede Apple Pay / Temassız Kart" }
      ],
      transportOptions: [
        {
          mode: "Tren",
          providerName: "TfL",
          routeLineName: "Elizabeth Line (Mor Hat)",
          estimatedMinutes: 32,
          estimatedCostLocal: 13.3,
          currencyCode: "GBP",
          estimatedCostTRY: 615,
          transfersCount: 0,
          operatingHours: "05:12 - 23:57",
          luggageFriendliness: "Çok Yüksek (geniş klimalı vagonlar)",
          boardingPoint: "Heathrow Terminals 2&3 / T4 / T5 Elizabeth Line",
          notes: "Soho, Oxford Street (Bond St / Tottenham Court Rd) ve Liverpool Street'e aktarmasız ve çok hızlı gider.",
          transitLegs: [
            { vehicleType: "train", lineCode: "Elizabeth Line", fromStop: "Heathrow T2&3 / T5", toStop: "Paddington / Bond Street / Tottenham Court Rd", direction: "Abbey Wood / Shenfield yönü", durationMin: 32 }
          ],
          ticketGuide: {
            title: "Elizabeth Line Temassız Geçiş",
            category: "Havalimanı Ulaşımı",
            city: "Londra",
            priceSummary: "13,30 £ (~615 ₺)",
            channels: [
              { type: "Temassız Kart / Apple Pay", name: "TfL Contactless", instructions: "Bilet almadan doğrudan telefonunuzu sarı okuyucuya dokundurun." }
            ],
            touristPasses: [],
            validationRules: "Hem girişte hem çıkışta aynı kartı okutun.",
            insiderTips: ["Heathrow Express'in yarı fiyatına neredeyse aynı konforla merkezin tam içine iner."]
          }
        },
        {
          mode: "Metro",
          providerName: "London Underground",
          routeLineName: "Piccadilly Line (Lacivert Hat)",
          estimatedMinutes: 52,
          estimatedCostLocal: 5.6,
          currencyCode: "GBP",
          estimatedCostTRY: 260,
          transfersCount: 0,
          operatingHours: "05:02 - 23:45 (Cuma-Cmt 24 saat)",
          luggageFriendliness: "Orta",
          boardingPoint: "Heathrow Underground İstasyonu",
          notes: "Londra merkeze (South Kensington, Knightsbridge, Piccadilly Circus, Covent Garden) en ucuz raylı seçenek.",
          transitLegs: [
            { vehicleType: "metro", lineCode: "Piccadilly Line", fromStop: "Heathrow T2&3 / T4 / T5", toStop: "South Kensington / Piccadilly Circus / Covent Garden", direction: "Cockfosters (Eastbound) yönü", durationMin: 52 }
          ],
          ticketGuide: {
            title: "Piccadilly Line Metro",
            category: "Havalimanı Ulaşımı",
            city: "Londra",
            priceSummary: "5,60 £ (~260 ₺)",
            channels: [
              { type: "Temassız Kart / Apple Pay", name: "TfL Contactless", instructions: "Turnikede doğrudan Apple Pay veya temassız kart okutun." }
            ],
            touristPasses: [],
            validationRules: "Giriş ve çıkışta okutun.",
            insiderTips: ["Cuma ve Cumartesi geceleri 24 saat (Night Tube) çalışır."]
          }
        },
        {
          mode: "Otobüs",
          providerName: "TfL / National Express",
          routeLineName: "Gece Otobüsü N9 / National Express A10",
          estimatedMinutes: 65,
          estimatedCostLocal: 1.75,
          currencyCode: "GBP",
          estimatedCostTRY: 80,
          transfersCount: 0,
          operatingHours: "N9: 23:45 - 05:30 • National Express: 24 Saat",
          luggageFriendliness: "Orta (N9) / Yüksek (National Express)",
          boardingPoint: "Heathrow Central Bus Station (Peron 14-19)",
          notes: "Gece uçuşunda N9 numaralı kırmızı çift katlı otobüs sadece 1,75 £'a doğrudan Trafalgar Square / Aldwych'e gider!",
          transitLegs: [
            { vehicleType: "bus", lineCode: "Otobüs N9 (Gece)", fromStop: "Heathrow Central Bus Station", toStop: "Kensington / Hyde Park / Trafalgar Square", direction: "Aldwych yönü", durationMin: 65 }
          ],
          ticketGuide: {
            title: "Londra Otobüs N9 (Gece) / 105 / 111",
            category: "Havalimanı Ulaşımı",
            city: "Londra",
            priceSummary: "1,75 £ (~80 ₺) — 1 saat içinde sınırsız otobüs aktarması",
            channels: [
              { type: "Temassız Kart / Apple Pay", name: "Otobüs İçi Sarı Okuyucu", instructions: "Londra otobüslerinde nakit geçmez; yalnızca Apple Pay veya temassız kart okutulur." }
            ],
            touristPasses: [],
            validationRules: "Sadece binişte okutun (otobüste inerken okutulmaz).",
            insiderTips: ["Gündüz Victoria Coach Station için National Express otobüsü (~7-10 £) tercih edilebilir."]
          }
        }
      ]
    },
    barselona: {
      airportName: "Barselona El Prat Havalimanı",
      airportCode: "BCN",
      city: "Barselona",
      country: "İspanya",
      currencyCode: "EUR",
      summary: "Barselona merkeze (Plaça Catalunya) en pratik seçenek Aerobús A1 (T1) veya A2 (T2), en ucuz seçenek ise 46 numaralı belediye otobüsüdür.",
      steps: [
        { stepNumber: 1, title: "Terminal Kontrolü (T1 / T2)", detail: "Türk Hava Yolları ve Pegasus genellikle Terminal 1'e iner. T1 çıkışında mavi Aerobús A1 ve TMB 46 durakları hemen alt kattadır.", estimatedMinutes: 25, tip: "A1 sadece Terminal 1'den, A2 sadece Terminal 2'den kalkar." },
        { stepNumber: 2, title: "Bilet Seçimi (T-Casual Kart)", detail: "Şehir içinde 10 binişlik T-Casual kart (12,15 €) 46 nolu otobüste ve R2 Nord treninde geçer; ancak Metro L9 Sud havalimanı durağında ayrıca havalimanı bileti gerekir.", estimatedMinutes: 5, tip: "T-Casual kartı T2 tren istasyonu veya metro otomatlarından alabilirsiniz." }
      ],
      touristPasses: [
        { name: "Hola Barcelona (48/72/96 Saat)", durationText: "72 Saat", priceText: "25,50 €", savingsNote: "Havalimanı Metro L9 Sud dahil tüm şehir içi metro, otobüs ve tramvay sınırsız.", whereToBuy: "TMB Metro otomatları veya holabarcelona.com" }
      ],
      transportOptions: [
        {
          mode: "Havalimanı Servisi",
          providerName: "Aerobús",
          routeLineName: "Aerobús A1 (T1) / A2 (T2)",
          estimatedMinutes: 35,
          estimatedCostLocal: 7.25,
          currencyCode: "EUR",
          estimatedCostTRY: 275,
          transfersCount: 0,
          operatingHours: "7/24 (5-10 dakikada bir)",
          luggageFriendliness: "Çok Yüksek",
          boardingPoint: "T1 Geliş Katı (A1) / T2B-C (A2)",
          notes: "7/24 çalışır; Plaça Espanya, Gran Via ve Plaça Catalunya'ya doğrudan gider.",
          transitLegs: [
            { vehicleType: "bus", lineCode: "Aerobús A1 / A2", fromStop: "BCN Terminal 1 (A1) / Terminal 2 (A2)", toStop: "Plaça Espanya → Plaça Catalunya", direction: "Plaça Catalunya (Merkez)", durationMin: 35 }
          ],
          ticketGuide: {
            title: "Aerobús A1 / A2 Bileti",
            category: "Havalimanı Ulaşımı",
            city: "Barselona",
            priceSummary: "7,25 € (~275 ₺) • Gidiş-Dönüş 12,50 €",
            channels: [
              { type: "Bilet Otomatı", name: "Durak Mavi Otomatları", instructions: "Durak başındaki otomatlardan veya otobüs içi kart okuyucudan alınabilir." },
              { type: "Resmi Web Sitesi", name: "aerobusbarcelona.es", instructions: "QR biletle anında biniş.", url: "https://aerobusbarcelona.es" }
            ],
            touristPasses: [],
            validationRules: "Binişte QR kodu okutun.",
            insiderTips: ["Gidiş-dönüş (12,50 €) alırsanız dönüşünüzde 90 güne kadar geçerlidir."]
          }
        },
        {
          mode: "Otobüs",
          providerName: "TMB Belediye Otobüsü",
          routeLineName: "Otobüs 46 (Gündüz) / N17-N18 (Gece)",
          estimatedMinutes: 45,
          estimatedCostLocal: 2.55,
          currencyCode: "EUR",
          estimatedCostTRY: 97,
          transfersCount: 0,
          operatingHours: "46: 04:50 - 23:50 • N17/N18: 22:00 - 05:00",
          luggageFriendliness: "Orta",
          boardingPoint: "T1 ve T2 Belediye Otobüs Durağı",
          notes: "En ucuz seçenek! 46 nolu otobüs Plaça Espanya'ya gider; gece N17 (T1) ve N18 (T1+T2) doğrudan Plaça Catalunya'ya gider.",
          transitLegs: [
            { vehicleType: "bus", lineCode: "Otobüs 46", fromStop: "BCN Terminal 1 / Terminal 2", toStop: "Plaça Espanya (Metro L1 / L3)", direction: "Pl. Espanya yönü", durationMin: 40 },
            { vehicleType: "bus", lineCode: "Otobüs N17 / N18", fromStop: "BCN Terminal 1 / 2 (Gece)", toStop: "Plaça Catalunya", direction: "Ronda Universitat / Pl. Catalunya", durationMin: 45 }
          ],
          ticketGuide: {
            title: "TMB Otobüs 46 & Gece N17/N18",
            category: "Havalimanı Ulaşımı",
            city: "Barselona",
            priceSummary: "2,55 € (~97 ₺) • T-Casual ile 1,21 €",
            channels: [
              { type: "Temassız Kart / Apple Pay", name: "Otobüs İçi Temassız Ödeme", instructions: "Şoför yanındaki okuyucudan Apple Pay / temassız kartla tek biniş ödeyebilirsiniz." }
            ],
            touristPasses: [],
            validationRules: "Binişte kartınızı okutun.",
            insiderTips: ["T-Casual kartınız varsa 46 ve N17/N18 otobüslerinde sadece 1,21 €'ya gelir."]
          }
        },
        {
          mode: "Metro",
          providerName: "TMB Metro",
          routeLineName: "Metro L9 Sud (Turuncu) → L1 / L3 / L5",
          estimatedMinutes: 42,
          estimatedCostLocal: 5.5,
          currencyCode: "EUR",
          estimatedCostTRY: 210,
          transfersCount: 1,
          operatingHours: "05:00 - 00:00 (Cmt 24 saat)",
          luggageFriendliness: "Yüksek",
          boardingPoint: "T1 ve T2 Alt Kat Metro Girişi",
          notes: "Trafikten etkilenmez; Collblanc durağından L5 (Sagrada Familia yönü) veya Torrassa'dan L1 (Catalunya yönü) aktarması yapılır.",
          transitLegs: [
            { vehicleType: "metro", lineCode: "Metro L9 Sud", fromStop: "Aeroport T1 / T2", toStop: "Torrassa (L1) veya Collblanc (L5)", direction: "Zona Universitària yönü", durationMin: 26 },
            { vehicleType: "metro", lineCode: "Metro L1 / L5", fromStop: "Torrassa / Collblanc", toStop: "Plaça Catalunya (L1) / Sagrada Família (L5)", direction: "Fondo (L1) veya Vall d'Hebron (L5)", durationMin: 16 }
          ],
          ticketGuide: {
            title: "Barselona Metro L9 Sud Havalimanı Bileti",
            category: "Havalimanı Ulaşımı",
            city: "Barselona",
            priceSummary: "5,50 € (~210 ₺) • Hola Barcelona kartıyla ücretsiz",
            channels: [
              { type: "Bilet Otomatı", name: "TMB Metro Otomatı", instructions: "'Airport Ticket (Billete Aeropuerto)' veya 'Hola Barcelona' seçin (Not: T-Casual L9 havalimanı durağında geçmez)." }
            ],
            touristPasses: [],
            validationRules: "Bileti çıkış turnikesine kadar saklayın.",
            insiderTips: ["Hola Barcelona kartı alacaksanız L9 Sud dahil olduğu için çok avantajlıdır."]
          }
        }
      ]
    },
    berlin: {
      airportName: "Berlin Brandenburg Havalimanı",
      airportCode: "BER",
      city: "Berlin",
      country: "Almanya",
      currencyCode: "EUR",
      summary: "BER'den Berlin merkeze en hızlı tren FEX (Flughafen-Express), RE8 ve RB23'tür. S-Bahn S9 direkt Alexanderplatz ve Zoologischer Garten'a gider. Tümünde tek ABC bileti (4,40 €) geçerlidir!",
      steps: [
        { stepNumber: 1, title: "Tren İstasyonuna İniş", detail: "Terminal 1 geliş katından 'Bahn / Trains' tabelalarını izleyerek doğrudan alt kattaki istasyona inin.", estimatedMinutes: 15, tip: "Bilette mutlaka 'Berlin ABC' bölgesini seçin (AB havalimanını kapsamaz!)." },
        { stepNumber: 2, title: "Bilet Alımı (BVG / Jelbi)", detail: "BVG Tickets uygulamasından veya kırmızı/sarı otomatlardan 4,40 €'ya Berlin ABC tek bilet (2 saat aktarmalı) alın.", estimatedMinutes: 4, tip: "Kağıt bilet alırsanız perondaki küçük kırmızı/sarı kutuda mutlaka damgalatın!" }
      ],
      touristPasses: [
        { name: "Berlin ABC 24 Saat Kartı", durationText: "24 Saat", priceText: "11,40 €", savingsNote: "Havalimanı treni (FEX/RE8/S9) + tüm metro, tramvay ve otobüsler dahil.", whereToBuy: "BVG Tickets uygulaması veya istasyon otomatı" }
      ],
      transportOptions: [
        {
          mode: "Tren",
          providerName: "Deutsche Bahn / VBB",
          routeLineName: "FEX / RE8 / RB23 (Ekspres Bölgesel Tren)",
          estimatedMinutes: 28,
          estimatedCostLocal: 4.4,
          currencyCode: "EUR",
          estimatedCostTRY: 168,
          transfersCount: 0,
          operatingHours: "7/24 (15-20 dakikada bir)",
          luggageFriendliness: "Çok Yüksek",
          boardingPoint: "Flughafen BER İstasyonu, Peron 1-4",
          notes: "Aynı 4,40 € ABC biletiyle hem hızlı FEX/RE8/RB23 trenlerine hem de şehir içi metro/otobüslere binebilirsiniz!",
          transitLegs: [
            { vehicleType: "train", lineCode: "FEX / RE8 / RB23", fromStop: "Flughafen BER (Terminal 1-2)", toStop: "Ostkreuz → Alexanderplatz → Berlin Hauptbahnhof", direction: "Berlin Hbf / Charlottenburg yönü", durationMin: 28 }
          ],
          ticketGuide: {
            title: "VBB Berlin ABC Tek Bilet (FEX / RE8 / S9)",
            category: "Havalimanı Ulaşımı",
            city: "Berlin",
            priceSummary: "4,40 € (~168 ₺) • 2 saat tüm otobüs/metro aktarması dahil",
            channels: [
              { type: "Resmi Mobil Uygulama", name: "BVG Tickets / DB Navigator", instructions: "'Single Ticket Berlin ABC' seçip Apple Pay ile saniyeler içinde alın." },
              { type: "Bilet Otomatı", name: "BVG / DB Otomatları", instructions: "İngilizce dil seçip 'Berlin ABC' seçin. Kağıt bileti peronda damgalatmayı unutmayın!" }
            ],
            touristPasses: [],
            validationRules: "Berlin'de turnike yoktur; ancak sivil bilet kontrolörleri sık gezer (ceza 60 €).",
            insiderTips: ["RE8 ve RB23 doğrudan Alexanderplatz ve Friedrichstraße'den geçer."]
          }
        },
        {
          mode: "Metro",
          providerName: "S-Bahn Berlin",
          routeLineName: "S-Bahn S9 / S45 + U-Bahn",
          estimatedMinutes: 46,
          estimatedCostLocal: 4.4,
          currencyCode: "EUR",
          estimatedCostTRY: 168,
          transfersCount: 0,
          operatingHours: "04:00 - 01:30 (Hafta sonu 24 saat)",
          luggageFriendliness: "Yüksek",
          boardingPoint: "Flughafen BER İstasyonu, Peron 5-6",
          notes: "S9 hattı aktarmasız Ostbahnhof, Alexanderplatz, Friedrichstraße ve Zoologischer Garten'a gider.",
          transitLegs: [
            { vehicleType: "metro", lineCode: "S-Bahn S9", fromStop: "Flughafen BER (T1-2)", toStop: "Alexanderplatz / Hauptbahnhof / Zoo", direction: "Spandau yönü", durationMin: 46 },
            { vehicleType: "metro", lineCode: "S-Bahn S45 (Güney)", fromStop: "Flughafen BER (T1-2)", toStop: "Südkreuz (Ringbahn S41/S42)", direction: "Südkreuz yönü", durationMin: 35 }
          ],
          ticketGuide: {
            title: "Berlin ABC Bilet (S9 / S45)",
            category: "Havalimanı Ulaşımı",
            city: "Berlin",
            priceSummary: "4,40 € (~168 ₺)",
            channels: [
              { type: "Resmi Mobil Uygulama", name: "BVG Tickets", instructions: "Dijital ABC bileti doğrudan geçerlidir." }
            ],
            touristPasses: [],
            validationRules: "Kağıt bileti mutlaka damgalatın.",
            insiderTips: ["Kreuzberg veya Neukölln için S45 + U7/U8 veya X7 otobüsü çok hızlıdır."]
          }
        },
        {
          mode: "Otobüs",
          providerName: "BVG",
          routeLineName: "Otobüs X7 / X71 → Metro U7",
          estimatedMinutes: 48,
          estimatedCostLocal: 4.4,
          currencyCode: "EUR",
          estimatedCostTRY: 168,
          transfersCount: 1,
          operatingHours: "04:30 - 00:45 (Gece: N7 / N60)",
          luggageFriendliness: "Orta",
          boardingPoint: "Terminal 1 Otobüs Durağı A6-A7",
          notes: "X7 ve X71 ekspres otobüsleri 15 dk'da U7 Rudow metro durağına götürür (Neukölln/Kreuzberg/Charlottenburg için ideal).",
          transitLegs: [
            { vehicleType: "bus", lineCode: "Otobüs X7 / X71", fromStop: "BER Terminal 1 (Peron A6)", toStop: "U Rudow", direction: "U Rudow / Alt-Mariendorf yönü", durationMin: 16 },
            { vehicleType: "metro", lineCode: "Metro U7 (Açık Mavi)", fromStop: "U Rudow", toStop: "Hermannplatz / Yorckstraße / Fehrbelliner Platz", direction: "Rathaus Spandau yönü", durationMin: 32 }
          ],
          ticketGuide: {
            title: "BVG Otobüs X7/X71 + U7 (ABC Bilet)",
            category: "Havalimanı Ulaşımı",
            city: "Berlin",
            priceSummary: "4,40 € (~168 ₺)",
            channels: [
              { type: "Resmi Mobil Uygulama", name: "BVG Tickets", instructions: "Otobüs şoförüne gösterip ön kapıdan binin." }
            ],
            touristPasses: [],
            validationRules: "Gece saatlerinde X7 yerine N7 gece otobüsü doğrudan şehre gider.",
            insiderTips: ["Neukölln ve Kreuzberg'de kalıyorsanız en kısa rotadır."]
          }
        }
      ]
    }
  },

  routes: {
    roma: {
      city: "Roma",
      country: "İtalya",
      title: "Roma Klasik Tarih & Lezzet Rotası (1. Gün)",
      dayNumber: 1,
      overview: "Antik Kolezyum'dan başlayıp tarihi meydanlar, sokak lezzetleri ve gün batımında Navona'ya uzanan, yürüyerek rahatça gezilebilecek verimli rota.",
      estimatedWalkingKm: 5.8,
      stops: [
        {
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
          transitTipFromPrevious: "Başlangıç noktası (Metro B 'Colosseo' çıkışı)",
          ticketGuide: {
            title: "Kolezyum + Roma Forumu + Palatino Kombine",
            category: "Tarihi Alan & Müze",
            city: "Roma",
            priceSummary: "18 € (~685 ₺) • 24 Saat Geçerli",
            channels: [
              { type: "Resmi Web Sitesi", name: "ticketing.colosseo.it", instructions: "Biletler 30 gün önce saatlik kontenjanla açılır. Pasaporttaki ad-soyad ile birebir aynı girin.", url: "https://ticketing.colosseo.it" },
              { type: "Fiziksel Gişe", name: "Piazza del Colosseo Gişesi", instructions: "Aynı gün sınırlı bilet satılır; 08:15 öncesi sırada olun." }
            ],
            touristPasses: [
              { name: "Roma Pass 48/72 Saat", durationText: "48/72 Saat", priceText: "36,50 € / 58,50 €", savingsNote: "Kolezyum dahildir ancak online saat rezervasyonu gerekir.", whereToBuy: "romapass.it" }
            ],
            validationRules: "Girişte pasaport veya kimlik kontrolü zorunludur.",
            insiderTips: ["Sokaktaki yüksek fiyatlı tur satıcılarından bilet almayın."]
          }
        },
        {
          orderIndex: 2,
          name: "Roma Forumu ve Palatino",
          localName: "Foro Romano",
          category: "Arkeolojik Alan",
          shortDescription: "İmparatorluğun kalbi olan antik tapınaklar ve senato kalıntıları. Kolezyum biletiyle giriş yapılır.",
          visitDurationMinutes: 75,
          recommendedTimeSlot: "10:45 - 12:00",
          latitude: 41.8925,
          longitude: 12.4853,
          address: "Via della Salara Vecchia, 5/6",
          transitTipFromPrevious: "Kolezyum'dan 4 dk yürüyüş",
          ticketGuide: null
        },
        {
          orderIndex: 3,
          name: "Trevi Çeşmesi",
          localName: "Fontana di Trevi",
          category: "Meydan & Anıt",
          shortDescription: "Barok sanatın en ünlü çeşmesi. Çevresinde geleneksel dondurmacılar ve espresso barları yer alır.",
          visitDurationMinutes: 40,
          recommendedTimeSlot: "13:30 - 14:10",
          latitude: 41.9009,
          longitude: 12.4833,
          address: "Piazza di Trevi",
          transitTipFromPrevious: "14 dk yürüyüş",
          ticketGuide: null
        },
        {
          orderIndex: 4,
          name: "Pantheon",
          localName: "Pantheon",
          category: "Tarihi Yapı",
          shortDescription: "2000 yıllık devasa kubbesiyle benzersiz mimarlık eseri.",
          visitDurationMinutes: 50,
          recommendedTimeSlot: "14:30 - 15:20",
          latitude: 41.8986,
          longitude: 12.4769,
          address: "Piazza della Rotonda",
          transitTipFromPrevious: "Trevi'den 8 dk yürüyüş",
          ticketGuide: {
            title: "Pantheon Giriş Bileti",
            category: "Tarihi Yapı",
            city: "Roma",
            priceSummary: "5 € (~190 ₺)",
            channels: [
              { type: "Resmi Web Sitesi", name: "Musei Italiani Portalı", instructions: "Online saat seçerek sıra beklemeden girebilirsiniz.", url: "https://portale.museiitaliani.it" },
              { type: "Fiziksel Gişe", name: "Meydan Gişesi", instructions: "Nakit sırası genelde kart sırasından hızlı ilerler." }
            ],
            touristPasses: [],
            validationRules: "Omuz ve dizleri örten kıyafet kuralına uyun.",
            insiderTips: ["Güneş tepedeyken kubbedeki açıklıktan inen ışık harika görünür."]
          }
        },
        {
          orderIndex: 5,
          name: "Navona Meydanı",
          localName: "Piazza Navona",
          category: "Meydan",
          shortDescription: "Bernini'nin Dört Nehir Çeşmesi, sokak sanatçıları ve akşam yemeği için harika ara sokak restoranları.",
          visitDurationMinutes: 60,
          recommendedTimeSlot: "16:00 - 17:00",
          latitude: 41.8992,
          longitude: 12.4731,
          address: "Piazza Navona",
          transitTipFromPrevious: "Pantheon'dan 5 dk yürüyüş",
          ticketGuide: null
        }
      ],
      restaurants: [
        {
          name: "La Taverna dei Fori Imperiali",
          nearStopName: "Roma Forumu",
          cuisineType: "Geleneksel Roma Mutfağı",
          budgetTier: "Orta (₺₺)",
          tasteTags: ["Yerel Klasik", "Vejetaryen"],
          openingHours: "12:30 - 15:00, 19:30 - 22:30",
          priceRangeText: "20 - 32 € / kişi",
          signatureDishes: ["Cacio e Pepe", "Burrata'lı Ravioli", "Ev Yapımı Tiramisu"],
          address: "Via della Madonna dei Monti, 9",
          latitude: 41.8943,
          longitude: 12.4889,
          reservationTip: "Öğle ve akşam için 1 gün önce rezervasyon önerilir."
        },
        {
          name: "Supplizio",
          nearStopName: "Navona Meydanı",
          cuisineType: "Roma Sokak Lezzetleri",
          budgetTier: "Ekonomik (₺)",
          tasteTags: ["Sokak Lezzeti", "Yerel Klasik", "Vejetaryen"],
          openingHours: "11:30 - 21:30",
          priceRangeText: "8 - 14 € / kişi",
          signatureDishes: ["Klasik Mozzarella'lı Supplì", "Cacio e Pepe Supplì", "Tramezzini"],
          address: "Via dei Banchi Vecchi, 143",
          latitude: 41.8976,
          longitude: 12.4682,
          reservationTip: "Rezervasyon gerekmez, hızlı öğle atıştırmalığı için harika."
        },
        {
          name: "Sant'Eustachio Il Caffè",
          nearStopName: "Pantheon",
          cuisineType: "Tarihi Kahve Evi",
          budgetTier: "Ekonomik (₺)",
          tasteTags: ["Kahve & Tatlı", "Helal Dostu", "Vejetaryen"],
          openingHours: "07:30 - 22:00",
          priceRangeText: "3 - 8 € / kişi",
          signatureDishes: ["Gran Caffè (Özel Köpüklü Espresso)", "Cappuccino", "Taze Cornetto"],
          address: "Piazza di S. Eustachio, 82",
          latitude: 41.8981,
          longitude: 12.4754,
          reservationTip: "Bar başında ayakta içmek masada oturmaktan daha ekonomiktir."
        },
        {
          name: "Ristorante Pierluigi",
          nearStopName: "Navona Meydanı",
          cuisineType: "Akdeniz & Deniz Ürünleri",
          budgetTier: "Üst Segment (₺₺₺)",
          tasteTags: ["Deniz Ürünleri", "Yerel Klasik"],
          openingHours: "12:00 - 15:00, 19:00 - 23:30",
          priceRangeText: "55 - 85 € / kişi",
          signatureDishes: ["Deniz Ürünlü Linguine", "Izgara Levrek", "Limonlu Sorbe"],
          address: "Piazza de' Ricci, 144",
          latitude: 41.8964,
          longitude: 12.4694,
          reservationTip: "Akşam yemeği için birkaç gün önceden online rezervasyon yapın."
        }
      ]
    },
    paris: {
      city: "Paris",
      country: "Fransa",
      title: "Paris Seine Kıyısı & İkonik Duraklar (1. Gün)",
      dayNumber: 1,
      overview: "Louvre'dan başlayıp Tuileries, Seine Nehri yürüyüşü ve gün batımında Eyfel Kulesi'ne uzanan kusursuz ilk gün rotası.",
      estimatedWalkingKm: 6.2,
      stops: [
        {
          orderIndex: 1,
          name: "Louvre Müzesi",
          localName: "Musée du Louvre",
          category: "Müze",
          shortDescription: "Dünyanın en büyük sanat müzesi; Mona Lisa ve Venüs heykeli için sabah ilk seans idealdir.",
          visitDurationMinutes: 150,
          recommendedTimeSlot: "09:00 - 11:30",
          latitude: 48.8606,
          longitude: 2.3376,
          address: "Rue de Rivoli, 75001 Paris",
          transitTipFromPrevious: "Başlangıç (Metro 1 'Palais Royal - Musée du Louvre')",
          ticketGuide: {
            title: "Louvre Müzesi Giriş Bileti",
            category: "Müze",
            city: "Paris",
            priceSummary: "22 € (~835 ₺)",
            channels: [
              { type: "Resmi Web Sitesi", name: "ticketlouvre.fr", instructions: "Online saatli bilet şarttır; Carrousel yeraltı girişi piramit sırasından daha hızlıdır.", url: "https://www.ticketlouvre.fr" }
            ],
            touristPasses: [
              { name: "Paris Museum Pass (2/4/6 Gün)", durationText: "48 Saat", priceText: "70 €", savingsNote: "Louvre, Orsay, Versay ve Zafer Takı dahil (online ücretsiz saat seçimi gerekir).", whereToBuy: "parismuseumpass.fr" }
            ],
            validationRules: "Saat aralığınızdan 15 dk önce sırada olun.",
            insiderTips: ["Çarşamba ve Cuma akşamları 21:00'e kadar açıktır."]
          }
        },
        {
          orderIndex: 2,
          name: "Tuileries Bahçesi & Concorde",
          localName: "Jardin des Tuileries",
          category: "Park & Meydan",
          shortDescription: "Louvre'dan Champs-Élysées'ye uzanan tarihi kraliyet bahçeleri.",
          visitDurationMinutes: 45,
          recommendedTimeSlot: "11:45 - 12:30",
          latitude: 48.8635,
          longitude: 2.3275,
          address: "Place de la Concorde",
          transitTipFromPrevious: "Louvre'dan 5 dk yürüyüş",
          ticketGuide: null
        },
        {
          orderIndex: 3,
          name: "Orsay Müzesi",
          localName: "Musée d'Orsay",
          category: "Müze",
          shortDescription: "Eski tren garı içinde Monet, Van Gogh ve Renoir başyapıtları.",
          visitDurationMinutes: 90,
          recommendedTimeSlot: "14:00 - 15:30",
          latitude: 48.8600,
          longitude: 2.3266,
          address: "Esplanade Valéry Giscard d'Estaing",
          transitTipFromPrevious: "Seine köprüsünden 8 dk yürüyüş",
          ticketGuide: {
            title: "Musée d'Orsay Bileti",
            category: "Müze",
            city: "Paris",
            priceSummary: "16 € (~610 ₺)",
            channels: [
              { type: "Resmi Web Sitesi", name: "billetterie.musee-orsay.fr", instructions: "Online rezervasyonla A kapısından hızlı geçiş yapabilirsiniz.", url: "https://billetterie.musee-orsay.fr" }
            ],
            touristPasses: [],
            validationRules: "Pazartesi günleri kapalıdır.",
            insiderTips: ["5. kattaki dev saat penceresinden harika Paris fotoğrafı çekebilirsiniz."]
          }
        },
        {
          orderIndex: 4,
          name: "Eyfel Kulesi & Trocadéro",
          localName: "Tour Eiffel",
          category: "Anıt",
          shortDescription: "Gün batımında Trocadéro'dan izlemek ve her saat başı parlayan ışıkları görmek unutulmazdır.",
          visitDurationMinutes: 90,
          recommendedTimeSlot: "17:00 - 18:30",
          latitude: 48.8584,
          longitude: 2.2945,
          address: "Champ de Mars, 5 Av. Anatole France",
          transitTipFromPrevious: "RER C (Musée d'Orsay → Champ de Mars) 10 dk",
          ticketGuide: {
            title: "Eyfel Kulesi Çıkış Bileti",
            category: "Aktivite",
            city: "Paris",
            priceSummary: "22,60 € (2. Kat) / 35,30 € (Zirve)",
            channels: [
              { type: "Resmi Web Sitesi", name: "toureiffel.paris", instructions: "Biletler 60 gün önce açılır; zirve biletleri hızlı tükenir.", url: "https://www.toureiffel.paris" }
            ],
            touristPasses: [],
            validationRules: "Büyük valiz ve cam şişe alınmaz.",
            insiderTips: ["Merdiven + 2. kat bileti daha ekonomiktir ve sırası kısadır."]
          }
        }
      ],
      restaurants: [
        {
          name: "Bouillon Chartier",
          nearStopName: "Louvre Müzesi",
          cuisineType: "Tarihi Fransız Brasserie",
          budgetTier: "Ekonomik (₺)",
          tasteTags: ["Yerel Klasik", "Vejetaryen"],
          openingHours: "11:30 - 00:00",
          priceRangeText: "15 - 24 € / kişi",
          signatureDishes: ["Fransız Soğan Çorbası", "Biftek & Patates", "Profiterol"],
          address: "7 Rue du Faubourg Montmartre",
          latitude: 48.8719,
          longitude: 2.3431,
          reservationTip: "Rezervasyon almaz, sıra hızlı ilerler."
        },
        {
          name: "L'As du Fallafel",
          nearStopName: "Louvre Müzesi",
          cuisineType: "Sokak Lezzeti & Orta Doğu",
          budgetTier: "Ekonomik (₺)",
          tasteTags: ["Sokak Lezzeti", "Helal Dostu", "Vejetaryen"],
          openingHours: "11:00 - 23:00 (Cumartesi kapalı)",
          priceRangeText: "9 - 14 € / kişi",
          signatureDishes: ["Özel Falafel Pita", "Kızarmış Patlıcanlı Sandviç"],
          address: "34 Rue des Rosiers, Le Marais",
          latitude: 48.8574,
          longitude: 2.3591,
          reservationTip: "Al-götür sırası çok hızlıdır."
        },
        {
          name: "Café de Flore",
          nearStopName: "Orsay Müzesi",
          cuisineType: "İkonik Paris Kafesi",
          budgetTier: "Orta (₺₺)",
          tasteTags: ["Kahve & Tatlı", "Yerel Klasik"],
          openingHours: "07:30 - 01:30",
          priceRangeText: "14 - 28 € / kişi",
          signatureDishes: ["Sıcak Çikolata (Chocolat Chaud)", "Taze Kruvasan", "Croque Monsieur"],
          address: "172 Boulevard Saint-Germain",
          latitude: 48.8540,
          longitude: 2.3325,
          reservationTip: "Sabah erken saatlerde terasta yer bulmak kolaydır."
        }
      ]
    }
  },

  countryKnowledge: {
    "italya": {
      priz: "İtalya'da Tip C, F ve L (230V / 50Hz) prizler kullanılır. Türkiye'deki standart ince iki uçlu fişler çoğu prize doğrudan uyar; ancak 3 delikli eski Tip L prizler veya kalın topraklı laptop fişleri için küçük bir C/L adaptörü bulundurmanız faydalıdır.",
      bahsis: "İtalya'da bahşiş zorunlu değildir. Restoran hesaplarında kişi başı 1,5–4 € arası 'Coperto' (kuver/ekmek ücreti) zaten yer alır. Çok memnun kalırsanız hesabı yuvarlamak veya %5 bırakmak yeterlidir.",
      kurallar: "• Kilise ve bazilikalarda (Vatikan, Pantheon) omuz ve dizleri örten kıyafet zorunludur.\n• Kağıt tren/otobüs biletleri binmeden önce sarı/yeşil makinede onaylatılmalıdır.\n• Tarihi çeşmelerin kenarına oturmak veya ayak sokmak yüksek para cezasına tabidir.\n• Kafelerde bar başında ayakta içmek (al banco) masada oturmaktan yarı yarıya ucuzdur.",
      guvenlik: "Genel olarak güvenlidir; ancak Roma Termini, Trevi Çeşmesi, Kolezyum metrosu ve Milano Duomo gibi kalabalık noktalarda yankesiciliğe dikkat edin. Çantanızı önde taşıyın. Acil durum tek numarası: **112**.",
      vize: "Bordo (umuma mahsus) pasaportlu Türk vatandaşları için Schengen vizesi gereklidir; Yeşil (hususi) pasaportlular 180 gün içinde 90 güne kadar vizesiz girebilir. Pasaportun dönüş tarihinden sonra en az 3 ay geçerli olması gerekir.",
      sim: "Türkiye'den çıkmadan eSIM (Airalo, Holafly, Roamless vb.) kurmak en pratik yoldur. Yerel hat isterseniz TIM veya Vodafone mağazalarında turist paketleri (~20-30 €) bulunur.",
      odeme: "Kredi kartı ve Apple Pay neredeyse her yerde (kahve ve tek otobüs bileti dahil) geçerlidir. Küçük büfeler ve kuver için yanınızda 40-50 € nakit bulundurmanız yeterlidir."
    },
    "fransa": {
      priz: "Fransa'da Tip C ve Tip E (230V) prizler kullanılır. Türkiye'deki neredeyse tüm şarj aletleri ve priz uçları adaptörsüz doğrudan uyumludur.",
      bahsis: "Fransa'da yasal olarak '%15 servis (service compris)' menü fiyatlarına dahildir. Ekstra bahşiş zorunlu değildir; memnuniyet halinde 1-2 € veya %5 bırakılabilir.",
      kurallar: "• Mağaza veya kafeye girerken mutlaka 'Bonjour' (gündüz) / 'Bonsoir' (akşam) demek görgü kuralıdır.\n• Metro biletinizi çıkışa kadar saklayın; kontrol sık yapılır.\n• Çeşme suyu ücretsizdir; restoranda ücretsiz sürahi su için 'Une carafe d'eau, s'il vous plaît' diyebilirsiniz.",
      guvenlik: "Eyfel çevresi, Louvre önü ve RER B treninde imza toplayan veya bileklik takmaya çalışan kişilere karşı dikkatli olun. Acil durum: **112**.",
      vize: "Bordo pasaport için Schengen vizesi gerekir; Yeşil pasaport 90 güne kadar vizesizdir.",
      sim: "eSIM veya Orange Holiday Europe paketi tüm AB'de sorunsuz çalışır.",
      odeme: "Apple Pay ve temassız kart her yerde yaygındır; fırınlarda bile 2 €'luk kruvasanı kartla alabilirsiniz."
    },
    "japonya": {
      priz: "Japonya'da **Tip A** (iki düz yassı uç, 100V) priz kullanılır. Türkiye fişleri doğrudan uymaz; mutlaka Tip A adaptör getirin (telefon/laptop adaptörleri 100-240V desteklediği için voltaj dönüştürücü gerekmez).",
      bahsis: "Japonya'da **bahşiş kesinlikle bırakılmaz**; masada para bırakırsanız garson unuttuğunuzu sanıp arkanızdan koşarak geri getirir.",
      kurallar: "• Yürürken yemek yemek veya içecek içmek hoş karşılanmaz; aldığınız büfenin yanında tüketip çöpünü oraya bırakın.\n• Tren ve metroda telefonla konuşulmaz, telefon sessizde tutulur.\n• Sokaklarda çöp kutusu çok azdır; küçük bir çöp poşeti taşıyın.\n• Pasaportunuzu (vergisiz alışveriş ve polis kontrolü için) her zaman yanınızda bulundurun.",
      guvenlik: "Dünyanın en güvenli ülkelerinden biridir. Acil polis: **110**, Ambulans/İtfaiye: **119**.",
      vize: "Türk vatandaşları (Bordo ve Yeşil pasaport) 90 güne kadar turistik seyahatlerde **vizesiz** giriş yapabilir. Giriş öncesi Visit Japan Web formunu doldurmak işlemleri çok hızlandırır.",
      sim: "eSIM (Ubigi / Airalo) veya havalimanından Pocket Wi-Fi kiralamak en pratik seçenektir.",
      odeme: "Büyük şehirlerde kart ve Apple Cüzdan Suica çok yaygındır; ancak bazı geleneksel ramen dükkanları ve tapınaklar sadece nakit (JPY) kabul eder. 7-Eleven ATM'lerinden düşük komisyonla yen çekebilirsiniz."
    }
  }
};

// Dünya genelinde en sık uçulan havalimanları (Türkçe şehir/ülke + yerel ad + IATA kodu)
window.AIRPORTS_CATALOG = [
  { code: "FCO", name: "Roma Fiumicino (Leonardo da Vinci)", city: "Roma", country: "İtalya", aliases: "rome italy leonardo" },
  { code: "CIA", name: "Roma Ciampino", city: "Roma", country: "İtalya", aliases: "rome italy" },
  { code: "MXP", name: "Milano Malpensa", city: "Milano", country: "İtalya", aliases: "milan italy" },
  { code: "BGY", name: "Milano Bergamo (Orio al Serio)", city: "Milano", country: "İtalya", aliases: "milan bergamo italy" },
  { code: "LIN", name: "Milano Linate", city: "Milano", country: "İtalya", aliases: "milan italy" },
  { code: "VCE", name: "Venedik Marco Polo", city: "Venedik", country: "İtalya", aliases: "venice italy" },
  { code: "NAP", name: "Napoli Capodichino", city: "Napoli", country: "İtalya", aliases: "naples italy" },
  { code: "BLQ", name: "Bologna Guglielmo Marconi", city: "Bologna", country: "İtalya", aliases: "bolonya italy" },
  { code: "FLR", name: "Floransa Peretola", city: "Floransa", country: "İtalya", aliases: "florence firenze italy" },
  { code: "CDG", name: "Paris Charles de Gaulle", city: "Paris", country: "Fransa", aliases: "roissy france" },
  { code: "ORY", name: "Paris Orly", city: "Paris", country: "Fransa", aliases: "france" },
  { code: "BVA", name: "Paris Beauvais", city: "Paris", country: "Fransa", aliases: "france" },
  { code: "NCE", name: "Nice Côte d'Azur", city: "Nice", country: "Fransa", aliases: "nis france" },
  { code: "LYS", name: "Lyon Saint-Exupéry", city: "Lyon", country: "Fransa", aliases: "france" },
  { code: "LHR", name: "Londra Heathrow", city: "Londra", country: "Birleşik Krallık", aliases: "london uk ingiltere" },
  { code: "LGW", name: "Londra Gatwick", city: "Londra", country: "Birleşik Krallık", aliases: "london uk ingiltere" },
  { code: "STN", name: "Londra Stansted", city: "Londra", country: "Birleşik Krallık", aliases: "london uk ingiltere" },
  { code: "LTN", name: "Londra Luton", city: "Londra", country: "Birleşik Krallık", aliases: "london uk ingiltere" },
  { code: "MAN", name: "Manchester Havalimanı", city: "Manchester", country: "Birleşik Krallık", aliases: "uk ingiltere" },
  { code: "EDI", name: "Edinburgh Havalimanı", city: "Edinburgh", country: "Birleşik Krallık", aliases: "iskocya scotland uk" },
  { code: "BCN", name: "Barselona El Prat (Josep Tarradellas)", city: "Barselona", country: "İspanya", aliases: "barcelona spain" },
  { code: "MAD", name: "Madrid Barajas (Adolfo Suárez)", city: "Madrid", country: "İspanya", aliases: "spain ispanya" },
  { code: "AGP", name: "Malaga Costa del Sol", city: "Malaga", country: "İspanya", aliases: "spain" },
  { code: "PMI", name: "Palma de Mallorca", city: "Mayorka", country: "İspanya", aliases: "mallorca spain" },
  { code: "BER", name: "Berlin Brandenburg", city: "Berlin", country: "Almanya", aliases: "germany" },
  { code: "FRA", name: "Frankfurt Havalimanı", city: "Frankfurt", country: "Almanya", aliases: "germany" },
  { code: "MUC", name: "Münih Franz Josef Strauss", city: "Münih", country: "Almanya", aliases: "munich munchen germany" },
  { code: "DUS", name: "Düsseldorf Havalimanı", city: "Düsseldorf", country: "Almanya", aliases: "dusseldorf germany" },
  { code: "CGN", name: "Köln Bonn Havalimanı", city: "Köln", country: "Almanya", aliases: "cologne koln germany" },
  { code: "HAM", name: "Hamburg Havalimanı", city: "Hamburg", country: "Almanya", aliases: "germany" },
  { code: "STR", name: "Stuttgart Havalimanı", city: "Stuttgart", country: "Almanya", aliases: "germany" },
  { code: "AMS", name: "Amsterdam Schiphol", city: "Amsterdam", country: "Hollanda", aliases: "netherlands holland" },
  { code: "EIN", name: "Eindhoven Havalimanı", city: "Eindhoven", country: "Hollanda", aliases: "netherlands" },
  { code: "BRU", name: "Brüksel Zaventem", city: "Brüksel", country: "Belçika", aliases: "brussels belgium" },
  { code: "CRL", name: "Brüksel Güney Charleroi", city: "Brüksel", country: "Belçika", aliases: "charleroi belgium" },
  { code: "VIE", name: "Viyana Schwechat", city: "Viyana", country: "Avusturya", aliases: "vienna wien austria" },
  { code: "ZRH", name: "Zürih Kloten", city: "Zürih", country: "İsviçre", aliases: "zurich switzerland" },
  { code: "GVA", name: "Cenevre Havalimanı", city: "Cenevre", country: "İsviçre", aliases: "geneva geneve switzerland" },
  { code: "BSL", name: "Basel Mulhouse Freiburg (EuroAirport)", city: "Basel", country: "İsviçre", aliases: "switzerland" },
  { code: "PRG", name: "Prag Václav Havel", city: "Prag", country: "Çekya", aliases: "prague czechia cek cumhuriyeti" },
  { code: "BUD", name: "Budapeşte Ferenc Liszt", city: "Budapeşte", country: "Macaristan", aliases: "budapest hungary" },
  { code: "ATH", name: "Atina Eleftherios Venizelos", city: "Atina", country: "Yunanistan", aliases: "athens greece" },
  { code: "SKG", name: "Selanik Makedonia", city: "Selanik", country: "Yunanistan", aliases: "thessaloniki greece" },
  { code: "LIS", name: "Lizbon Humberto Delgado", city: "Lizbon", country: "Portekiz", aliases: "lisbon portugal" },
  { code: "OPO", name: "Porto Francisco Sá Carneiro", city: "Porto", country: "Portekiz", aliases: "portugal" },
  { code: "CPH", name: "Kopenhag Kastrup", city: "Kopenhag", country: "Danimarka", aliases: "copenhagen denmark" },
  { code: "ARN", name: "Stockholm Arlanda", city: "Stockholm", country: "İsveç", aliases: "sweden" },
  { code: "OSL", name: "Oslo Gardermoen", city: "Oslo", country: "Norveç", aliases: "norway" },
  { code: "HEL", name: "Helsinki Vantaa", city: "Helsinki", country: "Finlandiya", aliases: "finland" },
  { code: "DUB", name: "Dublin Havalimanı", city: "Dublin", country: "İrlanda", aliases: "ireland" },
  { code: "WAW", name: "Varşova Chopin", city: "Varşova", country: "Polonya", aliases: "warsaw poland" },
  { code: "KRK", name: "Krakow John Paul II", city: "Krakow", country: "Polonya", aliases: "krakow poland" },
  { code: "BEG", name: "Belgrad Nikola Tesla", city: "Belgrad", country: "Sırbistan", aliases: "belgrade serbia" },
  { code: "SJJ", name: "Saraybosna Uluslararası", city: "Saraybosna", country: "Bosna Hersek", aliases: "sarajevo bosnia" },
  { code: "TGD", name: "Podgorica Havalimanı", city: "Podgorica", country: "Karadağ", aliases: "montenegro karadag" },
  { code: "TIV", name: "Tivat Havalimanı", city: "Tivat / Kotor", country: "Karadağ", aliases: "kotor budva montenegro" },
  { code: "TIA", name: "Tiran Rahibe Teresa", city: "Tiran", country: "Arnavutluk", aliases: "tirana albania" },
  { code: "SKP", name: "Üsküp Uluslararası", city: "Üsküp", country: "Kuzey Makedonya", aliases: "skopje macedonia" },
  { code: "SOF", name: "Sofya Havalimanı", city: "Sofya", country: "Bulgaristan", aliases: "sofia bulgaria" },
  { code: "OTP", name: "Bükreş Henri Coandă", city: "Bükreş", country: "Romanya", aliases: "bucharest romania" },
  { code: "TBS", name: "Tiflis Shota Rustaveli", city: "Tiflis", country: "Gürcistan", aliases: "tbilisi georgia" },
  { code: "BUS", name: "Batum Uluslararası", city: "Batum", country: "Gürcistan", aliases: "batumi georgia" },
  { code: "GYD", name: "Bakü Haydar Aliyev", city: "Bakü", country: "Azerbaycan", aliases: "baku azerbaijan" },
  { code: "ECN", name: "Lefkoşa Ercan", city: "Lefkoşa", country: "KKTC", aliases: "kibris cyprus girne" },
  { code: "HND", name: "Tokyo Haneda", city: "Tokyo", country: "Japonya", aliases: "japan" },
  { code: "NRT", name: "Tokyo Narita", city: "Tokyo", country: "Japonya", aliases: "japan" },
  { code: "KIX", name: "Osaka Kansai", city: "Osaka", country: "Japonya", aliases: "kyoto japan" },
  { code: "ICN", name: "Seul Incheon", city: "Seul", country: "Güney Kore", aliases: "seoul korea" },
  { code: "SIN", name: "Singapur Changi", city: "Singapur", country: "Singapur", aliases: "singapore" },
  { code: "BKK", name: "Bangkok Suvarnabhumi", city: "Bangkok", country: "Tayland", aliases: "thailand" },
  { code: "HKT", name: "Phuket Uluslararası", city: "Phuket", country: "Tayland", aliases: "thailand" },
  { code: "DPS", name: "Bali Ngurah Rai (Denpasar)", city: "Bali", country: "Endonezya", aliases: "denpasar indonesia" },
  { code: "KUL", name: "Kuala Lumpur Uluslararası", city: "Kuala Lumpur", country: "Malezya", aliases: "malaysia" },
  { code: "HKG", name: "Hong Kong Uluslararası", city: "Hong Kong", country: "Hong Kong", aliases: "china" },
  { code: "DXB", name: "Dubai Uluslararası", city: "Dubai", country: "BAE", aliases: "uae dubai" },
  { code: "AUH", name: "Abu Dabi Zayed Uluslararası", city: "Abu Dabi", country: "BAE", aliases: "abu dhabi uae" },
  { code: "DOH", name: "Doha Hamad Uluslararası", city: "Doha", country: "Katar", aliases: "qatar" },
  { code: "RUH", name: "Riyad Kral Halid", city: "Riyad", country: "Suudi Arabistan", aliases: "riyadh saudi" },
  { code: "JED", name: "Cidde Kral Abdülaziz", city: "Cidde", country: "Suudi Arabistan", aliases: "jeddah mekke saudi" },
  { code: "CAI", name: "Kahire Uluslararası", city: "Kahire", country: "Mısır", aliases: "cairo egypt" },
  { code: "SSH", name: "Şarm El Şeyh Uluslararası", city: "Şarm El Şeyh", country: "Mısır", aliases: "sharm el sheikh egypt" },
  { code: "CMN", name: "Kazablanka Muhammed V", city: "Kazablanka", country: "Fas", aliases: "casablanca morocco" },
  { code: "RAK", name: "Marakeş Menara", city: "Marakeş", country: "Fas", aliases: "marrakech morocco" },
  { code: "JFK", name: "New York John F. Kennedy", city: "New York", country: "ABD", aliases: "usa amerika nyc" },
  { code: "EWR", name: "New York Newark Liberty", city: "New York", country: "ABD", aliases: "newark usa amerika" },
  { code: "LAX", name: "Los Angeles Uluslararası", city: "Los Angeles", country: "ABD", aliases: "usa amerika" },
  { code: "MIA", name: "Miami Uluslararası", city: "Miami", country: "ABD", aliases: "usa amerika" },
  { code: "ORD", name: "Chicago O'Hare", city: "Chicago", country: "ABD", aliases: "sikago usa amerika" },
  { code: "SFO", name: "San Francisco Uluslararası", city: "San Francisco", country: "ABD", aliases: "usa amerika" },
  { code: "YYZ", name: "Toronto Pearson", city: "Toronto", country: "Kanada", aliases: "canada" },
  { code: "IST", name: "İstanbul Havalimanı", city: "İstanbul", country: "Türkiye", aliases: "istanbul turkey" },
  { code: "SAW", name: "İstanbul Sabiha Gökçen", city: "İstanbul", country: "Türkiye", aliases: "istanbul turkey" },
  { code: "ESB", name: "Ankara Esenboğa", city: "Ankara", country: "Türkiye", aliases: "ankara turkey" },
  { code: "ADB", name: "İzmir Adnan Menderes", city: "İzmir", country: "Türkiye", aliases: "izmir turkey" },
  { code: "AYT", name: "Antalya Havalimanı", city: "Antalya", country: "Türkiye", aliases: "antalya turkey" }
];

// Dünyada en güvenilir 8 otel ve konaklama platformu rehberi
window.TRUSTED_STAY_PLATFORMS = [
  {
    id: "booking",
    name: "Booking.com",
    category: "Otel & Apart",
    badge: "En Geniş Otel Ağı",
    strength: "Ücretsiz iptal esnekliği, doğrulanmış misafir puanları (10 üzerinden) ve anında onay.",
    bestFor: "Avrupa otelleri ve son dakika iptal garantisi"
  },
  {
    id: "airbnb",
    name: "Airbnb",
    category: "Apart / Ev",
    badge: "Ev & Mutfaklı Daire",
    strength: "Tam donanımlı mutfaklı daireler, yerel mahalle deneyimi ve aile/uzun konaklama indirimi.",
    bestFor: "3+ gün konaklama, aileler ve mutfak isteyenler"
  },
  {
    id: "google",
    name: "Google Hotels",
    category: "Fiyat Karşılaştırma",
    badge: "Tüm Siteleri Kıyasla",
    strength: "Booking, Agoda, Expedia ve otelin kendi sitesindeki fiyatları tek ekranda anlık karşılaştırır.",
    bestFor: "En düşük fiyatı hangi platformun verdiğini görmek"
  },
  {
    id: "agoda",
    name: "Agoda",
    category: "Otel & Apart",
    badge: "Asya & Mobil İndirim",
    strength: "Japonya ve Asya şehirlerinde fiyat lideri; Avrupa'da sık sık gizli mobil indirimler sunar.",
    bestFor: "Tokyo, Asya ve kampanyalı şehir otelleri"
  },
  {
    id: "hotelscom",
    name: "Hotels.com",
    category: "Otel",
    badge: "Sadakat Ödülü",
    strength: "Şeffaf vergi görünümü, kolay değişiklik ve OneKey sadakat puan biriktirme avantajı.",
    bestFor: "Zincir oteller ve sık seyahat edenler"
  },
  {
    id: "expedia",
    name: "Expedia",
    category: "Otel & Paket",
    badge: "Uçuş + Otel Paketi",
    strength: "Uçuş ve otel birlikte alındığında ek paket indirimi ve küresel 7/24 destek.",
    bestFor: "ABD, İngiltere ve paket seyahatler"
  },
  {
    id: "tripadvisor",
    name: "Tripadvisor",
    category: "Yorum & Fotoğraf",
    badge: "Gerçek Misafir Fotoğrafı",
    strength: "Misafirlerin bizzat çektiği oda, banyo ve kahvaltı fotoğraflarıyla objektif karar desteği.",
    bestFor: "Oda gerçekliğini ve temizlik yorumlarını doğrulamak"
  },
  {
    id: "hostelworld",
    name: "Hostelworld",
    category: "Hostel / Ekonomik",
    badge: "Bütçe & Özel Odalar",
    strength: "Ekonomik gezginler için puanı yüksek butik hosteller ve özel banyolu ekonomik odalar.",
    bestFor: "Solo gezginler ve düşük bütçeli şehir gezileri"
  }
];

// Puan, misafir yorumları, oda fotoğrafları ve platform karşılaştırmalı konaklama kataloğu
window.HOTELS_CATALOG = {
  roma: [
    {
      name: "Hotel Artemide",
      propertyType: "Otel",
      neighborhood: "Via Nazionale / Repubblica",
      address: "Via Nazionale, 22, Roma",
      stars: 4,
      rating: 9.4,
      reviewCount: 4820,
      budgetTier: "Üst Segment (₺₺₺)",
      nightlyPriceLocal: 245,
      currencyCode: "EUR",
      nightlyPriceTRY: 9300,
      coverImage: "./images/hotels/hotel_boutique.jpg",
      gallery: [
        { url: "./images/hotels/hotel_boutique.jpg", caption: "Tarihi 19. Yüzyıl Bina & Lobi" },
        { url: "./images/hotels/room_deluxe.jpg", caption: "Deluxe Çift Kişilik Oda" },
        { url: "./images/hotels/room_standard.jpg", caption: "Superior Şehir Manzaralı Oda" },
        { url: "./images/hotels/hotel_modern.jpg", caption: "Ambrosia Çatı Terası & Kahvaltı" }
      ],
      checkInTime: "14:00",
      checkOutTime: "12:00",
      breakfastInfo: "Zengin açık büfe kahvaltı terasta sunulur (oda seçimine göre dahil)",
      cityTaxInfo: "Roma şehir vergisi: kişi başı 7,50 € / gece (otelde ödenir)",
      amenities: ["Ücretsiz Günlük Minibar", "Çatı Terası & Spa", "Yüksek Hızlı Wi-Fi", "7/24 Resepsiyon", "Klima & Ses Yalıtımı", "Bagaj Emaneti"],
      platformScores: { booking: "9.4/10", google: "4.8/5", tripadvisor: "5.0/5", agoda: "9.3/10" },
      rooms: [
        {
          name: "Superior Çift Kişilik Oda",
          sizeSqm: 22,
          bedType: "1 Büyük Çift Kişilik (Queen) veya 2 Tek",
          maxGuests: 2,
          priceMultiplier: 1.0,
          image: "./images/hotels/room_standard.jpg",
          amenities: ["Ücretsiz Minibar", "Yağmur Duş", "Kasa", "Kahve Makinesi"],
          breakfastIncluded: true
        },
        {
          name: "Deluxe Geniş Oda",
          sizeSqm: 28,
          bedType: "1 King Yatak + Oturma Köşesi",
          maxGuests: 3,
          priceMultiplier: 1.24,
          image: "./images/hotels/room_deluxe.jpg",
          amenities: ["Balkon / Avlu Görünümü", "Ücretsiz Minibar", "Bornoz & Terlik", "Nespresso"],
          breakfastIncluded: true
        },
        {
          name: "Junior Süit (Aile / Balayı)",
          sizeSqm: 36,
          bedType: "1 King Yatak + Açılır Kanepe",
          maxGuests: 4,
          priceMultiplier: 1.52,
          image: "./images/hotels/room_studio.jpg",
          amenities: ["Ayrı Oturma Alanı", "Ücretsiz Spa Girişi", "Çift Lavabo", "Geç Çıkış Önceliği"],
          breakfastIncluded: true
        }
      ],
      reviewSummary: "Misafirler ücretsiz günlük minibar, son derece temiz odalar, teras kahvaltısı ve Termini'ye 8 dk yürüme mesafesini övüyor.",
      pros: ["Ücretsiz minibar & zengin kahvaltı", "Termini trenine 8 dk yürüyüş", "Çok yüksek temizlik puanı (9.6)"],
      cons: ["Yüksek sezonda odalar hızlı tükenir"],
      airportTransitNote: "Leonardo Express ile Termini'ye gelip 8 dk yürüyerek ulaşılır.",
      freeCancellation: true
    },
    {
      name: "The Hive Hotel",
      propertyType: "Otel",
      neighborhood: "Termini / Santa Maria Maggiore",
      address: "Via Torino, 6, Roma",
      stars: 4,
      rating: 8.7,
      reviewCount: 6340,
      budgetTier: "Orta (₺₺)",
      nightlyPriceLocal: 155,
      currencyCode: "EUR",
      nightlyPriceTRY: 5890,
      coverImage: "./images/hotels/hotel_modern.jpg",
      gallery: [
        { url: "./images/hotels/hotel_modern.jpg", caption: "Modern Lobi & Panoramik Teras" },
        { url: "./images/hotels/room_standard.jpg", caption: "Klasik Modern Oda" },
        { url: "./images/hotels/room_deluxe.jpg", caption: "Executive Teraslı Oda" }
      ],
      checkInTime: "15:00",
      checkOutTime: "11:00",
      breakfastInfo: "Teras katında İtalyan & uluslararası açık büfe kahvaltı (+18 €)",
      cityTaxInfo: "Roma şehir vergisi: kişi başı 7,50 € / gece",
      amenities: ["Panoramik Çatı Restoranı", "Hızlı Wi-Fi", "Asansör", "Klima", "7/24 Resepsiyon", "Ücretsiz Bagaj Odası"],
      platformScores: { booking: "8.7/10", google: "4.4/5", tripadvisor: "4.5/5", agoda: "8.8/10" },
      rooms: [
        {
          name: "Klasik Çift Kişilik Oda",
          sizeSqm: 20,
          bedType: "1 Çift Kişilik veya 2 Tek Yatak",
          maxGuests: 2,
          priceMultiplier: 1.0,
          image: "./images/hotels/room_standard.jpg",
          amenities: ["Smart TV", "Ses Yalıtımlı Cam", "Çalışma Masası", "Yağmur Duş"],
          breakfastIncluded: false
        },
        {
          name: "Executive Geniş Oda",
          sizeSqm: 27,
          bedType: "1 King Yatak",
          maxGuests: 3,
          priceMultiplier: 1.25,
          image: "./images/hotels/room_deluxe.jpg",
          amenities: ["Üst Kat Manzara", "Çay & Kahve Seti", "Geniş Banyo", "Kahvaltı Dahil"],
          breakfastIncluded: true
        }
      ],
      reviewSummary: "Modern odaları, ferah teras restoranı ve havalimanı trenine sadece 5 dakikalık konumuyla fiyat/performans lideri.",
      pros: ["Havalimanı trenine 5 dk mesafe", "Modern ve sessiz odalar", "Fiyat/performans çok yüksek"],
      cons: ["Kahvaltı saati 09:00 civarı kalabalık olabiliyor"],
      airportTransitNote: "Termini çıkışından düz yolda 5 dk yürüyüş.",
      freeCancellation: true
    },
    {
      name: "Navona Terrace Loft (Airbnb / Apart)",
      propertyType: "Apart / Ev",
      neighborhood: "Piazza Navona / Tarihi Merkez",
      address: "Via del Governo Vecchio, 42, Roma",
      stars: 4,
      rating: 9.2,
      reviewCount: 640,
      budgetTier: "Orta (₺₺)",
      nightlyPriceLocal: 162,
      currencyCode: "EUR",
      nightlyPriceTRY: 6150,
      coverImage: "./images/hotels/room_studio.jpg",
      gallery: [
        { url: "./images/hotels/room_studio.jpg", caption: "Aydınlık Salon & Mutfak Köşesi" },
        { url: "./images/hotels/room_deluxe.jpg", caption: "Ana Yatak Odası" },
        { url: "./images/hotels/hotel_boutique.jpg", caption: "Tarihi Roma Sokağı Girişi" }
      ],
      checkInTime: "15:00 (Akıllı Şifreli Kendi Kendine Giriş)",
      checkOutTime: "10:30",
      breakfastInfo: "Tam donanımlı mutfak, espresso makinesi ve 1 dk mesafede fırınlar",
      cityTaxInfo: "Roma konaklama vergisi: 6 € / gece",
      amenities: ["Tam Mutfak & Çamaşır Makinesi", "Akıllı Kapı Şifresi", "Süper Ev Sahibi (Superhost)", "Fiber Wi-Fi", "Klima"],
      platformScores: { airbnb: "4.92/5", booking: "9.1/10", google: "4.8/5" },
      rooms: [
        {
          name: "Stüdyo Tarihi Daire (1+0)",
          sizeSqm: 34,
          bedType: "1 Queen Yatak + Mutfak",
          maxGuests: 2,
          priceMultiplier: 1.0,
          image: "./images/hotels/room_studio.jpg",
          amenities: ["Tam Mutfak", "Espresso Makinesi", "Çamaşır Makinesi", "Ücretsiz Wi-Fi"],
          breakfastIncluded: false
        },
        {
          name: "Teraslı 1+1 Aile Dairesi",
          sizeSqm: 52,
          bedType: "1 King Yatak + 1 Çift Kişilik Kanepe",
          maxGuests: 4,
          priceMultiplier: 1.32,
          image: "./images/hotels/room_deluxe.jpg",
          amenities: ["Özel Balkon", "Tam Mutfak", "Bulaşık & Çamaşır Makinesi", "Bebek Yatağı Opsiyonu"],
          breakfastIncluded: false
        }
      ],
      reviewSummary: "Pantheon ve Piazza Navona'ya 2 dk mesafede, Superhost onaylı, mutfaklı ve çamaşır makineli tertemiz daire.",
      pros: ["Mutfak sayesinde yemek bütçesinden tasarruf", "Her yere yürüyerek 5-15 dk", "Temassız 7/24 şifreli giriş"],
      cons: ["Tarihi binada asansör 1. kattan başlıyor"],
      airportTransitNote: "Termini'den 40/64 nolu otobüs veya direkt 55 € sabit taksi.",
      freeCancellation: true
    },
    {
      name: "The RomeHello Hostel & Private Rooms",
      propertyType: "Hostel / Ekonomik",
      neighborhood: "Repubblica / Merkez",
      address: "Via Torino, 45, Roma",
      stars: 3,
      rating: 9.1,
      reviewCount: 3890,
      budgetTier: "Ekonomik (₺)",
      nightlyPriceLocal: 92,
      currencyCode: "EUR",
      nightlyPriceTRY: 3495,
      coverImage: "./images/hotels/room_standard.jpg",
      gallery: [
        { url: "./images/hotels/room_standard.jpg", caption: "Özel Banyolu Çift Kişilik Oda" },
        { url: "./images/hotels/hotel_modern.jpg", caption: "Ortak Avlu & Sosyal Alan" }
      ],
      checkInTime: "14:00",
      checkOutTime: "10:00",
      breakfastInfo: "Uygun fiyatlı kafeterya kahvaltısı (8 €) & ücretsiz ortak mutfak",
      cityTaxInfo: "Roma şehir vergisi: 5 € / gece",
      amenities: ["Özel Banyolu Odalar", "7/24 Güvenlik & Resepsiyon", "Ücretsiz Ortak Mutfak", "Avlu Kafe", "Ücretsiz Bagaj Kilidi"],
      platformScores: { hostelworld: "9.4/10", booking: "9.1/10", google: "4.7/5", tripadvisor: "4.5/5" },
      rooms: [
        {
          name: "Özel Banyolu Ekonomik Çift Kişilik Oda",
          sizeSqm: 16,
          bedType: "1 Çift Kişilik veya 2 Tek Yatak",
          maxGuests: 2,
          priceMultiplier: 1.0,
          image: "./images/hotels/room_standard.jpg",
          amenities: ["Özel Banyo", "Klima", "Kilitli Dolap", "Hızlı Wi-Fi"],
          breakfastIncluded: false
        },
        {
          name: "4 Kişilik Özel Aile / Arkadaş Odası",
          sizeSqm: 24,
          bedType: "1 Çift Kişilik + 1 Ranza",
          maxGuests: 4,
          priceMultiplier: 1.38,
          image: "./images/hotels/room_studio.jpg",
          amenities: ["Özel Banyo", "Okuma Lambaları", "USB Prizler", "Ortak Mutfak Erişimi"],
          breakfastIncluded: false
        }
      ],
      reviewSummary: "Özel banyolu odaları ve tertemiz ortak alanlarıyla bütçe dostu en yüksek puanlı tesislerden biri.",
      pros: ["Bütçe dostu özel odalar", "9.3 temizlik & güvenlik puanı", "Metroya 3 dk yürüyüş"],
      cons: ["Hafta sonları 2 hafta önceden dolabiliyor"],
      airportTransitNote: "Termini istasyonundan 7 dk yürüyüş.",
      freeCancellation: true
    }
  ],
  paris: [
    {
      name: "Hôtel Malte - Astotel",
      propertyType: "Otel",
      neighborhood: "2. Bölge / Louvre & Opéra",
      address: "63 Rue de Richelieu, Paris",
      stars: 4,
      rating: 9.2,
      reviewCount: 2940,
      budgetTier: "Üst Segment (₺₺₺)",
      nightlyPriceLocal: 260,
      currencyCode: "EUR",
      nightlyPriceTRY: 9880,
      coverImage: "./images/hotels/hotel_boutique.jpg",
      gallery: [
        { url: "./images/hotels/hotel_boutique.jpg", caption: "17. Yüzyıl Cephe & Şık Lobi" },
        { url: "./images/hotels/room_deluxe.jpg", caption: "Deluxe Çift Kişilik Oda" },
        { url: "./images/hotels/room_standard.jpg", caption: "Avlu Manzaralı Sessiz Oda" }
      ],
      checkInTime: "15:00",
      checkOutTime: "12:00",
      breakfastInfo: "Açık büfe kahvaltı + her öğleden sonra TÜM Astotel otellerinde ücretsiz atıştırmalık & içecek barı",
      cityTaxInfo: "Paris konaklama vergisi: kişi başı 8,13 € / gece",
      amenities: ["Ücretsiz Öğleden Sonra Open-Bar", "Ücretsiz Alkolsüz Minibar", "İç Avlu", "Klima", "7/24 Resepsiyon"],
      platformScores: { booking: "9.2/10", google: "4.7/5", tripadvisor: "5.0/5", hotelscom: "9.4/10" },
      rooms: [
        {
          name: "Klasik Avlu Odası",
          sizeSqm: 18,
          bedType: "1 Queen Yatak",
          maxGuests: 2,
          priceMultiplier: 1.0,
          image: "./images/hotels/room_standard.jpg",
          amenities: ["Ücretsiz Minibar", "Sessiz Avlu", "Klima", "L'Occitane Ürünleri"],
          breakfastIncluded: true
        },
        {
          name: "Deluxe / Dubleks Aile Odası",
          sizeSqm: 28,
          bedType: "1 King Yatak + Çekyat",
          maxGuests: 4,
          priceMultiplier: 1.35,
          image: "./images/hotels/room_deluxe.jpg",
          amenities: ["Geniş Yaşam Alanı", "Ücretsiz Open-Bar", "Nespresso", "Küvet & Duş"],
          breakfastIncluded: true
        }
      ],
      reviewSummary: "Louvre'a 6 dk yürüyüş, öğleden sonra ücretsiz açık büfe atıştırmalık ikramı ve kusursuz temizlik yorumlarıyla öne çıkıyor.",
      pros: ["Louvre'a 6 dk yürüyüş", "Ücretsiz öğleden sonra ikram barı", "Sessiz avlu odaları"],
      cons: ["Fiyatlar fuar dönemlerinde artabilir"],
      airportTransitNote: "RoissyBus (Opéra) durağından 8 dk yürüyüş.",
      freeCancellation: true
    },
    {
      name: "CitizenM Paris Gare de Lyon",
      propertyType: "Otel",
      neighborhood: "Gare de Lyon / 12. Bölge",
      address: "8 Rue Van Gogh, Paris",
      stars: 4,
      rating: 8.8,
      reviewCount: 5120,
      budgetTier: "Orta (₺₺)",
      nightlyPriceLocal: 175,
      currencyCode: "EUR",
      nightlyPriceTRY: 6650,
      coverImage: "./images/hotels/hotel_modern.jpg",
      gallery: [
        { url: "./images/hotels/hotel_modern.jpg", caption: "16. Kat Panoramik CloudM Lounge" },
        { url: "./images/hotels/room_standard.jpg", caption: "Akıllı Tablet Kontrollü King Oda" }
      ],
      checkInTime: "14:00 (1 Dk Kiosk Girişi)",
      checkOutTime: "11:00",
      breakfastInfo: "Sıcak & taze kruvasanlı büfe kahvaltı (+20 €)",
      cityTaxInfo: "Paris konaklama vergisi: 8,13 € / gece",
      amenities: ["Panoramik Seine Manzarası", "iPad Oda Kontrolü", "Dev XL King Yatak", "7/24 Kafe & Bar", "Ultra Hızlı Wi-Fi"],
      platformScores: { booking: "8.8/10", google: "4.6/5", expedia: "9.0/10", agoda: "8.9/10" },
      rooms: [
        {
          name: "Akıllı XL King Oda (Şehir Manzaralı)",
          sizeSqm: 15,
          bedType: "1 Dev XL King Yatak (200x200 cm)",
          maxGuests: 2,
          priceMultiplier: 1.0,
          image: "./images/hotels/room_standard.jpg",
          amenities: ["iPad Işık/Perde Kontrolü", "Yağmur Duş", "Karartma Perde", "Chromecast TV"],
          breakfastIncluded: false
        }
      ],
      reviewSummary: "Dev king-size yatak, tablet kontrollü akıllı oda sistemi ve 16. kat Seine manzaralı barıyla genç ve modern gezginlerin favorisi.",
      pros: ["Panoramik Paris manzarası", "Ultra temiz akıllı odalar", "Metro 1 & RER A'ya 2 dk"],
      cons: ["Odalar tek standart boyutta (15 m²)"],
      airportTransitNote: "RER B → Châtelet → RER A (1 durak) ile 45 dk.",
      freeCancellation: true
    },
    {
      name: "Le Marais Chic Studio (Airbnb / Apart)",
      propertyType: "Apart / Ev",
      neighborhood: "Le Marais / 3. Bölge",
      address: "Rue de Bretagne, Paris",
      stars: 4,
      rating: 9.0,
      reviewCount: 410,
      budgetTier: "Orta (₺₺)",
      nightlyPriceLocal: 168,
      currencyCode: "EUR",
      nightlyPriceTRY: 6380,
      coverImage: "./images/hotels/room_studio.jpg",
      gallery: [
        { url: "./images/hotels/room_studio.jpg", caption: "Paris Çatı Pencereli Stüdyo" },
        { url: "./images/hotels/room_deluxe.jpg", caption: "Yatak Alanı & Fransız Balkon" }
      ],
      checkInTime: "15:00",
      checkOutTime: "11:00",
      breakfastInfo: "Tam mutfak; alt sokakta Paris'in en ünlü fırınları ve Marché des Enfants Rouges pazarı",
      cityTaxInfo: "Airbnb fiyata vergiyi otomatik dahil eder",
      amenities: ["Tam Mutfak", "Süper Ev Sahibi", "Çamaşır Makinesi", "Hızlı Fiber Wi-Fi", "Sessiz İç Avlu"],
      platformScores: { airbnb: "4.89/5", booking: "8.9/10", google: "4.7/5" },
      rooms: [
        {
          name: "Le Marais Aydınlık Stüdyo Daire",
          sizeSqm: 29,
          bedType: "1 Queen Yatak",
          maxGuests: 2,
          priceMultiplier: 1.0,
          image: "./images/hotels/room_studio.jpg",
          amenities: ["Nespresso", "İndüksiyon Ocak", "Kurutmalı Çamaşır Makinesi", "Ütü"],
          breakfastIncluded: false
        }
      ],
      reviewSummary: "Paris'in en güvenli ve şık semti Le Marais'de, kafe ve fırınların ortasında ev rahatlığında konaklama.",
      pros: ["Harika yürüyüş lokasyonu", "Ev rahatlığında mutfak", "Çok yüksek temizlik yorumları"],
      cons: ["Paris apartmanları merdivenli olabilir"],
      airportTransitNote: "CDG'den RER B ile Châtelet'e inip 12 dk yürüyüş veya Metro 1.",
      freeCancellation: true
    },
    {
      name: "Ibis Styles Paris Bercy",
      propertyType: "Hostel / Ekonomik",
      neighborhood: "Bercy / 12. Bölge",
      address: "77 Rue de Bercy, Paris",
      stars: 3,
      rating: 8.4,
      reviewCount: 4180,
      budgetTier: "Ekonomik (₺)",
      nightlyPriceLocal: 118,
      currencyCode: "EUR",
      nightlyPriceTRY: 4480,
      coverImage: "./images/hotels/room_standard.jpg",
      gallery: [
        { url: "./images/hotels/room_standard.jpg", caption: "Standart Modern Oda" },
        { url: "./images/hotels/hotel_modern.jpg", caption: "Renkli Lobi & Kahvaltı Salonu" }
      ],
      checkInTime: "14:00",
      checkOutTime: "12:00",
      breakfastInfo: "Açık büfe kahvaltı tüm oda fiyatlarına DAHİLDİR",
      cityTaxInfo: "Paris konaklama vergisi: 5,20 € / gece",
      amenities: ["Kahvaltı Dahil", "Metro 14'e 2 Dk", "Klima", "7/24 Resepsiyon", "Aile Odaları"],
      platformScores: { booking: "8.4/10", hotelscom: "8.6/10", google: "4.2/5", agoda: "8.5/10" },
      rooms: [
        {
          name: "Standart Oda (Kahvaltı Dahil)",
          sizeSqm: 16,
          bedType: "1 Çift Kişilik veya 2 Tek Yatak",
          maxGuests: 2,
          priceMultiplier: 1.0,
          image: "./images/hotels/room_standard.jpg",
          amenities: ["Kahvaltı Dahil", "Klima", "Wi-Fi", "Özel Banyo"],
          breakfastIncluded: true
        }
      ],
      reviewSummary: "Kahvaltı dahil uygun fiyat, Metro 14 (otomatik hızlı hat) ile Louvre ve Châtelet'e 8 dakikada ulaşım avantajı.",
      pros: ["Kahvaltı fiyata dahil", "Metro 14 ile hızlı merkez ulaşımı", "Güvenli ve sakin çevre"],
      cons: ["Merkeze yürümek yerine metro kullanmak gerekir"],
      airportTransitNote: "Orly'den Metro 14 ile direkt; CDG'den RER B + Metro 14.",
      freeCancellation: true
    }
  ],
  tokyo: [
    {
      name: "Hotel Gracery Shinjuku",
      propertyType: "Otel",
      neighborhood: "Shinjuku",
      address: "1-19-1 Kabukicho, Shinjuku, Tokyo",
      stars: 4,
      rating: 8.9,
      reviewCount: 7420,
      budgetTier: "Orta (₺₺)",
      nightlyPriceLocal: 24000,
      currencyCode: "JPY",
      nightlyPriceTRY: 5600,
      coverImage: "./images/hotels/hotel_tokyo.jpg",
      gallery: [
        { url: "./images/hotels/hotel_tokyo.jpg", caption: "8. Kat Yüksek Lobi & Tokyo Manzarası" },
        { url: "./images/hotels/room_standard.jpg", caption: "Japon Banyolu Çift Kişilik Oda" },
        { url: "./images/hotels/room_deluxe.jpg", caption: "Yüksek Kat Şehir Manzaralı Oda" }
      ],
      checkInTime: "14:00",
      checkOutTime: "11:00",
      breakfastInfo: "Japon & Batı açık büfe kahvaltı (+2.800 ¥)",
      cityTaxInfo: "Tokyo konaklama vergisi: 200 ¥ / gece",
      amenities: ["Ayrı Japon Küvet & Duş", "Godzilla Terası", "Hava Temizleyici", "7-Eleven Alt Katta", "İngilizce 7/24 Resepsiyon"],
      platformScores: { agoda: "9.0/10", booking: "8.9/10", google: "4.5/5", tripadvisor: "4.5/5" },
      rooms: [
        {
          name: "Standart Çift Kişilik Oda (Ayrı Banyo)",
          sizeSqm: 18,
          bedType: "1 Çift Kişilik Yatak",
          maxGuests: 2,
          priceMultiplier: 1.0,
          image: "./images/hotels/room_standard.jpg",
          amenities: ["Derin Japon Küveti", "Akıllı Klozet", "Pijama & Terlik", "Nemlendirici"],
          breakfastIncluded: false
        },
        {
          name: "Twin / Yüksek Kat Manzara Odası",
          sizeSqm: 24,
          bedType: "2 Geniş Tek Yatak",
          maxGuests: 2,
          priceMultiplier: 1.28,
          image: "./images/hotels/room_deluxe.jpg",
          amenities: ["20+ Kat Panoramik Manzara", "Geniş Valiz Alanı", "Kahve Seti", "Ücretsiz Wi-Fi"],
          breakfastIncluded: true
        }
      ],
      reviewSummary: "Godzilla terasıyla ünlü, tertemiz Japon banyosu ve Shinjuku istasyonuna 5 dk mesafesiyle en çok tercih edilen otel.",
      pros: ["Shinjuku tren/metro merkezine 5 dk", "Ayrı banyo & tuvalet düzeni", "Yüksek temizlik puanı"],
      cons: ["Akşamları çevre sokaklar oldukça hareketli"],
      airportTransitNote: "Haneda Limousine Bus doğrudan Shinjuku'ya 45 dk.",
      freeCancellation: true
    },
    {
      name: "Mitsui Garden Hotel Ginza Premier",
      propertyType: "Otel",
      neighborhood: "Ginza",
      address: "8-13-1 Ginza, Chuo-ku, Tokyo",
      stars: 4,
      rating: 9.1,
      reviewCount: 3180,
      budgetTier: "Üst Segment (₺₺₺)",
      nightlyPriceLocal: 38000,
      currencyCode: "JPY",
      nightlyPriceTRY: 8850,
      coverImage: "./images/hotels/hotel_tokyo.jpg",
      gallery: [
        { url: "./images/hotels/hotel_tokyo.jpg", caption: "16. Kat Gökyüzü Lobisi" },
        { url: "./images/hotels/room_deluxe.jpg", caption: "Tokyo Kulesi Manzaralı Oda" },
        { url: "./images/hotels/room_standard.jpg", caption: "View Bath (Manzaralı Banyo) Odası" }
      ],
      checkInTime: "15:00",
      checkOutTime: "12:00",
      breakfastInfo: "Ünlü taze krep ve Japon kahvaltı büfesi (+3.300 ¥)",
      cityTaxInfo: "Tokyo konaklama vergisi: 200 ¥ / gece",
      amenities: ["Tokyo Kulesi Manzarası", "16. Kat Sky Lobby", "Çok Sessiz Ginza Konumu", "Bagaj Kargo Servisi (Takkyubin)"],
      platformScores: { agoda: "9.2/10", booking: "9.1/10", google: "4.6/5", expedia: "9.2/10" },
      rooms: [
        {
          name: "Moderate Queen (Yüksek Kat)",
          sizeSqm: 21,
          bedType: "1 Queen Yatak",
          maxGuests: 2,
          priceMultiplier: 1.0,
          image: "./images/hotels/room_standard.jpg",
          amenities: ["Yüksek Kat Şehir Manzarası", "Nespresso", "İtalyan Tasarım Banyo"],
          breakfastIncluded: false
        },
        {
          name: "View Bath Deluxe (Tokyo Kulesi Manzaralı)",
          sizeSqm: 28,
          bedType: "1 King veya 2 Tek Yatak",
          maxGuests: 3,
          priceMultiplier: 1.35,
          image: "./images/hotels/room_deluxe.jpg",
          amenities: ["Cam Kenarı Manzara Küveti", "Tokyo Kulesi Görünümü", "Kahvaltı Dahil"],
          breakfastIncluded: true
        }
      ],
      reviewSummary: "Tokyo Kulesi manzaralı yüksek kat odaları, şık Ginza konumu ve sessiz atmosferiyle balayı ve aileler için mükemmel.",
      pros: ["Tokyo Kulesi manzaralı odalar", "Çok sakin ve güvenli Ginza bölgesi", "Mükemmel servis kalitesi"],
      cons: ["Çiçek açma (Sakura) döneminde çok erken dolar"],
      airportTransitNote: "Haneda Monorail → Hamamatsucho + 10 dk taksi.",
      freeCancellation: true
    },
    {
      name: "MIMARU Tokyo Shinjuku West (Apart Otel)",
      propertyType: "Apart / Ev",
      neighborhood: "Nishi-Shinjuku",
      address: "3-3-11 Nishi-Shinjuku, Tokyo",
      stars: 4,
      rating: 9.2,
      reviewCount: 1850,
      budgetTier: "Orta (₺₺)",
      nightlyPriceLocal: 31000,
      currencyCode: "JPY",
      nightlyPriceTRY: 7220,
      coverImage: "./images/hotels/room_studio.jpg",
      gallery: [
        { url: "./images/hotels/room_studio.jpg", caption: "40 m² Geniş Mutfaklı Aile Dairesi" },
        { url: "./images/hotels/room_deluxe.jpg", caption: "Yatak Odası & Yemek Masası" }
      ],
      checkInTime: "15:00",
      checkOutTime: "11:00",
      breakfastInfo: "Tam donanımlı mutfak (ocak, mikrodalga, büyük buzdolabı, yemek takımı)",
      cityTaxInfo: "Tokyo konaklama vergisi: 200 ¥ / gece",
      amenities: ["40 m² Geniş Alan (Tokyo'da Nadir!)", "Tam Mutfak", "4 Kişiye Kadar Konaklama", "Çok Dilli Resepsiyon", "Çamaşırhane"],
      platformScores: { booking: "9.2/10", agoda: "9.3/10", airbnb: "4.91/5", google: "4.7/5" },
      rooms: [
        {
          name: "4 Kişilik Aile Apart Dairesi",
          sizeSqm: 40,
          bedType: "2 Tek Yatak + 1 Ranza + Yemek Alanı",
          maxGuests: 4,
          priceMultiplier: 1.0,
          image: "./images/hotels/room_studio.jpg",
          amenities: ["Tam Mutfak", "Ayrı Küvet & Tuvalet", "Geniş Valiz Alanı", "Ücretsiz Wi-Fi"],
          breakfastIncluded: false
        }
      ],
      reviewSummary: "Tokyo'daki küçük otel odalarının aksine 40 m² geniş mutfaklı daireleriyle aileler ve 3-4 kişilik gruplar için eşsiz.",
      pros: ["Tokyo standartlarının 2 katı genişlik", "Tam donanımlı mutfak", "Aileler için çok ekonomik"],
      cons: ["Shinjuku istasyonuna 10 dk sakin yürüyüş"],
      airportTransitNote: "Haneda Limousine Bus → Shinjuku West durağından 8 dk.",
      freeCancellation: true
    },
    {
      name: "Sotetsu Fresa Inn Higashi-Shinjuku",
      propertyType: "Hostel / Ekonomik",
      neighborhood: "Higashi-Shinjuku",
      address: "7-27-9 Shinjuku, Tokyo",
      stars: 3,
      rating: 8.6,
      reviewCount: 4510,
      budgetTier: "Ekonomik (₺)",
      nightlyPriceLocal: 14500,
      currencyCode: "JPY",
      nightlyPriceTRY: 3380,
      coverImage: "./images/hotels/room_standard.jpg",
      gallery: [
        { url: "./images/hotels/room_standard.jpg", caption: "Tertemiz Kompakt Oda" },
        { url: "./images/hotels/hotel_tokyo.jpg", caption: "Self Check-in Lobisi & Bakım Barı" }
      ],
      checkInTime: "15:00",
      checkOutTime: "11:00",
      breakfastInfo: "Alt katta uygun fiyatlı Japon/Batı kahvaltı kafesi (+1.400 ¥)",
      cityTaxInfo: "Tokyo konaklama vergisi: 100-200 ¥ / gece",
      amenities: ["Metro B2 Çıkışına 1 Dk", "Ücretsiz Bakım Ürünleri Barı", "Bozuk Paralı Çamaşır Makinesi", "Hızlı Kiosk Giriş"],
      platformScores: { agoda: "8.7/10", booking: "8.6/10", google: "4.3/5" },
      rooms: [
        {
          name: "Kompakt Çift Kişilik Oda",
          sizeSqm: 13,
          bedType: "1 Semi-Double Yatak (140 cm)",
          maxGuests: 2,
          priceMultiplier: 1.0,
          image: "./images/hotels/room_standard.jpg",
          amenities: ["Hava Temizleyici", "Özel Banyo", "Pijama", "Hızlı Wi-Fi"],
          breakfastIncluded: false
        }
      ],
      reviewSummary: "Metro çıkışının tam dibinde, ücretsiz kişisel bakım ürünleri barı ve tertemiz ekonomik odalarıyla övgü alıyor.",
      pros: ["Metro çıkışına 1 dk", "Çok uygun fiyat/kalite", "Lobide ücretsiz bakım ürünleri"],
      cons: ["Büyük valizler için oda alanı kompakt"],
      airportTransitNote: "Haneda'dan Keikyu + Oedo metrosu ile 42 dk.",
      freeCancellation: true
    }
  ],
  londra: [
    {
      name: "Premier Inn London County Hall",
      propertyType: "Otel",
      neighborhood: "South Bank / London Eye",
      address: "Belvedere Road, London SE1 7PB",
      stars: 3,
      rating: 8.9,
      reviewCount: 6850,
      budgetTier: "Orta (₺₺)",
      nightlyPriceLocal: 165,
      currencyCode: "GBP",
      nightlyPriceTRY: 7600,
      coverImage: "./images/hotels/hotel_boutique.jpg",
      gallery: [
        { url: "./images/hotels/hotel_boutique.jpg", caption: "Tarihi County Hall Binası" },
        { url: "./images/hotels/room_deluxe.jpg", caption: "Premier Plus Geniş Oda" },
        { url: "./images/hotels/room_standard.jpg", caption: "Standart Aile Odası" }
      ],
      checkInTime: "15:00",
      checkOutTime: "12:00",
      breakfastInfo: "Tam İngiliz & kontinental açık büfe (16 yaş altı 2 çocuk ücretsiz!)",
      cityTaxInfo: "İngiltere'de ekstra şehir vergisi yoktur (KDV fiyata dahildir)",
      amenities: ["Big Ben'e 4 Dk Yürüyüş", "Hypnos Ortopedik Yataklar", "Çocuklara Ücretsiz Kahvaltı", "7/24 Resepsiyon", "Bagaj Odası"],
      platformScores: { tripadvisor: "4.5/5", google: "4.6/5", booking: "8.9/10", hotelscom: "9.0/10" },
      rooms: [
        {
          name: "Standart Çift Kişilik / Aile Odası",
          sizeSqm: 20,
          bedType: "1 Hypnos King Yatak (+ isteğe bağlı 2 çocuk yatağı)",
          maxGuests: 4,
          priceMultiplier: 1.0,
          image: "./images/hotels/room_standard.jpg",
          amenities: ["Karartma Perde", "Çay & Kahve Seti", "Klima", "Ücretsiz Wi-Fi"],
          breakfastIncluded: false
        },
        {
          name: "Premier Plus Oda",
          sizeSqm: 24,
          bedType: "1 Hypnos King Yatak",
          maxGuests: 2,
          priceMultiplier: 1.22,
          image: "./images/hotels/room_deluxe.jpg",
          amenities: ["Nespresso Makinesi", "Mini Buzdolabı", "Yüksek Hızlı Ultimate Wi-Fi", "Yağmur Duş"],
          breakfastIncluded: true
        }
      ],
      reviewSummary: "Big Ben ve London Eye'ın tam yanında, geniş rahat yatakları ve çocuklara ücretsiz kahvaltı avantajıyla rekor puanlı.",
      pros: ["Big Ben'e 4 dk yürüyüş", "Çok rahat yataklar", "Waterloo istasyonuna 3 dk"],
      cons: ["Hafta sonları hızlı tükenir"],
      airportTransitNote: "Elizabeth Line / Piccadilly Line ile ~50 dk.",
      freeCancellation: true
    },
    {
      name: "Soho Boutique Flat (Airbnb / Apart)",
      propertyType: "Apart / Ev",
      neighborhood: "Soho / Covent Garden",
      address: "Berwick Street, London W1F",
      stars: 4,
      rating: 9.0,
      reviewCount: 520,
      budgetTier: "Üst Segment (₺₺₺)",
      nightlyPriceLocal: 195,
      currencyCode: "GBP",
      nightlyPriceTRY: 8970,
      coverImage: "./images/hotels/room_studio.jpg",
      gallery: [
        { url: "./images/hotels/room_studio.jpg", caption: "Soho Aydınlık Salon & Mutfak" },
        { url: "./images/hotels/room_deluxe.jpg", caption: "Yatak Odası" }
      ],
      checkInTime: "15:00",
      checkOutTime: "11:00",
      breakfastInfo: "Tam mutfak; alt katta Soho'nun en sevilen kahvecileri",
      cityTaxInfo: "Ekstra şehir vergisi yok",
      amenities: ["Tam Mutfak", "Tottenham Court Rd Elizabeth Line'a 4 Dk", "Çamaşır & Kurutma", "Fiber Wi-Fi"],
      platformScores: { airbnb: "4.88/5", booking: "9.0/10", google: "4.7/5" },
      rooms: [
        {
          name: "1+1 Merkez Soho Dairesi",
          sizeSqm: 44,
          bedType: "1 King Yatak + Salon Kanepe",
          maxGuests: 3,
          priceMultiplier: 1.0,
          image: "./images/hotels/room_studio.jpg",
          amenities: ["Tam Mutfak", "Akıllı TV", "Çamaşır Makinesi", "Self Check-in"],
          breakfastIncluded: false
        }
      ],
      reviewSummary: "Heathrow'dan Elizabeth Line ile 32 dakikada kapısına inilen, Oxford Street ve tiyatrolara yürüme mesafesinde şık daire.",
      pros: ["Elizabeth Line'a 4 dk yürüyüş", "Tam mutfak & geniş yaşam alanı", "Soho kalbinde"],
      cons: ["Cuma-Cumartesi akşamları sokak hareketli olabilir"],
      airportTransitNote: "Heathrow'dan Elizabeth Line (Tottenham Court Rd) 32 dk direkt.",
      freeCancellation: true
    },
    {
      name: "Point A Hotel London Westminster",
      propertyType: "Hostel / Ekonomik",
      neighborhood: "Westminster / Lambeth",
      address: "118-120 Westminster Bridge Rd, London",
      stars: 3,
      rating: 8.5,
      reviewCount: 5210,
      budgetTier: "Ekonomik (₺)",
      nightlyPriceLocal: 112,
      currencyCode: "GBP",
      nightlyPriceTRY: 5150,
      coverImage: "./images/hotels/hotel_modern.jpg",
      gallery: [
        { url: "./images/hotels/hotel_modern.jpg", caption: "Modern Lobi & Kahve Alanı" },
        { url: "./images/hotels/room_standard.jpg", caption: "Kompakt Özel Banyolu Oda" }
      ],
      checkInTime: "15:00",
      checkOutTime: "11:00",
      breakfastInfo: "Kontinental kahvaltı (+11 £)",
      cityTaxInfo: "Ekstra şehir vergisi yok",
      amenities: ["Hızlı Wi-Fi", "Mood Aydınlatma", "7/24 Resepsiyon", "Lambeth North Metrosuna 2 Dk"],
      platformScores: { booking: "8.5/10", expedia: "8.6/10", google: "4.3/5", agoda: "8.5/10" },
      rooms: [
        {
          name: "Kompakt Çift Kişilik Oda (Pencereli)",
          sizeSqm: 13,
          bedType: "1 Çift Kişilik Yatak",
          maxGuests: 2,
          priceMultiplier: 1.0,
          image: "./images/hotels/room_standard.jpg",
          amenities: ["Klima", "Güçlü Duş", "USB Prizler", "Kasa"],
          breakfastIncluded: false
        }
      ],
      reviewSummary: "Londra merkezde temiz, modern ve bütçeyi yormayan en iyi konumlu otellerden biri.",
      pros: ["Merkeze yürüme mesafesi", "Hızlı Wi-Fi ve temiz odalar", "Uygun Londra fiyatı"],
      cons: ["Penceresiz ekonomik oda seçeneğine dikkat edin"],
      airportTransitNote: "Heathrow'dan Elizabeth Line + Bakerloo hattı.",
      freeCancellation: true
    }
  ]
};

// Ülke ve gün sayısına göre çok günlük gezi şablonları + kalınabilecek en iyi bölgeler
window.COUNTRY_ITINERARY_PACKS = {
  "italya": {
    defaultCity: "Roma",
    stayAreas: [
      { area: "Monti & Termini Çevresi", bestFor: "İlk kez gidenler & havalimanı tren kolaylığı", priceNote: "120 - 180 € / gece", transit: "Leonardo Express + Metro B + Otobüs 40/64", why: "Kolezyum'a yürüyerek 10 dk, butik restoranlar ve güvenli sokaklar." },
      { area: "Piazza Navona & Pantheon", bestFor: "Her yere yürüyerek gitmek isteyenler", priceNote: "160 - 260 € / gece", transit: "Otobüs 40, 64, 70", why: "Tarihi kalbin tam ortası; sabah erken kalabalıksız gezmek harikadır." },
      { area: "Trastevere", bestFor: "Yerel lezzetler & akşam atmosferi", priceNote: "130 - 195 € / gece", transit: "Tramvay 8 + Tren FL1", why: "Arnavut kaldırımlı sokaklar ve Roma'nın en iyi yerel trattoria'ları." }
    ],
    extraDays: [
      {
        title: "Vatikan, Castel Sant'Angelo ve Trastevere",
        overview: "Sabah Vatikan Müzeleri ve Aziz Petrus Bazilikası, öğleden sonra Tiber kıyısı ve akşam Trastevere'de geleneksel Roma mutfağı.",
        estimatedWalkingKm: 5.2,
        stops: [
          { orderIndex: 1, name: "Vatikan Müzeleri & Sistina Şapeli", localName: "Musei Vaticani", category: "Müze", shortDescription: "Michelangelo'nun freskleri ve Rafaello Odaları. Online bilet şarttır.", visitDurationMinutes: 150, recommendedTimeSlot: "09:00 - 11:30", latitude: 41.9065, longitude: 12.4536, address: "Viale Vaticano", transitTipFromPrevious: "Metro A (Turuncu) 'Ottaviano' durağı veya Otobüs 49", ticketGuide: { title: "Vatikan Müzeleri Giriş Bileti", category: "Müze", city: "Roma", priceSummary: "20 € + 5 € online (~950 ₺)", channels: [{ type: "Resmi Web Sitesi", name: "tickets.museivaticani.va", instructions: "Biletleri en az 3-4 hafta önceden sadece resmi siteden alın.", url: "https://tickets.museivaticani.va" }], touristPasses: [], validationRules: "Pasaport/kimlik ve omuz-diz kapalı kıyafet zorunludur.", insiderTips: ["Sabah 08:30-09:00 seansı en ferah zamandır."] } },
          { orderIndex: 2, name: "Aziz Petrus Bazilikası", localName: "Basilica di San Pietro", category: "Tarihi Yapı", shortDescription: "Dünyanın en büyük bazilikası (giriş ücretsiz, kubbe çıkışı 8-10 €).", visitDurationMinutes: 75, recommendedTimeSlot: "12:00 - 13:15", latitude: 41.9022, longitude: 12.4539, address: "Piazza San Pietro", transitTipFromPrevious: "10 dk yürüyüş", ticketGuide: null },
          { orderIndex: 3, name: "Castel Sant'Angelo", localName: "Castel Sant'Angelo", category: "Kale & Manzara", shortDescription: "Tiber Nehri kıyısında tarihi kale ve panoramik Roma terası.", visitDurationMinutes: 60, recommendedTimeSlot: "14:30 - 15:30", latitude: 41.9031, longitude: 12.4663, address: "Lungotevere Castello, 50", transitTipFromPrevious: "Via della Conciliazione'den 8 dk yürüyüş veya Otobüs 40/62", ticketGuide: null },
          { orderIndex: 4, name: "Trastevere & Santa Maria Meydanı", localName: "Trastevere", category: "Semt & Lezzet", shortDescription: "Roma'nın en canlı akşam semti, sokak müzisyenleri ve yerel trattoria'lar.", visitDurationMinutes: 120, recommendedTimeSlot: "17:00 - 19:30", latitude: 41.8894, longitude: 12.4700, address: "Piazza di Santa Maria in Trastevere", transitTipFromPrevious: "Otobüs 23 (Tiber kıyısı) veya 18 dk yürüyüş", ticketGuide: null }
        ]
      },
      {
        title: "Borghese Bahçeleri, İspanyol Merdivenleri & Gün Batımı",
        overview: "Sanat, park yürüyüşü, lüks vitrinler ve Pincio Terası'ndan altın saat manzarası.",
        estimatedWalkingKm: 4.9,
        stops: [
          { orderIndex: 1, name: "Galleria Borghese & Villa Borghese Parkı", localName: "Galleria Borghese", category: "Müze & Park", shortDescription: "Bernini ve Caravaggio başyapıtları ile Roma'nın en güzel parkı.", visitDurationMinutes: 120, recommendedTimeSlot: "09:30 - 11:30", latitude: 41.9142, longitude: 12.4922, address: "Piazzale Scipione Borghese, 5", transitTipFromPrevious: "Otobüs 910 (Termini'den) veya Metro A 'Spagna' + 12 dk yürüyüş", ticketGuide: null },
          { orderIndex: 2, name: "Pincio Terası & Piazza del Popolo", localName: "Terrazza del Pincio", category: "Manzara", shortDescription: "Roma çatıları ve Aziz Petrus kubbesinin en ünlü fotoğraf noktası.", visitDurationMinutes: 45, recommendedTimeSlot: "12:00 - 12:45", latitude: 41.9114, longitude: 12.4782, address: "Viale Gabriele D'Annunzio", transitTipFromPrevious: "Park içinden 10 dk keyifli yürüyüş", ticketGuide: null },
          { orderIndex: 3, name: "İspanyol Merdivenleri & Via Condotti", localName: "Piazza di Spagna", category: "Meydan & Alışveriş", shortDescription: "Tarihi merdivenler, ünlü kafeler ve ara sokak dondurmacıları.", visitDurationMinutes: 90, recommendedTimeSlot: "14:00 - 15:30", latitude: 41.9058, longitude: 12.4823, address: "Piazza di Spagna", transitTipFromPrevious: "Via del Babuino'dan 8 dk yürüyüş veya Metro A 'Flaminio → Spagna'", ticketGuide: null },
          { orderIndex: 4, name: "Giardino degli Aranci (Portakal Bahçesi)", localName: "Parco Savello", category: "Gün Batımı", shortDescription: "Aventino Tepesi'nde gün batımı ve ünlü Malta Şövalyeleri anahtar deliği.", visitDurationMinutes: 60, recommendedTimeSlot: "17:00 - 18:00", latitude: 41.8851, longitude: 12.4803, address: "Piazza Pietro D'Illiria", transitTipFromPrevious: "Metro B 'Circo Massimo' veya Otobüs 81 / 170", ticketGuide: null }
        ]
      }
    ]
  },
  "fransa": {
    defaultCity: "Paris",
    stayAreas: [
      { area: "Le Marais (3. & 4. Bölge)", bestFor: "Yürüyerek gezme, kafe ve butikler", priceNote: "160 - 250 € / gece", transit: "Metro 1 (Saint-Paul) + RER B (Châtelet)", why: "Paris'in en güvenli, şık ve canlı tarihi bölgesi." },
      { area: "Saint-Germain-des-Prés (6. Bölge)", bestFor: "Klasik Paris atmosferi & aileler", priceNote: "190 - 290 € / gece", transit: "Metro 4 + RER B (Saint-Michel)", why: "Orsay, Lüksemburg Bahçesi ve Seine nehrine yürüyüş mesafesi." },
      { area: "Gare de Lyon / Bercy (12. Bölge)", bestFor: "Bütçe dostu modern oteller", priceNote: "110 - 170 € / gece", transit: "Metro 1 & Metro 14", why: "Otomatik hızlı hatlarla 10 dk'da merkeze ulaşım, daha makul fiyatlar." }
    ],
    extraDays: [
      {
        title: "Montmartre, Sacré-Cœur ve Champs-Élysées",
        overview: "Sanatçılar tepesi Montmartre'dan başlayıp Galeries Lafayette terası ve Zafer Takı gün batımına uzanan gün.",
        estimatedWalkingKm: 5.5,
        stops: [
          { orderIndex: 1, name: "Sacré-Cœur Bazilikası & Montmartre", localName: "Basilique du Sacré-Cœur", category: "Semt & Manzara", shortDescription: "Paris'i tepeden gören beyaz bazilika ve Ressamlar Meydanı (Place du Tertre).", visitDurationMinutes: 120, recommendedTimeSlot: "09:30 - 11:30", latitude: 48.8867, longitude: 2.3431, address: "35 Rue du Chevalier de la Barre", transitTipFromPrevious: "Metro 2 'Anvers' + Füniküler veya Metro 12 'Abbesses'", ticketGuide: null },
          { orderIndex: 2, name: "Galeries Lafayette Çatı Terası & Opéra", localName: "Opéra Garnier", category: "Mimari & Manzara", shortDescription: "Ücretsiz panoramik teras ve ünlü cam kubbe.", visitDurationMinutes: 75, recommendedTimeSlot: "13:00 - 14:15", latitude: 48.8738, longitude: 2.3320, address: "40 Bd Haussmann", transitTipFromPrevious: "Metro 12 → 7 veya Otobüs 68", ticketGuide: null },
          { orderIndex: 3, name: "Champs-Élysées & Zafer Takı", localName: "Arc de Triomphe", category: "Anıt & Bulvar", shortDescription: "Zafer Takı tepesinden Eyfel Kulesi ve 12 bulvarın simetrik manzarası.", visitDurationMinutes: 90, recommendedTimeSlot: "16:00 - 17:30", latitude: 48.8738, longitude: 2.2950, address: "Place Charles de Gaulle", transitTipFromPrevious: "Metro 1 'Charles de Gaulle - Étoile' veya RER A", ticketGuide: null }
        ]
      },
      {
        title: "Notre-Dame, Sainte-Chapelle & Le Marais",
        overview: "Paris'in doğduğu Île de la Cité adası, vitray şöleni ve Le Marais sokakları.",
        estimatedWalkingKm: 4.8,
        stops: [
          { orderIndex: 1, name: "Sainte-Chapelle & Notre-Dame Çevresi", localName: "Sainte-Chapelle", category: "Tarihi Yapı", shortDescription: "13. yüzyıldan kalma büyüleyici renkli vitraylar ve Seine kitapçıları.", visitDurationMinutes: 90, recommendedTimeSlot: "09:30 - 11:00", latitude: 48.8554, longitude: 2.3450, address: "10 Bd du Palais", transitTipFromPrevious: "Metro 4 'Cité' veya RER B 'Saint-Michel'", ticketGuide: null },
          { orderIndex: 2, name: "Lüksemburg Bahçeleri", localName: "Jardin du Luxembourg", category: "Park", shortDescription: "Paris'in en zarif bahçesinde kahve molası.", visitDurationMinutes: 60, recommendedTimeSlot: "12:00 - 13:00", latitude: 48.8462, longitude: 2.3372, address: "Rue de Médicis", transitTipFromPrevious: "RER B 'Luxembourg' veya 12 dk yürüyüş", ticketGuide: null },
          { orderIndex: 3, name: "Place des Vosges & Le Marais", localName: "Place des Vosges", category: "Meydan & Semt", shortDescription: "Paris'in en eski meydanı, sanat galerileri ve falafel/pastane durakları.", visitDurationMinutes: 120, recommendedTimeSlot: "15:00 - 17:00", latitude: 48.8556, longitude: 2.3655, address: "Place des Vosges", transitTipFromPrevious: "Otobüs 96 veya Metro 1 'Saint-Paul'", ticketGuide: null }
        ]
      }
    ]
  },
  "japonya": {
    defaultCity: "Tokyo",
    stayAreas: [
      { area: "Shinjuku", bestFor: "İlk kez gidenler & tüm tren/otobüs bağlantıları", priceNote: "15.000 - 26.000 ¥ / gece", transit: "JR Yamanote (JY) + Limousine Bus #3", why: "Tokyo'nun her köşesine ve Fuji/Hakone turlarına direkt aktarma merkezi." },
      { area: "Ginza", bestFor: "Sakin, lüks ve güvenli aile konaklaması", priceNote: "25.000 - 42.000 ¥ / gece", transit: "Keikyu + Asakusa Metro (A)", why: "Haneda'ya direkt ulaşım, tertemiz geniş bulvarlar ve harika restoranlar." },
      { area: "Asakusa", bestFor: "Ekonomik bütçe & geleneksel atmosfer", priceNote: "10.000 - 16.000 ¥ / gece", transit: "Toei Asakusa (A) + Ginza Metro (G)", why: "Geleneksel tapınak çevresi ve çok makul otel fiyatları." }
    ],
    extraDays: [
      {
        title: "Asakusa, Akihabara ve Ginza",
        overview: "Geleneksel Senso-ji tapınağından teknoloji merkezi Akihabara'ya ve akşam Ginza ışıklarına.",
        estimatedWalkingKm: 5.6,
        stops: [
          { orderIndex: 1, name: "Senso-ji Tapınağı & Nakamise Çarşısı", localName: "浅草寺", category: "Tapınak", shortDescription: "Tokyo'nun en eski Budist tapınağı ve geleneksel sokak lezzetleri.", visitDurationMinutes: 100, recommendedTimeSlot: "09:00 - 10:40", latitude: 35.7148, longitude: 139.7967, address: "2-3-1 Asakusa, Taito", transitTipFromPrevious: "Ginza Metro (G19) veya Asakusa Metro (A18)", ticketGuide: null },
          { orderIndex: 2, name: "Akihabara Elektronik & Anime Bölgesi", localName: "秋葉原", category: "Kültür & Alışveriş", shortDescription: "Elektronik mağazaları, retro oyunlar ve temalı kafeler.", visitDurationMinutes: 120, recommendedTimeSlot: "13:00 - 15:00", latitude: 35.6984, longitude: 139.7731, address: "Sotokanda, Chiyoda", transitTipFromPrevious: "Tsukuba Express veya Ginza Hattı → JR Yamanote", ticketGuide: null },
          { orderIndex: 3, name: "Ginza Akşam Yürüyüşü", localName: "銀座", category: "Semt & Yemek", shortDescription: "Mimari harikası mağazalar, suşi ve ramen durakları.", visitDurationMinutes: 120, recommendedTimeSlot: "17:00 - 19:00", latitude: 35.6717, longitude: 139.7650, address: "Ginza, Chuo-ku", transitTipFromPrevious: "JR Yamanote (JY) 'Yurakucho' (2 durak)", ticketGuide: null }
        ]
      }
    ]
  }
};



