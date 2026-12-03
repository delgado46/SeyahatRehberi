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

// Ülkelere göre para birimi, varsayılan şehir, koordinat, yerel ulaşım uygulaması ve acil durum haritası
window.COUNTRY_CURRENCY_MAP = {
  "italya": { code: "EUR", symbol: "€", tryRate: 38, defaultCity: "Roma", coords: [41.8902, 12.4922], transitApp: "Trenitalia / MooneyGo", emergency: "112", plug: "Tip C/F/L (230V)" },
  "fransa": { code: "EUR", symbol: "€", tryRate: 38, defaultCity: "Paris", coords: [48.8566, 2.3522], transitApp: "Bonjour RATP / SNCF Connect", emergency: "112", plug: "Tip C/E (230V)" },
  "almanya": { code: "EUR", symbol: "€", tryRate: 38, defaultCity: "Berlin", coords: [52.5200, 13.4050], transitApp: "DB Navigator / BVG", emergency: "112", plug: "Tip C/F (230V)" },
  "birlesik krallik": { code: "GBP", symbol: "£", tryRate: 46, defaultCity: "Londra", coords: [51.5074, -0.1278], transitApp: "TfL Go / Citymapper", emergency: "999", plug: "Tip G (İngiliz adaptörü gerekir)" },
  "ingiltere": { code: "GBP", symbol: "£", tryRate: 46, defaultCity: "Londra", coords: [51.5074, -0.1278], transitApp: "TfL Go / Citymapper", emergency: "999", plug: "Tip G (İngiliz adaptörü gerekir)" },
  "ispanya": { code: "EUR", symbol: "€", tryRate: 38, defaultCity: "Barselona", coords: [41.3851, 2.1734], transitApp: "TMB App / Renfe", emergency: "112", plug: "Tip C/F (230V)" },
  "hollanda": { code: "EUR", symbol: "€", tryRate: 38, defaultCity: "Amsterdam", coords: [52.3676, 4.9041], transitApp: "NS / 9292 / GVB", emergency: "112", plug: "Tip C/F (230V)" },
  "avusturya": { code: "EUR", symbol: "€", tryRate: 38, defaultCity: "Viyana", coords: [48.2082, 16.3738], transitApp: "WienMobil / ÖBB Scotty", emergency: "112", plug: "Tip C/F (230V)" },
  "cekya": { code: "CZK", symbol: "Kč", tryRate: 1.5, defaultCity: "Prag", coords: [50.0755, 14.4378], transitApp: "PID Lítačka", emergency: "112", plug: "Tip C/E (230V)" },
  "macaristan": { code: "HUF", symbol: "Ft", tryRate: 0.095, defaultCity: "Budapeşte", coords: [47.4979, 19.0402], transitApp: "BudapestGO", emergency: "112", plug: "Tip C/F (230V)" },
  "yunanistan": { code: "EUR", symbol: "€", tryRate: 38, defaultCity: "Atina", coords: [37.9838, 23.7275], transitApp: "OASA Telematics / Ath.ena Card", emergency: "112", plug: "Tip C/F (230V)" },
  "isvicre": { code: "CHF", symbol: "CHF", tryRate: 41, defaultCity: "Zürih", coords: [47.3769, 8.5417], transitApp: "SBB Mobile", emergency: "112", plug: "Tip J (İnce 2 uçlu Türk fişi uyar)" },
  "belcika": { code: "EUR", symbol: "€", tryRate: 38, defaultCity: "Brüksel", coords: [50.8503, 4.3517], transitApp: "SNCB / STIB-MIVB", emergency: "112", plug: "Tip C/E (230V)" },
  "portekiz": { code: "EUR", symbol: "€", tryRate: 38, defaultCity: "Lizbon", coords: [38.7223, -9.1393], transitApp: "Carris / Navegante", emergency: "112", plug: "Tip C/F (230V)" },
  "japonya": { code: "JPY", symbol: "¥", tryRate: 0.23, defaultCity: "Tokyo", coords: [35.6762, 139.6503], transitApp: "Apple Cüzdan Suica / Japan Travel", emergency: "110 / 119", plug: "Tip A (100V, adaptör gerekir)" },
  "guney kore": { code: "KRW", symbol: "₩", tryRate: 0.026, defaultCity: "Seul", coords: [37.5665, 126.9780], transitApp: "Naver Map / KakaoMap / T-money", emergency: "112 / 119", plug: "Tip C/F (Türkiye ile uyumlu)" },
  "tayland": { code: "THB", symbol: "฿", tryRate: 1.05, defaultCity: "Bangkok", coords: [13.7563, 100.5018], transitApp: "Grab / ViaBus", emergency: "1155", plug: "Tip A/B/C" },
  "singapur": { code: "SGD", symbol: "S$", tryRate: 26.5, defaultCity: "Singapur", coords: [1.3521, 103.8198], transitApp: "SimplyGo / Grab", emergency: "999", plug: "Tip G (adaptör gerekir)" },
  "bae": { code: "AED", symbol: "AED", tryRate: 9.6, defaultCity: "Dubai", coords: [25.2048, 55.2708], transitApp: "RTA S'hail / Careem / Nol Kart", emergency: "999", plug: "Tip G (İngiliz adaptörü gerekir)" },
  "katar": { code: "QAR", symbol: "QAR", tryRate: 9.7, defaultCity: "Doha", coords: [25.2854, 51.5310], transitApp: "Karwa / Doha Metro", emergency: "999", plug: "Tip G (adaptör gerekir)" },
  "suudi arabistan": { code: "SAR", symbol: "SAR", tryRate: 9.4, defaultCity: "Riyad", coords: [24.7136, 46.6753], transitApp: "Uber / Careem / Darb", emergency: "911", plug: "Tip G (adaptör gerekir)" },
  "misir": { code: "EGP", symbol: "EGP", tryRate: 0.72, defaultCity: "Kahire", coords: [30.0444, 31.2357], transitApp: "Uber / Careem", emergency: "122", plug: "Tip C/F (230V)" },
  "fas": { code: "MAD", symbol: "MAD", tryRate: 3.6, defaultCity: "Marakeş", coords: [31.6295, -7.9811], transitApp: "ONCF / InDrive", emergency: "19", plug: "Tip C/E (230V)" },
  "abd": { code: "USD", symbol: "$", tryRate: 35.5, defaultCity: "New York", coords: [40.7128, -74.0060], transitApp: "OMNY / Google Maps / Uber", emergency: "911", plug: "Tip A/B (120V, adaptör gerekir)" },
  "kanada": { code: "CAD", symbol: "CA$", tryRate: 25.5, defaultCity: "Toronto", coords: [43.6532, -79.3832], transitApp: "Presto / Transit App", emergency: "911", plug: "Tip A/B (120V, adaptör gerekir)" },
  "polonya": { code: "PLN", symbol: "zł", tryRate: 8.8, defaultCity: "Varşova", coords: [52.2297, 21.0122], transitApp: "Jakdojade", emergency: "112", plug: "Tip C/E (230V)" },
  "isvec": { code: "SEK", symbol: "kr", tryRate: 3.3, defaultCity: "Stockholm", coords: [59.3293, 18.0686], transitApp: "SL App", emergency: "112", plug: "Tip C/F (230V)" },
  "danimarka": { code: "DKK", symbol: "kr", tryRate: 5.1, defaultCity: "Kopenhag", coords: [55.6761, 12.5683], transitApp: "DOT Tickets / Rejseplanen", emergency: "112", plug: "Tip C/E/K (230V)" },
  "norvec": { code: "NOK", symbol: "kr", tryRate: 3.2, defaultCity: "Oslo", coords: [59.9139, 10.7522], transitApp: "Ruter / Vy", emergency: "112", plug: "Tip C/F (230V)" },
  "irlanda": { code: "EUR", symbol: "€", tryRate: 38, defaultCity: "Dublin", coords: [53.3498, -6.2603], transitApp: "TFI Live / Leap Card", emergency: "112", plug: "Tip G (adaptör gerekir)" },
  "sirbistan": { code: "RSD", symbol: "RSD", tryRate: 0.32, defaultCity: "Belgrad", coords: [44.7866, 20.4489], transitApp: "BeogradPlus / Yandex Go", emergency: "112", plug: "Tip C/F (230V)" },
  "gurcistan": { code: "GEL", symbol: "₾", tryRate: 13, defaultCity: "Tiflis", coords: [41.7151, 44.8271], transitApp: "Bolt / Yandex Go", emergency: "112", plug: "Tip C/F (230V)" },
  "azerbaycan": { code: "AZN", symbol: "₼", tryRate: 20.8, defaultCity: "Bakü", coords: [40.4093, 49.8671], transitApp: "BakıKart / Bolt", emergency: "112", plug: "Tip C/F (230V)" },
  "turkiye": { code: "TRY", symbol: "₺", tryRate: 1, defaultCity: "İstanbul", coords: [41.0082, 28.9784], transitApp: "İstanbulkart / BiTaksi", emergency: "112", plug: "Tip C/F (230V)" }
};

// Ek Ülke & Şehir Varış Rehberleri (Hat numaraları, duraklar ve bilet rehberleriyle)
Object.assign(window.TRAVEL_DB.arrivals, {
  amsterdam: {
    airportName: "Amsterdam Schiphol Havalimanı",
    airportCode: "AMS",
    city: "Amsterdam",
    country: "Hollanda",
    currencyCode: "EUR",
    summary: "Schiphol'den Amsterdam Centraal'a en hızlı ulaşım NS treni (14-17 dk). Müzeler Bölgesi / Leidseplein için 397 numaralı Airport Express otobüsü doğrudan kapıya gider. Tüm araçlarda doğrudan Apple Pay / temassız kart (OVpay) geçer!",
    steps: [
      { stepNumber: 1, title: "Pasaport ve Bagaj", detail: "Schiphol tek devasa terminalden oluşur; 'Arrivals / Baggage' yönlendirmesini izleyerek doğrudan Schiphol Plaza'ya çıkarsınız.", estimatedMinutes: 25, tip: "Schengen dışı uçuşlarda pasaport kontrolü 20-35 dk sürebilir." },
      { stepNumber: 2, title: "OVpay Temassız Geçiş (Bilet Almadan)", detail: "Hollanda'daki tüm tren, tramvay ve otobüslerde (397 dahil) iPhone Apple Pay veya temassız kredi kartınızla girişte ve çıkışta okutarak geçebilirsiniz.", estimatedMinutes: 2, tip: "Sarı direklerde (NS) mutlaka hem binerken hem inerken aynı kartı okutun." },
      { stepNumber: 3, title: "Perona İniş (Tren veya Otobüs 397)", detail: "Centraal treni için Schiphol Plaza alt katındaki sarı 'Trains' tabelasını, 397 otobüsü için Plaza dışı B17 peronunu izleyin.", estimatedMinutes: 5, tip: "Müzeler Bölgesi / Vondelpark otelleri için 397 otobüsü trenden daha pratiktir." }
    ],
    touristPasses: [
      { name: "Amsterdam Travel Ticket (1/2/3 Gün)", durationText: "24 / 48 / 72 Saat", priceText: "18 € / 24 € / 30 €", savingsNote: "Schiphol treni + 397 otobüsü + tüm şehir içi GVB tramvay/metro/vapur sınırsız.", whereToBuy: "Schiphol Plaza sarı NS otomatları" }
    ],
    transportOptions: [
      {
        mode: "Tren",
        providerName: "NS (Hollanda Demiryolları)",
        routeLineName: "NS Intercity / Sprinter → Tramvay 2 / 12",
        estimatedMinutes: 17,
        estimatedCostLocal: 5.9,
        currencyCode: "EUR",
        estimatedCostTRY: 225,
        transfersCount: 0,
        operatingHours: "7/24 (Gündüz her 10 dk, gece saatlik)",
        luggageFriendliness: "Çok Yüksek",
        boardingPoint: "Schiphol Plaza Alt Kat (Peron 1-3)",
        notes: "En hızlı ve en ekonomik seçenek; 15 dakikada doğrudan Amsterdam Centraal garına ulaşır.",
        transitLegs: [
          { vehicleType: "train", lineCode: "NS Intercity / Sprinter", fromStop: "Schiphol Airport (Peron 1/2)", toStop: "Amsterdam Centraal", direction: "Amsterdam Centraal yönü", durationMin: 15 },
          { vehicleType: "tram", lineCode: "Tramvay 2 veya 12", fromStop: "Centraal Station (Ön Meydan)", toStop: "Dam / Spui / Leidseplein / Museumplein", direction: "Nieuw Sloten / Amstelstation yönü", durationMin: 12 }
        ],
        ticketGuide: {
          title: "NS Schiphol – Amsterdam Centraal Treni",
          category: "Havalimanı Ulaşımı",
          city: "Amsterdam",
          priceSummary: "5,90 € (~225 ₺) • Temassız kartla ekstra kart ücreti yok",
          channels: [
            { type: "Temassız Kart / Apple Pay", name: "OVpay Direkt Geçiş", instructions: "Bilet almadan doğrudan sarı NS okuyucusuna Apple Pay / banka kartınızı dokundurun." },
            { type: "Resmi Mobil Uygulama", name: "NS App", instructions: "Online QR bilet alabilirsiniz (kağıt biletlerde +1 € basım ücreti vardır).", url: "https://www.ns.nl" }
          ],
          touristPasses: [],
          validationRules: "Hem inişte hem binişte aynı kartı okutmayı unutmayın (aksi halde 20 € ceza kesilir).",
          insiderTips: ["OVpay temassız ödeme kağıt biletten 1 € daha ucuzdur."]
        }
      },
      {
        mode: "Otobüs",
        providerName: "Connexxion / Amsterdam Airport Express",
        routeLineName: "Otobüs 397 (Gündüz) / N97 (Gece)",
        estimatedMinutes: 32,
        estimatedCostLocal: 6.5,
        currencyCode: "EUR",
        estimatedCostTRY: 247,
        transfersCount: 0,
        operatingHours: "397: 05:00 - 00:30 • N97: 00:30 - 05:00",
        luggageFriendliness: "Çok Yüksek (geniş valiz rafları + Wi-Fi)",
        boardingPoint: "Schiphol Plaza Çıkışı, Peron B17",
        notes: "Museumplein (Rijksmuseum / Van Gogh), Leidseplein ve Elandsgracht'a aktarmasız kırmızı ekspres otobüs!",
        transitLegs: [
          { vehicleType: "bus", lineCode: "Otobüs 397 (veya Gece N97)", fromStop: "Schiphol Plaza — Peron B17", toStop: "Museumplein / Rijksmuseum / Leidseplein", direction: "Amsterdam Elandsgracht (Airport Express)", durationMin: 32 }
        ],
        ticketGuide: {
          title: "Amsterdam Airport Express 397 / N97",
          category: "Havalimanı Ulaşımı",
          city: "Amsterdam",
          priceSummary: "6,50 € (~247 ₺) • Gidiş-Dönüş 11,75 €",
          channels: [
            { type: "Temassız Kart / Apple Pay", name: "Otobüs İçi OVpay", instructions: "Ön kapıdan binip kartınızı/iPhone'unuzu okutun; inerken de okutun." }
          ],
          touristPasses: [],
          validationRules: "Her 7-8 dakikada bir kalkar; gece saatlerinde aynı güzergahta N97 çalışır.",
          insiderTips: ["Kanal bölgesi veya Müzeler Meydanı'nda kalıyorsanız Centraal aktarmasından kurtarır."]
        }
      },
      {
        mode: "Taksi",
        providerName: "Resmi Schiphol Taksi / Uber",
        routeLineName: "Kapıdan Kapıya Direkt",
        estimatedMinutes: 25,
        estimatedCostLocal: 52,
        currencyCode: "EUR",
        estimatedCostTRY: 1975,
        transfersCount: 0,
        operatingHours: "7/24",
        luggageFriendliness: "Çok Yüksek",
        boardingPoint: "Schiphol Plaza Resmi Taksi Çıkışı",
        notes: "Uber uygulaması Amsterdam'da çok yaygın ve resmi taksiden genelde %15-20 daha ekonomiktir.",
        transitLegs: [
          { vehicleType: "taxi", lineCode: "Uber / Resmi Taksi", fromStop: "Schiphol Plaza Pick-up", toStop: "Konaklama Kapısı", direction: "Direkt Transfer", durationMin: 25 }
        ],
        ticketGuide: {
          title: "Amsterdam Taksi / Uber",
          category: "Havalimanı Ulaşımı",
          city: "Amsterdam",
          priceSummary: "45 - 60 € (~1.975 ₺)",
          channels: [{ type: "Resmi Mobil Uygulama", name: "Uber / Bolt", instructions: "Bagaj sonrası uygulamadan sabit fiyatla araç çağırabilirsiniz." }],
          touristPasses: [],
          validationRules: "Sadece mavi plakalı lisanslı taksilere binin.",
          insiderTips: ["3-4 kişiyseniz otel kapısına kadar çok pratiktir."]
        }
      }
    ]
  },
  viyana: {
    airportName: "Viyana Uluslararası Havalimanı (Schwechat)",
    airportCode: "VIE",
    city: "Viyana",
    country: "Avusturya",
    currencyCode: "EUR",
    summary: "Viyana merkeze en ekonomik ve hızlı tren ÖBB S-Bahn S7 (4,50 €) ve Railjet'tir! Yeşil CAT treni (14,90 €) sadece 7 dk daha hızlıdır ama 3 kat pahalıdır.",
    steps: [
      { stepNumber: 1, title: "Pasaport ve Bagaj", detail: "Terminal 1 veya Terminal 3'ten çıkıp alt kattaki 'ÖBB Trains' (kırmızı tabela) yönlendirmesini takip edin.", estimatedMinutes: 25, tip: "Yeşil CAT gişelerine yönlendiren satıcılar yerine kırmızı ÖBB otomatlarından 4,50 €'ya S7/Railjet alabilirsiniz." },
      { stepNumber: 2, title: "Bilet Seçimi (ÖBB / WienMobil)", detail: "Viyana şehir içi günlük kartınız varsa sadece havalimanı eklentisi (2,10 €) almanız yeterlidir; yoksa tek yön 4,50 €.", estimatedMinutes: 4, tip: "WienMobil uygulamasından tüm metro/tramvay/otobüs biletleri saniyeler içinde alınır." }
    ],
    touristPasses: [
      { name: "Wiener Linien 24 / 48 / 72 Saat Kartı", durationText: "72 Saat", priceText: "17,10 €", savingsNote: "Şehir içi tüm U-Bahn, tramvay ve otobüsler sınırsız (havalimanı için +2,10 € ek bilet).", whereToBuy: "WienMobil uygulaması veya metro otomatları" }
    ],
    transportOptions: [
      {
        mode: "Tren",
        providerName: "ÖBB (Avusturya Demiryolları)",
        routeLineName: "S-Bahn S7 / Railjet (RJ) → Metro U1 / U3",
        estimatedMinutes: 22,
        estimatedCostLocal: 4.5,
        currencyCode: "EUR",
        estimatedCostTRY: 171,
        transfersCount: 0,
        operatingHours: "04:50 - 00:30",
        luggageFriendliness: "Çok Yüksek",
        boardingPoint: "Flughafen Wien Tren İstasyonu (Alt Kat)",
        notes: "Railjet 15 dk'da Wien Hauptbahnhof'a (Metro U1), S-Bahn S7 ise 25 dk'da Wien Mitte / Landstraße (Metro U3/U4) merkezine gider!",
        transitLegs: [
          { vehicleType: "train", lineCode: "ÖBB Railjet / S-Bahn S7", fromStop: "Flughafen Wien (VIE)", toStop: "Wien Hauptbahnhof (RJ) veya Wien Mitte (S7)", direction: "Wien Hbf / Floridsdorf yönü", durationMin: 20 },
          { vehicleType: "metro", lineCode: "U-Bahn U1 / U3", fromStop: "Hauptbahnhof (U1) / Wien Mitte (U3)", toStop: "Stephansplatz (Tarihi Merkez)", direction: "Leopoldau (U1) / Ottakring (U3)", durationMin: 6 }
        ],
        ticketGuide: {
          title: "ÖBB S7 / Railjet Havalimanı Bileti",
          category: "Havalimanı Ulaşımı",
          city: "Viyana",
          priceSummary: "4,50 € (~171 ₺) • Şehir içi metro aktarması dahil",
          channels: [
            { type: "Resmi Mobil Uygulama", name: "ÖBB Tickets / WienMobil", instructions: "'Flughafen Wien → Wien' seçerek 4,50 €'ya QR bilet alın.", url: "https://www.oebb.at" },
            { type: "Bilet Otomatı", name: "Kırmızı ÖBB Otomatları", instructions: "İngilizce dil seçip 'Vienna City + Airport' alın." }
          ],
          touristPasses: [],
          validationRules: "Viyana'da turnike yoktur ancak sivil kontrolör sık gezer; kağıt bileti mavi kutuda damgalatın.",
          insiderTips: ["14,90 €'luk CAT yerine 4,50 €'luk ÖBB Railjet/S7 aynı güzergahta neredeyse aynı hızdadır."]
        }
      },
      {
        mode: "Havalimanı Servisi",
        providerName: "Vienna Airport Lines (Postbus)",
        routeLineName: "Otobüs VAL 1 / VAL 2 / VAL 3",
        estimatedMinutes: 35,
        estimatedCostLocal: 10.5,
        currencyCode: "EUR",
        estimatedCostTRY: 400,
        transfersCount: 0,
        operatingHours: "7/24 (VAL 2 Morzinplatz gece de çalışır)",
        luggageFriendliness: "Çok Yüksek",
        boardingPoint: "Terminal 3 Geliş Çıkışı, Peron 4-6",
        notes: "VAL 2 doğrudan şehir merkezi Morzinplatz/Schwedenplatz'a, VAL 1 Westbahnhof'a gider.",
        transitLegs: [
          { vehicleType: "bus", lineCode: "Otobüs VAL 2 (Merkez) / VAL 1", fromStop: "VIE Terminal 3 — Peron 4/5", toStop: "Morzinplatz / Schwedenplatz (Merkez)", direction: "Wien Morzinplatz / Westbahnhof", durationMin: 30 }
        ],
        ticketGuide: {
          title: "Vienna Airport Lines (VAL 1/2/3)",
          category: "Havalimanı Ulaşımı",
          city: "Viyana",
          priceSummary: "10,50 € (~400 ₺) • Gidiş-Dönüş 17,50 €",
          channels: [{ type: "Resmi Web Sitesi", name: "viennaairportlines.at", instructions: "Online veya otobüs şoföründen kartla alınabilir.", url: "https://www.viennaairportlines.at" }],
          touristPasses: [],
          validationRules: "Binişte QR kodu gösterin.",
          insiderTips: ["Gece geç inişlerde VAL 2 doğrudan merkeze gittiği için çok rahattır."]
        }
      }
    ]
  },
  atina: {
    airportName: "Atina Eleftherios Venizelos Havalimanı",
    airportCode: "ATH",
    city: "Atina",
    country: "Yunanistan",
    currencyCode: "EUR",
    summary: "Atina merkeze (Syntagma / Monastiraki) en hızlı seçenek Metro M3 (Mavi Hat, 9 €), en ekonomik ve 7/24 çalışan seçenek ise X95 numaralı ekspres otobüstür (5,50 €).",
    steps: [
      { stepNumber: 1, title: "Pasaport ve Bagaj", detail: "Ana terminal geliş katından çıktıktan sonra metro için üst köprüden 'Trains / Metro' oklarını, X95 otobüsü için Kapı 4-5 çıkışını izleyin.", estimatedMinutes: 25, tip: "Bilet gişesi hemen metro köprüsünün ucunda ve X95 durağının yanındadır." },
      { stepNumber: 2, title: "Metro M3 veya Otobüs X95 Seçimi", detail: "Syntagma/Plaka/Monastiraki otelleri için Metro M3 (40 dk) trafiksizdir; gece inişlerinde X95 7/24 çalışır.", estimatedMinutes: 5, tip: "Atina metrosunda çantanızı önde tutun." }
    ],
    touristPasses: [
      { name: "Atina 3 Günlük Turist Bileti (Havalimanı Dahil)", durationText: "72 Saat", priceText: "20 €", savingsNote: "Havalimanı gidiş-dönüş Metro M3/X95 + 3 gün tüm şehir içi metro, tramvay ve otobüs sınırsız!", whereToBuy: "Havalimanı Metro/Otobüs gişesi" }
    ],
    transportOptions: [
      {
        mode: "Metro",
        providerName: "STASY Atina Metrosu",
        routeLineName: "Metro M3 (Mavi Hat — Direkt Syntagma & Monastiraki)",
        estimatedMinutes: 40,
        estimatedCostLocal: 9,
        currencyCode: "EUR",
        estimatedCostTRY: 342,
        transfersCount: 0,
        operatingHours: "06:10 - 23:34 (36 dakikada bir)",
        luggageFriendliness: "Yüksek",
        boardingPoint: "Havalimanı Metro İstasyonu (Üst Geçit)",
        notes: "Trafiksiz, doğrudan Syntagma Meydanı ve Akropolis/Monastiraki bölgesine gider.",
        transitLegs: [
          { vehicleType: "metro", lineCode: "Metro M3 (Mavi Hat)", fromStop: "Athens Airport (ATH)", toStop: "Syntagma / Monastiraki", direction: "Dimotiko Theatro (Pire) yönü", durationMin: 40 }
        ],
        ticketGuide: {
          title: "Atina Metro M3 Havalimanı Bileti",
          category: "Havalimanı Ulaşımı",
          city: "Atina",
          priceSummary: "9 € (~342 ₺) • Gidiş-Dönüş 16 €",
          channels: [
            { type: "Bilet Otomatı", name: "OASA Ath.ena Ticket Otomatları", instructions: "İngilizce menüden 'Airport Metro Ticket' veya '3-Day Tourist Ticket (20 €)' seçin." },
            { type: "Temassız Kart / Apple Pay", name: "Turnike Temassız Geçiş", instructions: "Turnikelerde doğrudan temassız banka kartı / Apple Pay okutulabilir." }
          ],
          touristPasses: [],
          validationRules: "Bileti turnikede hem girişte hem çıkışta okutun.",
          insiderTips: ["3 gün kalacaksanız 20 €'luk turist bileti gidiş-dönüş havalimanı dahil en karlı seçenektir."]
        }
      },
      {
        mode: "Otobüs",
        providerName: "OASA Express Bus",
        routeLineName: "Otobüs X95 (Syntagma) / X96 (Pire Limanı)",
        estimatedMinutes: 55,
        estimatedCostLocal: 5.5,
        currencyCode: "EUR",
        estimatedCostTRY: 210,
        transfersCount: 0,
        operatingHours: "7/24 (15-20 dakikada bir)",
        luggageFriendliness: "Orta",
        boardingPoint: "Geliş Katı Kapı 4 ile 5 Arası",
        notes: "7/24 çalışan en ucuz seçenek! X95 Syntagma Meydanı'na, X96 ise doğrudan adalara giden Pire feribot limanına gider.",
        transitLegs: [
          { vehicleType: "bus", lineCode: "Otobüs X95 (Merkez)", fromStop: "ATH Geliş Kapısı 4-5", toStop: "Syntagma Meydanı (Son Durak)", direction: "Syntagma Express", durationMin: 55 },
          { vehicleType: "bus", lineCode: "Otobüs X96 (Liman)", fromStop: "ATH Geliş Kapısı 4-5", toStop: "Pire Feribot Limanı (Piraeus)", direction: "Piraeus Express (Adalar için)", durationMin: 75 }
        ],
        ticketGuide: {
          title: "OASA X95 / X96 Havalimanı Otobüsü",
          category: "Havalimanı Ulaşımı",
          city: "Atina",
          priceSummary: "5,50 € (~210 ₺)",
          channels: [
            { type: "Fiziksel Gişe", name: "Kapı 5 Yanı Otobüs Gişesi", instructions: "Durak başındaki beyaz kulübeden kart/nakit ile alın veya otobüste temassız kart okutun." }
          ],
          touristPasses: [],
          validationRules: "Binişte otobüs içindeki mavi cihazda okutun.",
          insiderTips: ["Gece 23:30 sonrası metro kapandığında tek ekonomik toplu taşıma X95'tir."]
        }
      },
      {
        mode: "Taksi",
        providerName: "Atina Resmi Sarı Taksi / Uber / FreeNow",
        routeLineName: "Sabit Merkez Tarifesi",
        estimatedMinutes: 35,
        estimatedCostLocal: 40,
        currencyCode: "EUR",
        estimatedCostTRY: 1520,
        transfersCount: 0,
        operatingHours: "7/24",
        luggageFriendliness: "Çok Yüksek",
        boardingPoint: "Geliş Katı Kapı 3 Resmi Taksi Sırası",
        notes: "Gündüz (05:00-00:00) 40 €, gece (00:00-05:00) 55 € resmi sabit tarifedir (otoyol ve bagaj dahil).",
        transitLegs: [
          { vehicleType: "taxi", lineCode: "Resmi Sarı Taksi / Uber", fromStop: "ATH Kapı 3 Taksi Durağı", toStop: "Konaklama Kapısı", direction: "Sabit 40 € Gündüz / 55 € Gece", durationMin: 35 }
        ],
        ticketGuide: {
          title: "Atina Havalimanı Taksisi",
          category: "Havalimanı Ulaşımı",
          city: "Atina",
          priceSummary: "40 € (Gündüz) / 55 € (Gece)",
          channels: [{ type: "Resmi Mobil Uygulama", name: "Uber / FreeNow", instructions: "Atina'da Uber resmi sarı taksi çağırır, fiyat uygulama içinde güvenlidir." }],
          touristPasses: [],
          validationRules: "Otoyol ve bagaj sabit 40 €'ya dahildir, ekstra ücret ödenmez.",
          insiderTips: ["3-4 kişi için metroya çok yakın maliyetle doğrudan otele gider."]
        }
      }
    ]
  },
  prag: {
    airportName: "Prag Václav Havel Havalimanı",
    airportCode: "PRG",
    city: "Prag",
    country: "Çekya",
    currencyCode: "CZK",
    summary: "Prag'da havalimanına tren/metro yoktur; en hızlı ve ucuz yol 59 numaralı Troleybüs ile Nádraží Veleslavín'e inip Metro A (Yeşil Hat) ile Eski Şehir'e geçmektir (toplam 40 CZK ≈ 60 ₺!).",
    steps: [
      { stepNumber: 1, title: "Pasaport ve Bagaj", detail: "Türkiye uçuşları Terminal 1'e iner. Çıkış kapısının hemen önünde 59 nolu troleybüs ve AE otobüs durakları yer alır.", estimatedMinutes: 25, tip: "Havalimanı döviz bürolarından para bozdurmayın; Prag'da her yerde kart/Apple Pay geçer." },
      { stepNumber: 2, title: "PID Bilet Alımı (40 CZK)", detail: "PID Lítačka uygulamasından veya duraktaki sarı otomattan 90 dakikalık (40 CZK) bilet alın — hem 59 nolu otobüste hem Metro A'da geçer!", estimatedMinutes: 3, tip: "Büyük valiz (25x45x70 cm üstü) için +20 CZK bagaj bileti almayı unutmayın." }
    ],
    touristPasses: [
      { name: "Prag 24 / 72 Saatlik Toplu Taşıma Bileti", durationText: "72 Saat", priceText: "330 CZK (~495 ₺)", savingsNote: "Havalimanı 59 nolu hat + tüm metro, tramvay ve otobüsler sınırsız (valiz dahil!).", whereToBuy: "PID Lítačka uygulaması veya sarı otomat" }
    ],
    transportOptions: [
      {
        mode: "Otobüs",
        providerName: "DPP Prag Toplu Taşıma",
        routeLineName: "Troleybüs 59 → Metro A (Yeşil Hat)",
        estimatedMinutes: 35,
        estimatedCostLocal: 40,
        currencyCode: "CZK",
        estimatedCostTRY: 60,
        transfersCount: 1,
        operatingHours: "04:15 - 23:30 (Gece: Otobüs 910)",
        luggageFriendliness: "Yüksek (alçak tabanlı geniş troleybüs)",
        boardingPoint: "Terminal 1 Çıkış D/E/F Önü",
        notes: "En ucuz ve en hızlı yol! 59 nolu hat 17 dk'da Metro A'ya bağlanır; Staroměstská (Eski Şehir) 12 dk sürer.",
        transitLegs: [
          { vehicleType: "bus", lineCode: "Troleybüs 59", fromStop: "Terminal 1 (Letiště)", toStop: "Nádraží Veleslavín", direction: "Nádraží Veleslavín (Metro A)", durationMin: 17 },
          { vehicleType: "metro", lineCode: "Metro A (Yeşil)", fromStop: "Nádraží Veleslavín", toStop: "Malostranská / Staroměstská / Můstek", direction: "Depo Hostivař yönü", durationMin: 14 }
        ],
        ticketGuide: {
          title: "DPP 90 Dakikalık Bilet (59 + Metro A)",
          category: "Havalimanı Ulaşımı",
          city: "Prag",
          priceSummary: "40 CZK (~60 ₺) • 72 Saatlik kart 330 CZK",
          channels: [
            { type: "Resmi Mobil Uygulama", name: "PID Lítačka", instructions: "Binişten 2 dakika önce uygulamada aktif edin (2 dk aktivasyon süresi vardır!)." },
            { type: "Temassız Kart / Apple Pay", name: "Otobüs İçi Turuncu Okuyucu", instructions: "Troleybüs 59 içindeki turuncu cihazdan temassız kartla bilet basılabilir." }
          ],
          touristPasses: [],
          validationRules: "Kağıt bileti otobüste sarı kutuya okutun; kontrolör cezası 1.000 CZK'dır.",
          insiderTips: ["24 saatlik (120 CZK) veya 72 saatlik (330 CZK) kart alırsanız ekstra valiz ücreti ödemezsiniz!"]
        }
      },
      {
        mode: "Havalimanı Servisi",
        providerName: "České dráhy (Airport Express)",
        routeLineName: "Otobüs AE (Direkt Ana Tren Garı)",
        estimatedMinutes: 40,
        estimatedCostLocal: 100,
        currencyCode: "CZK",
        estimatedCostTRY: 150,
        transfersCount: 0,
        operatingHours: "05:30 - 22:00",
        luggageFriendliness: "Çok Yüksek",
        boardingPoint: "Terminal 1 Çıkışı AE Durağı",
        notes: "Aktarmasız doğrudan Prag Ana Tren Garı'na (Hlavní nádraží — Metro C) gider.",
        transitLegs: [
          { vehicleType: "bus", lineCode: "Airport Express (AE)", fromStop: "Terminal 1 AE Durağı", toStop: "Praha Hlavní nádraží (Merkez Gar)", direction: "Hlavní nádraží (Direkt)", durationMin: 40 }
        ],
        ticketGuide: {
          title: "Prag Airport Express (AE)",
          category: "Havalimanı Ulaşımı",
          city: "Prag",
          priceSummary: "100 CZK (~150 ₺) • Valiz dahil",
          channels: [{ type: "Temassız Kart / Apple Pay", name: "Şoförden Temassız Ödeme", instructions: "Binişte doğrudan kart veya nakit ile alınır (standart PID biletleri AE'de geçmez)." }],
          touristPasses: [],
          validationRules: "Bilet şoförden alınır.",
          insiderTips: ["Aktarma yapmak istemiyorsanız ve oteliniz Wenceslas Meydanı/Gar civarındaysa harikadır."]
        }
      }
    ]
  },
  dubai: {
    airportName: "Dubai Uluslararası Havalimanı",
    airportCode: "DXB",
    city: "Dubai",
    country: "BAE",
    currencyCode: "AED",
    summary: "DXB Terminal 1 ve Terminal 3'ten Dubai Metro Kırmızı Hat (Red Line) doğrudan Downtown (Burj Khalifa) ve Dubai Marina'ya gider! 7/24 resmi RTA taksi ve Careem de çok ekonomiktir.",
    steps: [
      { stepNumber: 1, title: "Pasaport ve Ücretsiz Turist SIM Kartı", detail: "Pasaport memuru çoğu zaman ücretsiz 1 GB'lık 'du' turist SIM kartı hediye eder. Bagaj sonrası 'Metro' veya 'Taxi' tabelalarını izleyin.", estimatedMinutes: 25, tip: "Terminal 2'ye (Flydubai) indiyseniz metro doğrudan bağlı değildir; RTA taksi veya Otobüs C26/43 kullanın." },
      { stepNumber: 2, title: "Nol Kart (Gümüş) Alımı", detail: "Metro girişindeki gişeden 25 AED'ye (19 AED bakiye yüklü) Silver Nol Card alın; tüm metro, tramvay ve RTA otobüslerinde geçer.", estimatedMinutes: 5, tip: "Valizlerle daha geniş alan için Gold Class (altın vagon) tercih edilebilir." }
    ],
    touristPasses: [
      { name: "Silver Nol Card (Doldurulabilir Kart)", durationText: "5 Yıl Geçerli", priceText: "25 AED (~240 ₺, 19 AED bakiye dahil)", savingsNote: "Dubai Metro, tramvay, otobüs ve hatta RTA taksilerinde geçer.", whereToBuy: "DXB Terminal 1 ve 3 Metro İstasyonu gişeleri" }
    ],
    transportOptions: [
      {
        mode: "Metro",
        providerName: "RTA Dubai Metro",
        routeLineName: "Kırmızı Hat (Red Line — Direkt Burj Khalifa & Marina)",
        estimatedMinutes: 28,
        estimatedCostLocal: 7.5,
        currencyCode: "AED",
        estimatedCostTRY: 72,
        transfersCount: 0,
        operatingHours: "Pzt-Cmt 05:00 - 00:00 (Cuma 01:00'e kadar, Pazar 08:00'den itibaren)",
        luggageFriendliness: "Yüksek (kişi başı 2 valiz sınırı)",
        boardingPoint: "DXB Terminal 1 ve Terminal 3 İçi Metro Girişi",
        notes: "Trafikten tamamen bağımsız! Burj Khalifa/Dubai Mall 24 dk, Dubai Marina (Sobha Realty) 48 dk sürer.",
        transitLegs: [
          { vehicleType: "metro", lineCode: "Kırmızı Hat (Red Line)", fromStop: "Airport Terminal 3 / Terminal 1", toStop: "Burj Khalifa / Dubai Mall veya Sobha Realty (Marina)", direction: "Expo 2020 / Centrepoint tersi yönü", durationMin: 28 }
        ],
        ticketGuide: {
          title: "Dubai Metro Kırmızı Hat (Nol Kart)",
          category: "Havalimanı Ulaşımı",
          city: "Dubai",
          priceSummary: "5 - 7,50 AED (~72 ₺)",
          channels: [
            { type: "Fiziksel Gişe", name: "RTA Metro Gişesi / Otomatı", instructions: "Silver Nol Card alın; giriş ve çıkış turnikesinde okutun." }
          ],
          touristPasses: [],
          validationRules: "Metroda yemek-içmek ve sakız çiğnemek yasaktır (100 AED ceza). Altın vagon (Gold) sadece Gold kartlılara aittir.",
          insiderTips: ["Kadınlar ve çocuklar için ayrı pembe işaretli vagon da mevcuttur."]
        }
      },
      {
        mode: "Taksi",
        providerName: "RTA Resmi Dubai Taksi / Careem",
        routeLineName: "Kapıdan Kapıya (Krem/Pembe Tavanlı Resmi Taksi)",
        estimatedMinutes: 22,
        estimatedCostLocal: 75,
        currencyCode: "AED",
        estimatedCostTRY: 720,
        transfersCount: 0,
        operatingHours: "7/24",
        luggageFriendliness: "Çok Yüksek",
        boardingPoint: "Geliş Katı Resmi RTA Taxi Sırası",
        notes: "Havalimanı açılış ücreti 25 AED'dir; Downtown ~65-80 AED, Marina ~95-115 AED tutar. Kredi kartı & Apple Pay geçer.",
        transitLegs: [
          { vehicleType: "taxi", lineCode: "RTA Taksi / Careem Hala", fromStop: "DXB Resmi Taksi Durağı", toStop: "Otel Kapısı", direction: "Taksimetreli Resmi Tarife", durationMin: 22 }
        ],
        ticketGuide: {
          title: "Dubai RTA Resmi Taksi / Careem",
          category: "Havalimanı Ulaşımı",
          city: "Dubai",
          priceSummary: "65 - 110 AED (~720 ₺)",
          channels: [{ type: "Resmi Mobil Uygulama", name: "Careem (Hala Taxi) / Uber", instructions: "Careem uygulamasından resmi Hala taksi çağırmak Dubai'nin en ekonomik ve güvenli yoludur." }],
          touristPasses: [],
          validationRules: "Terminal içinde özel limuzin teklif edenler 2-3 kat pahalıdır; sadece resmi RTA sırasına girin.",
          insiderTips: ["2+ kişi ve sıcak havada kapıdan kapıya en mantıklı seçenektir."]
        }
      },
      {
        mode: "Otobüs",
        providerName: "RTA Dubai Bus",
        routeLineName: "Otobüs C01 (7/24) / 32C / F55",
        estimatedMinutes: 45,
        estimatedCostLocal: 5,
        currencyCode: "AED",
        estimatedCostTRY: 48,
        transfersCount: 0,
        operatingHours: "C01: 7/24 • Diğer hatlar: 05:30 - 00:00",
        luggageFriendliness: "Orta",
        boardingPoint: "Terminal 1 / 2 / 3 Otobüs Durakları",
        notes: "Gece metro kapalıyken C01 otobüsü 7/24 Deira / Satwa yönüne çalışır (Nol kart zorunludur, nakit geçmez).",
        transitLegs: [
          { vehicleType: "bus", lineCode: "Otobüs C01 / 32C", fromStop: "DXB Terminal 3 / 1 Otobüs Durağı", toStop: "Union / Al Satwa / Merkez", direction: "Al Satwa Bus Station yönü", durationMin: 45 }
        ],
        ticketGuide: {
          title: "RTA Şehir İçi Otobüs (Nol Kart)",
          category: "Havalimanı Ulaşımı",
          city: "Dubai",
          priceSummary: "5 AED (~48 ₺)",
          channels: [{ type: "Fiziksel Gişe", name: "Nol Kart Zorunlu", instructions: "Otobüslerde nakit geçmez; binişten önce Nol Kart edinilmelidir." }],
          touristPasses: [],
          validationRules: "Biniş ve inişte kartı okutun.",
          insiderTips: ["Gündüz sıcakta metro veya taksi çok daha konforludur."]
        }
      }
    ]
  },
  newyork: {
    airportName: "New York JFK Uluslararası Havalimanı",
    airportCode: "JFK",
    city: "New York",
    country: "ABD",
    currencyCode: "USD",
    summary: "JFK'den Manhattan'a en hızlı toplu taşıma AirTrain JFK + LIRR treni (~38 dk), en ekonomik seçenek AirTrain + Metro E/A (11,40 $), kapıdan kapıya ise sabit 70 $ + otoyol/bahşiş resmi Sarı Taksidir.",
    steps: [
      { stepNumber: 1, title: "ABD Pasaport (CBP) ve Bagaj", detail: "Pasaport sırasında otel adresinizi ve dönüş biletinizi hazır tutun. Süre yoğun saatlerde 45-60 dk olabilir.", estimatedMinutes: 45, tip: "MPC (Mobile Passport Control) uygulaması bazı yolculara hızlı sıra sağlar." },
      { stepNumber: 2, title: "AirTrain JFK ile İstasyon Bağlantısı", detail: "Terminalden 'AirTrain' tabelalarını izleyin: LIRR / Metro E-J için 'Jamaica Station', Metro A için 'Howard Beach' yönüne binin.", estimatedMinutes: 12, tip: "AirTrain ücreti (8,50 $) terminalde değil, Jamaica/Howard Beach çıkışında OMNY (Apple Pay) ile ödenir!" }
    ],
    touristPasses: [
      { name: "OMNY Temassız Haftalık Tavan (Apple Pay)", durationText: "7 Gün", priceText: "34 $ (Maksimum Tavan)", savingsNote: "Aynı iPhone/kartla 7 günde 12 binişten sonra tüm NYC metro ve otobüsleri ücretsiz olur (AirTrain hariç).", whereToBuy: "Doğrudan turnikede Apple Pay / Temassız Kart" }
    ],
    transportOptions: [
      {
        mode: "Tren",
        providerName: "AirTrain JFK + LIRR",
        routeLineName: "AirTrain (Jamaica) → LIRR Treni (Penn Station / Grand Central)",
        estimatedMinutes: 38,
        estimatedCostLocal: 13.5,
        currencyCode: "USD",
        estimatedCostTRY: 480,
        transfersCount: 1,
        operatingHours: "7/24",
        luggageFriendliness: "Çok Yüksek",
        boardingPoint: "Tüm Terminaller AirTrain İstasyonu",
        notes: "Manhattan Midtown'a (Penn Station veya Grand Central Madison) en hızlı ve konforlu raylı ulaşım!",
        transitLegs: [
          { vehicleType: "train", lineCode: "AirTrain JFK", fromStop: "JFK Terminal 1-8", toStop: "Jamaica Station", direction: "Jamaica Station yönü", durationMin: 12 },
          { vehicleType: "train", lineCode: "LIRR (CityTicket)", fromStop: "Jamaica Station", toStop: "Penn Station veya Grand Central Madison", direction: "Manhattan yönü", durationMin: 20 }
        ],
        ticketGuide: {
          title: "AirTrain + LIRR CityTicket",
          category: "Havalimanı Ulaşımı",
          city: "New York",
          priceSummary: "8,50 $ (AirTrain) + 5 $ (Off-Peak CityTicket) = 13,50 $ (~480 ₺)",
          channels: [
            { type: "Temassız Kart / Apple Pay", name: "OMNY + MTA TrainTime App", instructions: "AirTrain çıkışında Apple Pay okutun; LIRR için MTA TrainTime uygulamasından 'CityTicket' alın." }
          ],
          touristPasses: [],
          validationRules: "LIRR biletini trene binmeden önce uygulamada aktif edin.",
          insiderTips: ["Hafta sonu ve yoğun olmayan saatlerde CityTicket sadece 5 $'dır!"]
        }
      },
      {
        mode: "Metro",
        providerName: "AirTrain JFK + NYC Subway",
        routeLineName: "AirTrain → Metro E (Midtown) veya Metro A (Downtown)",
        estimatedMinutes: 58,
        estimatedCostLocal: 11.4,
        currencyCode: "USD",
        estimatedCostTRY: 405,
        transfersCount: 1,
        operatingHours: "7/24",
        luggageFriendliness: "Orta",
        boardingPoint: "AirTrain Jamaica (Metro E) / Howard Beach (Metro A)",
        notes: "Times Square / Midtown için Jamaica'dan Metro E (Mavi), Brooklyn / Financial District için Howard Beach'ten Metro A (Mavi) hattına binin.",
        transitLegs: [
          { vehicleType: "train", lineCode: "AirTrain JFK", fromStop: "JFK Terminalleri", toStop: "Jamaica (E) / Howard Beach (A)", direction: "Jamaica veya Howard Beach", durationMin: 12 },
          { vehicleType: "metro", lineCode: "Metro E / Metro A", fromStop: "Sutphin Blvd (E) / Howard Beach (A)", toStop: "42 St Port Authority / Times Sq / Fulton St", direction: "Manhattan yönü", durationMin: 42 }
        ],
        ticketGuide: {
          title: "AirTrain + NYC Metro (OMNY)",
          category: "Havalimanı Ulaşımı",
          city: "New York",
          priceSummary: "8,50 $ + 2,90 $ = 11,40 $ (~405 ₺)",
          channels: [{ type: "Temassız Kart / Apple Pay", name: "OMNY Turnike", instructions: "MetroCard almadan doğrudan iPhone/kart dokundurarak geçin." }],
          touristPasses: [],
          validationRules: "Her geçişte aynı cihazı kullanırsanız haftalık 34 $ tavanından yararlanırsınız.",
          insiderTips: ["En ekonomik 7/24 seçenektir."]
        }
      },
      {
        mode: "Taksi",
        providerName: "NYC Resmi Sarı Taksi (Yellow Cab)",
        routeLineName: "Manhattan Sabit Tarife (Flat Rate)",
        estimatedMinutes: 50,
        estimatedCostLocal: 90,
        currencyCode: "USD",
        estimatedCostTRY: 3195,
        transfersCount: 0,
        operatingHours: "7/24",
        luggageFriendliness: "Çok Yüksek",
        boardingPoint: "Terminal Resmi 'Taxi Dispatch' Sırası",
        notes: "Manhattan için resmi taban 70 $ + köprü/tünel (~7 $) + yoğun saat ek ücreti + bahşiş (%15-20) ≈ 90-100 $.",
        transitLegs: [
          { vehicleType: "taxi", lineCode: "NYC Yellow Cab / Uber", fromStop: "JFK Resmi Taxi Durağı", toStop: "Manhattan Otel Kapısı", direction: "Sabit Tarife + Otoyol/Bahşiş", durationMin: 50 }
        ],
        ticketGuide: {
          title: "JFK – Manhattan Resmi Sarı Taksi",
          category: "Havalimanı Ulaşımı",
          city: "New York",
          priceSummary: "70 $ sabit + otoyol & bahşiş (~90-100 $)",
          channels: [{ type: "Fiziksel Gişe", name: "Resmi Görevli Taxi Sırası", instructions: "Terminal içinde taksi teklif eden kaçak kişileri reddedin; sadece dışarıdaki resmi sıradan binin." }],
          touristPasses: [],
          validationRules: "Kredi kartı tüm sarı taksilerde geçerlidir.",
          insiderTips: ["3-4 kişi ve büyük valizlerde oldukça rahattır."]
        }
      }
    ]
  },
  zurih: {
    airportName: "Zürih Havalimanı (Kloten)",
    airportCode: "ZRH",
    city: "Zürih",
    country: "İsviçre",
    currencyCode: "CHF",
    summary: "Zürih Havalimanı'nın tam altındaki SBB istasyonundan her 5-10 dakikada bir kalkan trenlerle sadece 10 dakikada Zürih Merkez Garı'na (Zürich HB) ulaşılır!",
    steps: [
      { stepNumber: 1, title: "Pasaport ve Bagaj", detail: "Havalimanı son derece düzenli ve hızlıdır; bagaj çıkışından sonra 'Bahn / Railway' oklarını izleyerek alt kata inin.", estimatedMinutes: 20, tip: "SBB Mobile uygulamasını indirin; tüm tren, tramvay ve otobüsler tek bilette birleşir." },
      { stepNumber: 2, title: "SBB Treni (Zone 110 + 121)", detail: "7,00 CHF'lik 1 saatlik bilet hem havalimanı treninde hem de Zürih içi tramvay/otobüs aktarmasında geçerlidir.", estimatedMinutes: 3, tip: "İsviçre'de tüm trenler dakikasına göre kalkar." }
    ],
    touristPasses: [
      { name: "Zürich Card (24 / 72 Saat)", durationText: "24 / 72 Saat", priceText: "29 CHF / 56 CHF", savingsNote: "Havalimanı treni + tüm şehir içi tramvay/otobüs/göl vapuru + 40'tan fazla müze ücretsiz!", whereToBuy: "SBB Mobile veya Havalimanı Service Center" }
    ],
    transportOptions: [
      {
        mode: "Tren",
        providerName: "SBB CFF FFS",
        routeLineName: "SBB IR36 / IC / S-Bahn S2 & S16",
        estimatedMinutes: 10,
        estimatedCostLocal: 7,
        currencyCode: "CHF",
        estimatedCostTRY: 287,
        transfersCount: 0,
        operatingHours: "05:00 - 00:45",
        luggageFriendliness: "Çok Yüksek",
        boardingPoint: "Zürich Flughafen Tren İstasyonu (Alt Kat)",
        notes: "Sadece 10 dakikada doğrudan Zürich HB (Ana Gar)'a ulaşır; 1 saat boyunca şehir içi tramvay aktarması dahildir.",
        transitLegs: [
          { vehicleType: "train", lineCode: "SBB S2 / S16 / IR36", fromStop: "Zürich Flughafen", toStop: "Zürich HB (Merkez Gar)", direction: "Zürich HB yönü", durationMin: 10 }
        ],
        ticketGuide: {
          title: "ZVV / SBB Havalimanı – Zürih Bileti",
          category: "Havalimanı Ulaşımı",
          city: "Zürih",
          priceSummary: "7,00 CHF (~287 ₺) • 1 saat tramvay/otobüs dahil",
          channels: [{ type: "Resmi Mobil Uygulama", name: "SBB Mobile", instructions: "'Zürich Flughafen → Zürich HB' seçip Apple Pay ile alın.", url: "https://www.sbb.ch" }],
          touristPasses: [],
          validationRules: "Bileti trene binmeden önce satın almalısınız (trendeyken alınmaz).",
          insiderTips: ["Aynı gün dönecekseniz 24 saatlik bilet (14 CHF) daha avantajlıdır."]
        }
      },
      {
        mode: "Metro",
        providerName: "VBZ Tramvay",
        routeLineName: "Tramvay 10 (Zürih Havalimanı → Merkez)",
        estimatedMinutes: 34,
        estimatedCostLocal: 7,
        currencyCode: "CHF",
        estimatedCostTRY: 287,
        transfersCount: 0,
        operatingHours: "05:15 - 00:15",
        luggageFriendliness: "Yüksek",
        boardingPoint: "Terminal Çıkışı Tramvay 10 / 12 Durağı",
        notes: "Oerlikon ve Üniversite üzerinden manzaralı şekilde doğrudan Bahnhofplatz / Zürich HB'ye gider.",
        transitLegs: [
          { vehicleType: "tram", lineCode: "Tramvay 10", fromStop: "Zürich Flughafen Fracht / Bahnhof", toStop: "Zürich Bahnhofplatz / HB", direction: "Zürich Bahnhofplatz yönü", durationMin: 34 }
        ],
        ticketGuide: {
          title: "Tramvay 10 Bileti",
          category: "Havalimanı Ulaşımı",
          city: "Zürih",
          priceSummary: "7,00 CHF (~287 ₺)",
          channels: [{ type: "Bilet Otomatı", name: "Durak ZVV Otomatı", instructions: "Kartla kolayca alınır." }],
          touristPasses: [],
          validationRules: "Biniş öncesi biletinizi alın.",
          insiderTips: ["Oteliniz Oerlikon veya Irchel civarındaysa doğrudan kapısına yakın indirir."]
        }
      }
    ]
  },
  budapeste: {
    airportName: "Budapeşte Ferenc Liszt Havalimanı",
    airportCode: "BUD",
    city: "Budapeşte",
    country: "Macaristan",
    currencyCode: "HUF",
    summary: "Budapeşte merkeze (Deák Ferenc tér) en pratik seçenek 7/24 direkt 100E Airport Express otobüsü (2.200 HUF ≈ 210 ₺), en ucuz seçenek ise 200E + Metro M3 bağlantısıdır.",
    steps: [
      { stepNumber: 1, title: "Pasaport ve Bagaj", detail: "Terminal 2A / 2B çıkışının tam önünde mor BKK bilet otomatları ve 100E otobüs durağı bulunur.", estimatedMinutes: 25, tip: "BudapestGO uygulamasını indirerek sıra beklemeden 100E veya 72 saatlik bilet alabilirsiniz." },
      { stepNumber: 2, title: "100E veya 200E Seçimi", detail: "100E otobüsü aktarmasız Deák Ferenc Meydanı'na (kalp merkezi) gider; 200E ise standart şehir biletiyle çalışır.", estimatedMinutes: 4, tip: "100E içinde de temassız kartla (Budapest Pay&GO) doğrudan okutabilirsiniz!" }
    ],
    touristPasses: [
      { name: "Budapeşte 72 Saatlik Toplu Taşıma Kartı", durationText: "72 Saat", priceText: "5.500 HUF (~525 ₺)", savingsNote: "200E havalimanı otobüsü + tüm metro, sarı tramvay (2, 4, 6) ve otobüsler sınırsız (Not: 100E dahil değildir).", whereToBuy: "BudapestGO uygulaması veya mor BKK otomatı" }
    ],
    transportOptions: [
      {
        mode: "Havalimanı Servisi",
        providerName: "BKK Budapest",
        routeLineName: "Otobüs 100E Airport Express (Direkt Merkez)",
        estimatedMinutes: 35,
        estimatedCostLocal: 2200,
        currencyCode: "HUF",
        estimatedCostTRY: 210,
        transfersCount: 0,
        operatingHours: "7/24 (10-15 dakikada bir)",
        luggageFriendliness: "Çok Yüksek",
        boardingPoint: "Terminal 2 Geliş Katı 100E Durağı",
        notes: "Aktarmasız Kálvin tér, Astoria ve Deák Ferenc tér (tüm metroların kesişim merkezi) duraklarında indirir!",
        transitLegs: [
          { vehicleType: "bus", lineCode: "Otobüs 100E", fromStop: "Liszt Ferenc Airport 2", toStop: "Kálvin tér / Astoria / Deák Ferenc tér", direction: "Deák Ferenc tér M (Direkt)", durationMin: 35 }
        ],
        ticketGuide: {
          title: "BKK 100E Airport Shuttle Bileti",
          category: "Havalimanı Ulaşımı",
          city: "Budapeşte",
          priceSummary: "2.200 HUF (~210 ₺)",
          channels: [
            { type: "Temassız Kart / Apple Pay", name: "Otobüs İçi Pay&GO Okuyucu", instructions: "100E'ye binerken doğrudan Apple Pay / banka kartınızı cihaza dokundurun." },
            { type: "Resmi Mobil Uygulama", name: "BudapestGO", instructions: "'Airport shuttle bus single ticket' seçip binişte kapıdaki QR kodu tarayın." }
          ],
          touristPasses: [],
          validationRules: "Standart şehir biletleri 100E'de geçmez; özel 100E bileti gerekir.",
          insiderTips: ["İlk kez Budapeşte'ye geliyorsanız en kolay ve stressiz ulaşım 100E'dir."]
        }
      },
      {
        mode: "Otobüs",
        providerName: "BKK Budapest",
        routeLineName: "Otobüs 200E → Metro M3 (Mavi Hat)",
        estimatedMinutes: 50,
        estimatedCostLocal: 900,
        currencyCode: "HUF",
        estimatedCostTRY: 85,
        transfersCount: 1,
        operatingHours: "7/24 (Gece: 200E → 914/950)",
        luggageFriendliness: "Orta",
        boardingPoint: "Terminal 2 Geliş Katı 200E Durağı",
        notes: "72 saatlik Budapeşte kartınız varsa EKSTRA ÜCRETSİZ! 200E ile Kőbánya-Kispest'e gelip Metro M3'e binilir.",
        transitLegs: [
          { vehicleType: "bus", lineCode: "Otobüs 200E", fromStop: "Liszt Ferenc Airport 2", toStop: "Kőbánya-Kispest M", direction: "Kőbánya-Kispest (Metro M3)", durationMin: 24 },
          { vehicleType: "metro", lineCode: "Metro M3 (Mavi)", fromStop: "Kőbánya-Kispest", toStop: "Kálvin tér / Deák Ferenc tér", direction: "Újpest-központ yönü", durationMin: 22 }
        ],
        ticketGuide: {
          title: "BKK 200E + Metro M3 (Standart Bilet)",
          category: "Havalimanı Ulaşımı",
          city: "Budapeşte",
          priceSummary: "72 Saatlik kartla ücretsiz (Tekil aktarma 900 HUF ~85 ₺)",
          channels: [{ type: "Resmi Mobil Uygulama", name: "BudapestGO", instructions: "24/72 saatlik şehir kartı alırsanız 200E ücretsiz olur." }],
          touristPasses: [],
          validationRules: "Kağıt bileti her binişte deldirin; BudapestGO'da kapı QR kodunu okutun.",
          insiderTips: ["Şehir içi kart alacaksanız 100E yerine 200E ile ekstra ücret ödemezsiniz."]
        }
      }
    ]
  }
});

// Ek Şehir Gezi Rotaları (Gerçek koordinatlar ve yerel lezzet duraklarıyla)
Object.assign(window.TRAVEL_DB.routes, {
  tokyo: {
    city: "Tokyo",
    country: "Japonya",
    title: "Tokyo Shibuya, Harajuku & Shinjuku İkonik Rotası (1. Gün)",
    dayNumber: 1,
    overview: "Meiji Tapınağı'nın huzurlu ormanından Harajuku sokaklarına, Shibuya Geçidi'ne ve akşam Shinjuku ışıklarına uzanan klasik Tokyo günü.",
    estimatedWalkingKm: 6.1,
    stops: [
      { orderIndex: 1, name: "Meiji Jingu Tapınağı", localName: "明治神宮", category: "Tapınak & Park", shortDescription: "Şehrin tam ortasında dev sedir ağaçlarıyla çevrili huzurlu Şinto tapınağı.", visitDurationMinutes: 75, recommendedTimeSlot: "09:00 - 10:15", latitude: 35.6764, longitude: 139.6993, address: "1-1 Yoyogikamizonocho, Shibuya", transitTipFromPrevious: "JR Yamanote (JY) 'Harajuku' çıkışı (2 dk yürüyüş)", ticketGuide: null },
      { orderIndex: 2, name: "Harajuku & Takeshita Sokağı", localName: "竹下通り", category: "Semt & Kültür", shortDescription: "Tokyo sokak modası, krepler, matcha tatlıları ve Omotesando mimarisi.", visitDurationMinutes: 80, recommendedTimeSlot: "10:30 - 11:50", latitude: 35.6715, longitude: 139.7031, address: "Jingumae, Shibuya", transitTipFromPrevious: "Meiji girişinden 3 dk yürüyüş", ticketGuide: null },
      { orderIndex: 3, name: "Shibuya Geçidi & Shibuya Sky", localName: "渋谷スクランブル交差点", category: "Meydan & Manzara", shortDescription: "Dünyanın en kalabalık yaya geçidi, Hachiko heykeli ve 229 metreden 360° Tokyo manzarası.", visitDurationMinutes: 100, recommendedTimeSlot: "14:00 - 15:40", latitude: 35.6595, longitude: 139.7004, address: "2-24-12 Shibuya", transitTipFromPrevious: "JR Yamanote 1 durak (Harajuku → Shibuya) veya 16 dk yürüyüş", ticketGuide: { title: "Shibuya Sky Gözlem Terası Bileti", category: "Aktivite", city: "Tokyo", priceSummary: "2.500 ¥ (~580 ₺)", channels: [{ type: "Resmi Web Sitesi", name: "shibuya-scramble-square.com", instructions: "Gün batımı seansları 2 hafta önceden tükenir; online saat seçin.", url: "https://www.shibuya-scramble-square.com" }], touristPasses: [], validationRules: "Şapka ve büyük çanta dolaplara bırakılır.", insiderTips: ["Gün batımı için 16:30-17:00 seansı mükemmeldir."] } },
      { orderIndex: 4, name: "Shinjuku Omoide Yokocho & Kabukicho", localName: "思い出横丁", category: "Akşam & Lezzet", shortDescription: "Fenerli dar sokaklar, geleneksel yakitori barları ve 3D dev kedi ekranı.", visitDurationMinutes: 120, recommendedTimeSlot: "18:00 - 20:00", latitude: 35.6930, longitude: 139.6996, address: "1-2 Nishishinjuku, Shinjuku", transitTipFromPrevious: "JR Yamanote (JY) Shibuya → Shinjuku (7 dk)", ticketGuide: null }
    ],
    restaurants: [
      { name: "Ichiran Ramen Shibuya", nearStopName: "Shibuya Geçidi", cuisineType: "Japon Ramen", budgetTier: "Ekonomik (₺)", tasteTags: ["Yerel Klasik", "Sokak Lezzeti"], openingHours: "24 Saat", priceRangeText: "1.100 - 1.600 ¥ / kişi", signatureDishes: ["Özel Tonkotsu Ramen", "Yumuşak Yumurta", "Matcha Puding"], address: "1-22-7 Jinnan, Shibuya", latitude: 35.6612, longitude: 139.7010, reservationTip: "Kişisel bölmelerde hızlı servis; otomat üzerinden sipariş verilir." },
      { name: "Gyukatsu Motomura Shinjuku", nearStopName: "Shinjuku Omoide Yokocho", cuisineType: "Japon Et & Katsu", budgetTier: "Orta (₺₺)", tasteTags: ["Yerel Klasik"], openingHours: "11:00 - 22:00", priceRangeText: "2.200 - 3.000 ¥ / kişi", signatureDishes: ["Taş Izgarada Gyukatsu", "Miso Çorbası", "Lahana Salatası"], address: "3-32-2 Shinjuku", latitude: 35.6901, longitude: 139.7024, reservationTip: "Akşam 18:00 öncesi giderseniz sıra daha kısadır." },
      { name: "Halal Wagyu Yakiniku Panga / Ayatana", nearStopName: "Shibuya Geçidi", cuisineType: "Helal Japon Mutfağı", budgetTier: "Orta (₺₺)", tasteTags: ["Helal Dostu", "Yerel Klasik"], openingHours: "11:30 - 22:00", priceRangeText: "2.500 - 4.500 ¥ / kişi", signatureDishes: ["Helal Ramen", "Izgara Dana Eti"], address: "Shibuya / Taito Merkez", latitude: 35.6602, longitude: 139.6982, reservationTip: "Akşam yemeği için önceden rezervasyon önerilir." }
    ]
  },
  londra: {
    city: "Londra",
    country: "Birleşik Krallık",
    title: "Londra Westminster, Thames & Covent Garden Rotası (1. Gün)",
    dayNumber: 1,
    overview: "Big Ben ve Buckingham Sarayı'ndan başlayıp Thames kıyısında London Eye, Trafalgar Meydanı ve akşam Soho / Covent Garden sokaklarına uzanan rota.",
    estimatedWalkingKm: 5.9,
    stops: [
      { orderIndex: 1, name: "Big Ben & Westminster Abbey", localName: "Palace of Westminster", category: "Tarihi Yapı", shortDescription: "Londra'nın simgesi saat kulesi, Parlamento Binası ve kraliyet taç giyme kilisesi.", visitDurationMinutes: 90, recommendedTimeSlot: "09:00 - 10:30", latitude: 51.5007, longitude: -0.1246, address: "Westminster, London SW1A 0AA", transitTipFromPrevious: "Metro Jubilee / Circle / District 'Westminster' çıkışı", ticketGuide: null },
      { orderIndex: 2, name: "Buckingham Sarayı & St. James's Park", localName: "Buckingham Palace", category: "Saray & Park", shortDescription: "Saat 11:00'deki Muhafız Değişim Töreni (Changing of the Guard) ve ördekli gölet parkı.", visitDurationMinutes: 75, recommendedTimeSlot: "10:45 - 12:00", latitude: 51.5014, longitude: -0.1419, address: "London SW1A 1AA", transitTipFromPrevious: "Park içinden 12 dk yürüyüş", ticketGuide: null },
      { orderIndex: 3, name: "Trafalgar Meydanı & National Gallery", localName: "Trafalgar Square", category: "Müze & Meydan", shortDescription: "Van Gogh'un Ayçiçekleri'ni barındıran National Gallery'ye giriş tamamen ÜCRETSİZDİR.", visitDurationMinutes: 90, recommendedTimeSlot: "13:30 - 15:00", latitude: 51.5080, longitude: -0.1281, address: "Trafalgar Sq, London WC2N 5DN", transitTipFromPrevious: "The Mall bulvarından 12 dk yürüyüş", ticketGuide: null },
      { orderIndex: 4, name: "Covent Garden & Soho", localName: "Covent Garden", category: "Semt & Alışveriş", shortDescription: "Sokak sanatçıları, tarihi kapalı pazar, tiyatrolar ve dünya mutfakları.", visitDurationMinutes: 120, recommendedTimeSlot: "16:00 - 18:00", latitude: 51.5117, longitude: -0.1240, address: "Covent Garden, London WC2E", transitTipFromPrevious: "8 dk yürüyüş", ticketGuide: null }
    ],
    restaurants: [
      { name: "Dishoom Covent Garden", nearStopName: "Covent Garden & Soho", cuisineType: "Hint / Modern Londra Klasiği", budgetTier: "Orta (₺₺)", tasteTags: ["Helal Dostu", "Vejetaryen", "Yerel Klasik"], openingHours: "08:00 - 23:00", priceRangeText: "20 - 32 £ / kişi", signatureDishes: ["House Black Daal", "Tavuk Ruby", "Sarımsaklı Naan"], address: "12 Upper St Martin's Ln", latitude: 51.5125, longitude: -0.1269, reservationTip: "Londra'nın en sevilen restoranlarındandır; öğle yemeği için rezervasyon yapın." },
      { name: "Borough Market Sokak Tezgahları", nearStopName: "Big Ben & Westminster Abbey", cuisineType: "Sokak Lezzetleri", budgetTier: "Ekonomik (₺)", tasteTags: ["Sokak Lezzeti", "Vejetaryen", "Kahve & Tatlı"], openingHours: "10:00 - 17:00 (Pazartesi kapalı)", priceRangeText: "9 - 15 £ / kişi", signatureDishes: ["Çikolatalı Çilek", "Kızarmış Peynirli Sandviç", "Paella"], address: "8 Southwark St, SE1 1TL", latitude: 51.5055, longitude: -0.0910, reservationTip: "Rezervasyon gerekmez, öğle saatinde harikadır." },
      { name: "Flat Iron Covent Garden", nearStopName: "Covent Garden & Soho", cuisineType: "Steakhouse", budgetTier: "Orta (₺₺)", tasteTags: ["Yerel Klasik"], openingHours: "12:00 - 23:00", priceRangeText: "18 - 25 £ / kişi", signatureDishes: ["Flat Iron Steak (14 £)", "Kremalı Ispanak", "Ücretsiz Dondurma"], address: "17-18 Henrietta St", latitude: 51.5111, longitude: -0.1247, reservationTip: "Çok popüler ve fiyat/performansı harikadır." }
    ]
  },
  barselona: {
    city: "Barselona",
    country: "İspanya",
    title: "Barselona Gaudí Başyapıtları & Gotik Mahalle (1. Gün)",
    dayNumber: 1,
    overview: "Sagrada Família'dan başlayıp Passeig de Gràcia modernist binaları, La Rambla ve Gotik Mahalle sokaklarına uzanan Barselona günü.",
    estimatedWalkingKm: 5.5,
    stops: [
      { orderIndex: 1, name: "Sagrada Família", localName: "Basílica de la Sagrada Família", category: "Tarihi Yapı", shortDescription: "Antoni Gaudí'nin vitray ışık şöleniyle büyüleyen eşsiz bazilikası. Online bilet şarttır.", visitDurationMinutes: 100, recommendedTimeSlot: "09:00 - 10:40", latitude: 41.4036, longitude: 2.1744, address: "C/ de Mallorca, 401", transitTipFromPrevious: "Metro L2 veya L5 'Sagrada Família' çıkışı", ticketGuide: { title: "Sagrada Família Giriş Bileti", category: "Tarihi Yapı", city: "Barselona", priceSummary: "26 € (~990 ₺)", channels: [{ type: "Resmi Web Sitesi", name: "sagradafamilia.org", instructions: "Biletler en az 1-2 hafta önceden sadece resmi siteden alınmalıdır.", url: "https://sagradafamilia.org" }], touristPasses: [], validationRules: "Saatli giriş yapılır, 15 dk önce orada olun.", insiderTips: ["Sabah ışığı mavi-yeşil, öğleden sonra ışığı kırmızı-turuncu vitrayları parlatır."] } },
      { orderIndex: 2, name: "Casa Batlló & Casa Milà", localName: "Passeig de Gràcia", category: "Mimari", shortDescription: "Gaudí'nin dalgalı cepheli ikonik modernist evleri ve şık bulvar.", visitDurationMinutes: 80, recommendedTimeSlot: "11:30 - 12:50", latitude: 41.3917, longitude: 2.1649, address: "Passeig de Gràcia, 43", transitTipFromPrevious: "Metro L2 'Passeig de Gràcia' veya Otobüs H10", ticketGuide: null },
      { orderIndex: 3, name: "La Boqueria Pazarı & La Rambla", localName: "Mercat de la Boqueria", category: "Pazar & Lezzet", shortDescription: "Taze meyve suları, deniz ürünleri ve renkli tapas tezgahları.", visitDurationMinutes: 75, recommendedTimeSlot: "13:30 - 14:45", latitude: 41.3817, longitude: 2.1716, address: "La Rambla, 91", transitTipFromPrevious: "12 dk yürüyüş veya Metro L3 'Liceu'", ticketGuide: null },
      { orderIndex: 4, name: "Gotik Mahalle (Barri Gòtic) & Katedral", localName: "Barri Gòtic", category: "Tarihi Semt", shortDescription: "Orta Çağ taş sokakları, Pont del Bisbe köprüsü ve Plaça Reial.", visitDurationMinutes: 110, recommendedTimeSlot: "15:30 - 17:30", latitude: 41.3833, longitude: 2.1761, address: "Pla de la Seu", transitTipFromPrevious: "5 dk yürüyüş", ticketGuide: null }
    ],
    restaurants: [
      { name: "El Nacional Barcelona", nearStopName: "Casa Batlló & Casa Milà", cuisineType: "İspanyol & Deniz Ürünleri", budgetTier: "Orta (₺₺)", tasteTags: ["Yerel Klasik", "Deniz Ürünleri", "Kahve & Tatlı"], openingHours: "12:00 - 00:00", priceRangeText: "22 - 38 € / kişi", signatureDishes: ["Deniz Ürünlü Paella", "Patatas Bravas", "Katalan Kreması"], address: "Passeig de Gràcia, 24 Bis", latitude: 41.3905, longitude: 2.1683, reservationTip: "İçinde 4 farklı restoran barındıran büyüleyici bir salon." },
      { name: "Churreria Laietana", nearStopName: "Gotik Mahalle (Barri Gòtic) & Katedral", cuisineType: "Tatlı & Kahve", budgetTier: "Ekonomik (₺)", tasteTags: ["Kahve & Tatlı", "Sokak Lezzeti", "Vejetaryen"], openingHours: "07:00 - 21:00", priceRangeText: "4 - 8 € / kişi", signatureDishes: ["Sıcak Çikolatalı Churros"], address: "Via Laietana, 46", latitude: 41.3854, longitude: 2.1774, reservationTip: "Taze kızarmış churros için sabah/ikindi harika." }
    ]
  },
  berlin: {
    city: "Berlin",
    country: "Almanya",
    title: "Berlin Brandenburg, Müzeler Adası & East Side Gallery (1. Gün)",
    dayNumber: 1,
    overview: "Brandenburg Kapısı'ndan başlayıp Reichstag cam kubbesi, Müzeler Adası ve akşam Berlin Duvarı (East Side Gallery) ile tamamlanan tarih dolu rota.",
    estimatedWalkingKm: 5.7,
    stops: [
      { orderIndex: 1, name: "Brandenburg Kapısı & Reichstag", localName: "Brandenburger Tor", category: "Anıt", shortDescription: "Berlin'in simgesi kapı ve ücretsiz cam kubbeli Parlamento binası (önceden online kayıt gerekir).", visitDurationMinutes: 90, recommendedTimeSlot: "09:30 - 11:00", latitude: 52.5163, longitude: 13.3777, address: "Pariser Platz, 10117 Berlin", transitTipFromPrevious: "S-Bahn S1/S2 veya U5 'Brandenburger Tor'", ticketGuide: null },
      { orderIndex: 2, name: "Müzeler Adası & Berlin Katedrali", localName: "Museumsinsel", category: "Müze & Mimari", shortDescription: "UNESCO miras listesinde yer alan nehir adası ve muhteşem katedral kubbesi.", visitDurationMinutes: 100, recommendedTimeSlot: "12:00 - 13:40", latitude: 52.5191, longitude: 13.4011, address: "Am Lustgarten, 10178 Berlin", transitTipFromPrevious: "Unter den Linden bulvarından 15 dk yürüyüş veya Otobüs 100", ticketGuide: null },
      { orderIndex: 3, name: "Alexanderplatz & TV Kulesi", localName: "Fernsehturm", category: "Meydan & Manzara", shortDescription: "Berlin'in canlı merkezi ve 368 metrelik televizyon kulesi.", visitDurationMinutes: 60, recommendedTimeSlot: "14:30 - 15:30", latitude: 52.5208, longitude: 13.4094, address: "Panoramastraße 1A", transitTipFromPrevious: "8 dk yürüyüş", ticketGuide: null },
      { orderIndex: 4, name: "East Side Gallery (Berlin Duvarı)", localName: "East Side Gallery", category: "Tarih & Sanat", shortDescription: "Spree Nehri kıyısında 1,3 km boyunca sanatçıların boyadığı orijinal Berlin Duvarı.", visitDurationMinutes: 75, recommendedTimeSlot: "16:30 - 17:45", latitude: 52.5050, longitude: 13.4397, address: "Mühlenstraße, Friedrichshain", transitTipFromPrevious: "S-Bahn S3/S5/S7/S9 'Ostbahnhof' (5 dk)", ticketGuide: null }
    ],
    restaurants: [
      { name: "Mustafa's Gemüse Kebap / Rüyam", nearStopName: "East Side Gallery (Berlin Duvarı)", cuisineType: "Berlin Döner & Sokak Lezzeti", budgetTier: "Ekonomik (₺)", tasteTags: ["Helal Dostu", "Sokak Lezzeti", "Yerel Klasik"], openingHours: "11:00 - 23:00", priceRangeText: "7 - 11 € / kişi", signatureDishes: ["Sebzeli Tavuk Döner", "Ayran"], address: "Schönhauser Allee / Mehringdamm", latitude: 52.4938, longitude: 13.3880, reservationTip: "Berlin'in dünyaca ünlü döner deneyimi." },
      { name: "Zeit für Brot", nearStopName: "Alexanderplatz & TV Kulesi", cuisineType: "Alman Fırını & Kahve", budgetTier: "Ekonomik (₺)", tasteTags: ["Kahve & Tatlı", "Vejetaryen"], openingHours: "07:00 - 20:00", priceRangeText: "6 - 12 € / kişi", signatureDishes: ["Tarçınlı Çörek (Zimtschnecke)", "Filtre Kahve"], address: "Alte Schönhauser Str. 4", latitude: 52.5256, longitude: 13.4085, reservationTip: "Fırından taze çıkan çörekler için harika." }
    ]
  },
  amsterdam: {
    city: "Amsterdam",
    country: "Hollanda",
    title: "Amsterdam Kanalları, Jordaan & Müzeler Meydanı (1. Gün)",
    dayNumber: 1,
    overview: "Dam Meydanı ve masalsı Jordaan kanallarından başlayıp Anne Frank çevresi, 9 Sokak ve Müzeler Meydanı'na uzanan keyifli yürüyüş rotası.",
    estimatedWalkingKm: 5.4,
    stops: [
      { orderIndex: 1, name: "Dam Meydanı & Kraliyet Sarayı", localName: "De Dam", category: "Meydan", shortDescription: "Amsterdam'ın kalbi, tarihi saray ve Nieuwe Kerk.", visitDurationMinutes: 45, recommendedTimeSlot: "09:30 - 10:15", latitude: 52.3731, longitude: 4.8926, address: "Dam, 1012 NP Amsterdam", transitTipFromPrevious: "Centraal'dan 10 dk yürüyüş veya Tramvay 2/12", ticketGuide: null },
      { orderIndex: 2, name: "Jordaan Kanalları & 9 Sokak (De 9 Straatjes)", localName: "Jordaan", category: "Semt & Kanal", shortDescription: "Kartpostallık köprüler, bisikletli kanallar, butik kafeler ve peynir dükkanları.", visitDurationMinutes: 100, recommendedTimeSlot: "10:30 - 12:15", latitude: 52.3745, longitude: 4.8839, address: "Prinsengracht / Reestraat", transitTipFromPrevious: "8 dk yürüyüş", ticketGuide: null },
      { orderIndex: 3, name: "Rijksmuseum & Van Gogh Müzesi", localName: "Museumplein", category: "Müze", shortDescription: "Rembrandt'ın Gece Devriyesi ve Van Gogh koleksiyonu (Van Gogh için haftalar önceden bilet alın).", visitDurationMinutes: 120, recommendedTimeSlot: "14:00 - 16:00", latitude: 52.3600, longitude: 4.8852, address: "Museumstraat 1", transitTipFromPrevious: "Tramvay 2 veya 12 'Rijksmuseum' (8 dk)", ticketGuide: null },
      { orderIndex: 4, name: "Vondelpark & Kanal Tekne Turu", localName: "Vondelpark", category: "Park & Aktivite", shortDescription: "Gün batımında 1 saatlik üstü açık kanal tekne turu.", visitDurationMinutes: 75, recommendedTimeSlot: "16:30 - 17:45", latitude: 52.3580, longitude: 4.8686, address: "Vondelpark, Amsterdam", transitTipFromPrevious: "5 dk yürüyüş", ticketGuide: null }
    ],
    restaurants: [
      { name: "Fabel Friet", nearStopName: "Jordaan Kanalları & 9 Sokak (De 9 Straatjes)", cuisineType: "Hollanda Sokak Lezzeti", budgetTier: "Ekonomik (₺)", tasteTags: ["Sokak Lezzeti", "Vejetaryen", "Helal Dostu"], openingHours: "11:00 - 21:00", priceRangeText: "6 - 9 € / kişi", signatureDishes: ["Parmesan & Trüf Mayonezli Patates"], address: "Runstraat 1", latitude: 52.3688, longitude: 4.8842, reservationTip: "9 Sokak gezisinde hızlı atıştırmalık." },
      { name: "Winkel 43", nearStopName: "Jordaan Kanalları & 9 Sokak (De 9 Straatjes)", cuisineType: "Hollanda Kafe & Tatlı", budgetTier: "Ekonomik (₺)", tasteTags: ["Kahve & Tatlı", "Yerel Klasik", "Vejetaryen"], openingHours: "08:00 - 22:00", priceRangeText: "7 - 12 € / kişi", signatureDishes: ["Meşhur Hollanda Elmalı Turtası (Appeltaart)"], address: "Noordermarkt 43", latitude: 52.3797, longitude: 4.8861, reservationTip: "Amsterdam'ın en ünlü elmalı turtasıdır." }
    ]
  },
  viyana: {
    city: "Viyana",
    country: "Avusturya",
    title: "Viyana İmparatorluk Sarayları & Kahve Evleri (1. Gün)",
    dayNumber: 1,
    overview: "Stephansdom'dan Hofburg Sarayı'na, tarihi Viyana kahve evlerine ve akşam Devlet Operası çevresine uzanan zarif rota.",
    estimatedWalkingKm: 4.8,
    stops: [
      { orderIndex: 1, name: "Aziz Stefan Katedrali (Stephansdom)", localName: "Stephansplatz", category: "Tarihi Yapı", shortDescription: "Renkli çatı kiremitleriyle Viyana'nın tam kalbi.", visitDurationMinutes: 60, recommendedTimeSlot: "09:30 - 10:30", latitude: 48.2085, longitude: 16.3731, address: "Stephansplatz 3", transitTipFromPrevious: "Metro U1 veya U3 'Stephansplatz'", ticketGuide: null },
      { orderIndex: 2, name: "Hofburg Sarayı & Ulusal Kütüphane", localName: "Hofburg Wien", category: "Saray & Müze", shortDescription: "Habsburg hanedanının kışlık sarayı ve büyüleyici barok kütüphane salonu.", visitDurationMinutes: 100, recommendedTimeSlot: "11:00 - 12:40", latitude: 48.2065, longitude: 16.3656, address: "Michaelerkuppel, 1010 Wien", transitTipFromPrevious: "Graben caddesinden 8 dk yürüyüş", ticketGuide: null },
      { orderIndex: 3, name: "Belvedere Sarayı & Bahçeleri", localName: "Schloss Belvedere", category: "Saray & Sanat", shortDescription: "Gustav Klimt'in ünlü 'Öpücük' tablosu ve muhteşem barok bahçe.", visitDurationMinutes: 100, recommendedTimeSlot: "14:30 - 16:10", latitude: 48.1915, longitude: 16.3809, address: "Prinz-Eugen-Straße 27", transitTipFromPrevious: "Tramvay D 'Schloss Belvedere' (12 dk)", ticketGuide: null }
    ],
    restaurants: [
      { name: "Café Central", nearStopName: "Hofburg Sarayı & Ulusal Kütüphane", cuisineType: "Tarihi Viyana Kahve Evi", budgetTier: "Orta (₺₺)", tasteTags: ["Kahve & Tatlı", "Yerel Klasik", "Vejetaryen"], openingHours: "08:00 - 21:00", priceRangeText: "12 - 22 € / kişi", signatureDishes: ["Wiener Melange Kahve", "Apfelstrudel", "Kaiserschmarrn"], address: "Herrengasse 14", latitude: 48.2104, longitude: 16.3654, reservationTip: "Online rezervasyonla kapı sırasını atlayabilirsiniz." },
      { name: "Figlmüller Bäckerstraße", nearStopName: "Aziz Stefan Katedrali (Stephansdom)", cuisineType: "Geleneksel Avusturya", budgetTier: "Orta (₺₺)", tasteTags: ["Yerel Klasik"], openingHours: "11:30 - 22:30", priceRangeText: "24 - 36 € / kişi", signatureDishes: ["Dana Wiener Schnitzel", "Patates Salatası"], address: "Bäckerstraße 6", latitude: 48.2089, longitude: 16.3752, reservationTip: "Dana şinitzel (Kalbsschnitzel) seçeneğini belirtin; rezervasyon önerilir." }
    ]
  },
  atina: {
    city: "Atina",
    country: "Yunanistan",
    title: "Atina Akropolis, Plaka & Monastiraki Rotası (1. Gün)",
    dayNumber: 1,
    overview: "Sabah serinliğinde Akropolis ve Parthenon'dan başlayıp Plaka taş sokaklarına, Monastiraki pazarına ve gün batımında Likavitos Tepesi'ne uzanan rota.",
    estimatedWalkingKm: 5.0,
    stops: [
      { orderIndex: 1, name: "Akropolis & Parthenon", localName: "Ακρόπολη Αθηνών", category: "Antik Alan", shortDescription: "Antik Yunan'ın zirvesi. Sabah 08:00-09:00 seansı güneş ve kalabalık olmadan en iyisidir.", visitDurationMinutes: 110, recommendedTimeSlot: "08:30 - 10:20", latitude: 37.9715, longitude: 23.7257, address: "Athens 105 58", transitTipFromPrevious: "Metro M2 'Akropoli' durağı", ticketGuide: null },
      { orderIndex: 2, name: "Plaka & Anafiotika Sokakları", localName: "Πλάκα", category: "Tarihi Semt", shortDescription: "Kiklad adalarını andıran bembeyaz evler, begonviller ve yerel tavernalar.", visitDurationMinutes: 90, recommendedTimeSlot: "11:00 - 12:30", latitude: 37.9726, longitude: 23.7295, address: "Plaka, Athens", transitTipFromPrevious: "Akropolis yamacından 6 dk yürüyüş", ticketGuide: null },
      { orderIndex: 3, name: "Monastiraki Meydanı & Syntagma", localName: "Μοναστηράκι", category: "Meydan & Çarşı", shortDescription: "Antika pazarı, çatı barları ve Syntagma'da saat başı Evzon asker nöbet değişimi.", visitDurationMinutes: 90, recommendedTimeSlot: "15:00 - 16:30", latitude: 37.9763, longitude: 23.7258, address: "Monastiraki Square", transitTipFromPrevious: "8 dk yürüyüş", ticketGuide: null }
    ],
    restaurants: [
      { name: "Kostas Souvlaki", nearStopName: "Monastiraki Meydanı & Syntagma", cuisineType: "Yunan Sokak Lezzeti", budgetTier: "Ekonomik (₺)", tasteTags: ["Sokak Lezzeti", "Yerel Klasik"], openingHours: "09:30 - 15:30", priceRangeText: "4 - 8 € / kişi", signatureDishes: ["Izgara Tavuk/Dana Souvlaki Pita", "Tzatziki"], address: "Pentelis 5", latitude: 37.9760, longitude: 23.7318, reservationTip: "Öğleden sonra bitmeden uğrayın." },
      { name: "O Thanasis / Psyrri Tavernaları", nearStopName: "Monastiraki Meydanı & Syntagma", cuisineType: "Yunan Izgara & Meze", budgetTier: "Orta (₺₺)", tasteTags: ["Yerel Klasik", "Deniz Ürünleri"], openingHours: "11:00 - 00:00", priceRangeText: "14 - 24 € / kişi", signatureDishes: ["Yunan Salatası", "Izgara Ahtapot", "Kalamar"], address: "Mitropoleos 69, Monastiraki", latitude: 37.9759, longitude: 23.7266, reservationTip: "Çok hızlı servis, gün boyu açık." }
    ]
  },
  prag: {
    city: "Prag",
    country: "Çekya",
    title: "Prag Eski Şehir, Karl Köprüsü & Prag Kalesi (1. Gün)",
    dayNumber: 1,
    overview: "Astronomik Saat'ten Vltava üzerindeki Karl Köprüsü'ne, Malá Strana'ya ve Prag Kalesi panoramasına uzanan masalsı yürüyüş rotası.",
    estimatedWalkingKm: 5.3,
    stops: [
      { orderIndex: 1, name: "Eski Şehir Meydanı & Astronomik Saat", localName: "Staroměstské náměstí", category: "Meydan", shortDescription: "1410 yapımı saat kulesi ve her saat başı gerçekleşen figür gösterisi.", visitDurationMinutes: 60, recommendedTimeSlot: "09:00 - 10:00", latitude: 50.0870, longitude: 14.4208, address: "Staroměstské nám., Praha 1", transitTipFromPrevious: "Metro A 'Staroměstská' (5 dk yürüyüş)", ticketGuide: null },
      { orderIndex: 2, name: "Karl Köprüsü (Charles Bridge)", localName: "Karlův most", category: "Tarihi Köprü", shortDescription: "30 barok heykelle süslü taş köprü; sabah saatleri fotoğraf için mükemmeldir.", visitDurationMinutes: 45, recommendedTimeSlot: "10:15 - 11:00", latitude: 50.0865, longitude: 14.4114, address: "Karlův most, Praha 1", transitTipFromPrevious: "Karlova sokağından 7 dk yürüyüş", ticketGuide: null },
      { orderIndex: 3, name: "Prag Kalesi & Aziz Vitus Katedrali", localName: "Pražský hrad", category: "Kale & Katedral", shortDescription: "Dünyanın en büyük antik kale kompleksi, Altın Yol ve kızıl çatı manzarası.", visitDurationMinutes: 130, recommendedTimeSlot: "13:00 - 15:10", latitude: 50.0911, longitude: 14.4016, address: "Hradčany, 119 08 Praha 1", transitTipFromPrevious: "Tramvay 22 'Pražský hrad' veya 18 dk yokuş yürüyüş", ticketGuide: null }
    ],
    restaurants: [
      { name: "Café Louvre", nearStopName: "Eski Şehir Meydanı & Astronomik Saat", cuisineType: "Tarihi Çek Kafe & Restoran", budgetTier: "Orta (₺₺)", tasteTags: ["Yerel Klasik", "Kahve & Tatlı", "Vejetaryen"], openingHours: "08:00 - 23:30", priceRangeText: "350 - 550 CZK / kişi", signatureDishes: ["Dana Gulaş", "Sıcak Çikolata", "Elmalı Strudel"], address: "Národní 22, Praha 1", latitude: 50.0818, longitude: 14.4184, reservationTip: "Einstein ve Kafka'nın uğrak yeri; kahvaltı ve akşam yemeği harika." }
    ]
  },
  dubai: {
    city: "Dubai",
    country: "BAE",
    title: "Dubai Downtown, Burj Khalifa & Marina Rotası (1. Gün)",
    dayNumber: 1,
    overview: "Tarihi Al Fahidi sokaklarından dünyanın en yüksek binası Burj Khalifa'ya, Dubai Mall'a ve akşam Dubai Marina ışıklarına uzanan rota.",
    estimatedWalkingKm: 4.5,
    stops: [
      { orderIndex: 1, name: "Al Fahidi Tarihi Bölgesi & Dubai Creek", localName: "Al Fahidi Historical Neighbourhood", category: "Tarihi Semt", shortDescription: "Geleneksel rüzgar kuleleri, baharat çarşısı ve sadece 1 AED'ye geleneksel Abra tekne geçişi.", visitDurationMinutes: 90, recommendedTimeSlot: "09:30 - 11:00", latitude: 25.2636, longitude: 55.2972, address: "Al Fahidi, Bur Dubai", transitTipFromPrevious: "Yeşil Hat 'Sharaf DG' metrosu veya RTA Taksi", ticketGuide: null },
      { orderIndex: 2, name: "Burj Khalifa, Dubai Mall & Çeşme Gösterisi", localName: "Burj Khalifa", category: "Manzara & Alışveriş", shortDescription: "828 m gökdelen (124/125. kat terası) ve akşam 18:00'den itibaren her 30 dk'da su/ışık gösterisi.", visitDurationMinutes: 150, recommendedTimeSlot: "14:30 - 17:00", latitude: 25.1972, longitude: 55.2744, address: "1 Sheikh Mohammed bin Rashid Blvd", transitTipFromPrevious: "Kırmızı Hat 'Burj Khalifa / Dubai Mall' metrosu", ticketGuide: null },
      { orderIndex: 3, name: "Dubai Marina Walk & JBR Plajı", localName: "Dubai Marina", category: "Sahil & Akşam", shortDescription: "Gökdelenler arasında tekne yürüyüş yolu, kafeler ve Ain Dubai manzarası.", visitDurationMinutes: 110, recommendedTimeSlot: "19:00 - 21:00", latitude: 25.0805, longitude: 55.1403, address: "Dubai Marina Promenade", transitTipFromPrevious: "Kırmızı Hat 'Sobha Realty' veya 'DMCC' metrosu", ticketGuide: null }
    ],
    restaurants: [
      { name: "Arabian Tea House (Al Fahidi)", nearStopName: "Al Fahidi Tarihi Bölgesi & Dubai Creek", cuisineType: "Emirlik & Orta Doğu Mutfağı", budgetTier: "Orta (₺₺)", tasteTags: ["Helal Dostu", "Yerel Klasik", "Kahve & Tatlı"], openingHours: "07:00 - 23:00", priceRangeText: "75 - 120 AED / kişi", signatureDishes: ["Emirlik Kahvaltı Tabağı", "Naneli Limonata", "Machboos"], address: "Al Fahidi St, Bur Dubai", latitude: 25.2633, longitude: 55.2995, reservationTip: "Tüm etler %100 helal; avlusu çok fotojeniktir." },
      { name: "Al Ustad Special Kabab", nearStopName: "Al Fahidi Tarihi Bölgesi & Dubai Creek", cuisineType: "Geleneksel Izgara", budgetTier: "Ekonomik (₺)", tasteTags: ["Helal Dostu", "Yerel Klasik"], openingHours: "11:00 - 01:00", priceRangeText: "45 - 70 AED / kişi", signatureDishes: ["Safranlı Tavuk & Kuzu Şiş", "Yoğurtlu Pilav"], address: "Al Mussallah Rd, Bur Dubai", latitude: 25.2602, longitude: 55.2966, reservationTip: "1978'den beri Dubai'nin en efsane ekonomik kebapçısı." }
    ]
  },
  newyork: {
    city: "New York",
    country: "ABD",
    title: "New York Midtown, Central Park & Times Square (1. Gün)",
    dayNumber: 1,
    overview: "Central Park ve 5. Cadde'den başlayıp Rockefeller Top of the Rock manzarası, Grand Central ve gece ışıklarında Times Square'e uzanan rota.",
    estimatedWalkingKm: 6.4,
    stops: [
      { orderIndex: 1, name: "Central Park (Bethesda Terrace & Bow Bridge)", localName: "Central Park", category: "Park", shortDescription: "Manhattan gökdelenlerinin ortasındaki dev yeşil vaha.", visitDurationMinutes: 90, recommendedTimeSlot: "09:30 - 11:00", latitude: 40.7738, longitude: -73.9708, address: "Central Park, NY", transitTipFromPrevious: "Metro A/B/C/D/1 '59 St - Columbus Circle'", ticketGuide: null },
      { orderIndex: 2, name: "5. Cadde & Top of the Rock (Rockefeller)", localName: "Rockefeller Center", category: "Manzara", shortDescription: "Empire State Binası'nı ve Central Park'ı aynı karede gören en iyi gözlem terası.", visitDurationMinutes: 90, recommendedTimeSlot: "12:00 - 13:30", latitude: 40.7587, longitude: -73.9787, address: "30 Rockefeller Plaza", transitTipFromPrevious: "5th Avenue'den 12 dk yürüyüş", ticketGuide: null },
      { orderIndex: 3, name: "Grand Central Terminal & Bryant Park", localName: "Grand Central", category: "Tarihi Yapı", shortDescription: "Yıldızlı tavanlı tarihi tren garı ve New York Halk Kütüphanesi.", visitDurationMinutes: 60, recommendedTimeSlot: "14:30 - 15:30", latitude: 40.7527, longitude: -73.9772, address: "89 E 42nd St", transitTipFromPrevious: "10 dk yürüyüş", ticketGuide: null },
      { orderIndex: 4, name: "Times Square & Broadway", localName: "Times Square", category: "Meydan", shortDescription: "Dev neon ekranlar, Broadway tiyatroları ve gece enerjisi.", visitDurationMinutes: 75, recommendedTimeSlot: "18:00 - 19:15", latitude: 40.7580, longitude: -73.9855, address: "Manhattan, NY 10036", transitTipFromPrevious: "42. Cadde'den 8 dk yürüyüş", ticketGuide: null }
    ],
    restaurants: [
      { name: "Los Tacos No. 1 (Times Square)", nearStopName: "Times Square & Broadway", cuisineType: "Sokak Lezzeti", budgetTier: "Ekonomik (₺)", tasteTags: ["Sokak Lezzeti"], openingHours: "11:00 - 23:00", priceRangeText: "12 - 18 $ / kişi", signatureDishes: ["Izgara Tavuk/Dana Taco", "Quesadilla"], address: "229 W 43rd St", latitude: 40.7574, longitude: -73.9875, reservationTip: "New York'un en hızlı ve lezzetli ekonomik durağı." },
      { name: "The Halal Guys (53rd & 6th)", nearStopName: "5. Cadde & Top of the Rock (Rockefeller)", cuisineType: "Helal Sokak Lezzeti", budgetTier: "Ekonomik (₺)", tasteTags: ["Helal Dostu", "Sokak Lezzeti"], openingHours: "10:00 - 04:00", priceRangeText: "11 - 15 $ / kişi", signatureDishes: ["Tavuk & Pilav Combo", "Beyaz Sos"], address: "W 53rd St & 6th Ave", latitude: 40.7618, longitude: -73.9793, reservationTip: "Acı sosu çok etkilidir, az isteyin!" }
    ]
  }
});

// Ek Şehir Otel & Apart Katalogları
Object.assign(window.HOTELS_CATALOG, {
  barselona: [
    {
      name: "Hotel Jazz Barcelona",
      propertyType: "Otel",
      neighborhood: "Plaça Catalunya / Eixample",
      address: "Carrer de Pelai, 3, Barcelona",
      stars: 3,
      rating: 9.0,
      reviewCount: 4120,
      budgetTier: "Orta (₺₺)",
      nightlyPriceLocal: 178,
      currencyCode: "EUR",
      nightlyPriceTRY: 6765,
      coverImage: "./images/hotels/hotel_modern.jpg",
      gallery: [
        { url: "./images/hotels/hotel_modern.jpg", caption: "Çatı Havuzu & Şehir Terası" },
        { url: "./images/hotels/room_deluxe.jpg", caption: "Geniş Modern Oda" },
        { url: "./images/hotels/room_standard.jpg", caption: "Standart Çift Kişilik Oda" }
      ],
      checkInTime: "15:00",
      checkOutTime: "12:00",
      breakfastInfo: "Zengin açık büfe kahvaltı (+19 €)",
      cityTaxInfo: "Barselona şehir vergisi: ~5,50 € / gece",
      amenities: ["Çatı Yüzme Havuzu", "Aerobús Durağına 3 Dk", "Fiber Wi-Fi", "7/24 Resepsiyon"],
      platformScores: { booking: "9.0/10", google: "4.6/5", tripadvisor: "4.5/5", agoda: "9.1/10" },
      rooms: [
        { name: "Standart Modern Oda", sizeSqm: 22, bedType: "1 Queen veya 2 Tek Yatak", maxGuests: 2, priceMultiplier: 1.0, image: "./images/hotels/room_standard.jpg", amenities: ["Klima", "Smart TV", "Ses Yalıtımı"], breakfastIncluded: false },
        { name: "Corner Geniş Oda", sizeSqm: 29, bedType: "1 King Yatak", maxGuests: 3, priceMultiplier: 1.26, image: "./images/hotels/room_deluxe.jpg", amenities: ["Şehir Manzarası", "Nespresso", "Bornoz"], breakfastIncluded: true }
      ],
      reviewSummary: "Aerobús A1/A2 durağına 3 dk, La Rambla'ya 2 dk mesafede çatı havuzlu süper konumlu otel.",
      pros: ["Havalimanı Aerobús'a 3 dk yürüyüş", "Çatı havuzu & teras", "Çok yüksek konum puanı (9.7)"],
      cons: ["Yaz aylarında erken rezervasyon gerekir"],
      airportTransitNote: "Aerobús A1/A2 (Plaça Universitat) durağından 2 dk yürüyüş.",
      freeCancellation: true
    },
    {
      name: "Eixample Sunlit Loft (Airbnb / Apart)",
      propertyType: "Apart / Ev",
      neighborhood: "Eixample",
      address: "Carrer de Mallorca, Barcelona",
      stars: 4,
      rating: 9.1,
      reviewCount: 390,
      budgetTier: "Orta (₺₺)",
      nightlyPriceLocal: 158,
      currencyCode: "EUR",
      nightlyPriceTRY: 6000,
      coverImage: "./images/hotels/room_studio.jpg",
      gallery: [
        { url: "./images/hotels/room_studio.jpg", caption: "Aydınlık Salon & Mutfak" },
        { url: "./images/hotels/room_deluxe.jpg", caption: "Balkonlu Yatak Odası" }
      ],
      checkInTime: "15:00",
      checkOutTime: "11:00",
      breakfastInfo: "Tam mutfak & köşede Katalan fırınları",
      cityTaxInfo: "Turist lisansı onaylı (HUTB)",
      amenities: ["Tam Mutfak", "Balkon", "Çamaşır Makinesi", "Klima", "Fiber Wi-Fi"],
      platformScores: { airbnb: "4.91/5", booking: "9.0/10", google: "4.7/5" },
      rooms: [
        { name: "1+1 Balkonlu Eixample Dairesi", sizeSqm: 46, bedType: "1 Queen + Salon Kanepe", maxGuests: 4, priceMultiplier: 1.0, image: "./images/hotels/room_studio.jpg", amenities: ["Tam Mutfak", "Balkon", "Çamaşır Makinesi"], breakfastIncluded: false }
      ],
      reviewSummary: "Sagrada Família ve Passeig de Gràcia arasında güvenli, sessiz ve ferah daire.",
      pros: ["Güvenli Eixample mahallesi", "Aileler için geniş alan", "Mutfaklı"],
      cons: ["Hafta sonları minimum 2 gece şartı olabilir"],
      airportTransitNote: "Metro L9 Sud → L5 ile 42 dk.",
      freeCancellation: true
    }
  ],
  berlin: [
    {
      name: "Motel One Berlin-Alexanderplatz",
      propertyType: "Otel",
      neighborhood: "Mitte / Alexanderplatz",
      address: "Grunerstraße 11, 10179 Berlin",
      stars: 3,
      rating: 8.9,
      reviewCount: 7850,
      budgetTier: "Orta (₺₺)",
      nightlyPriceLocal: 118,
      currencyCode: "EUR",
      nightlyPriceTRY: 4485,
      coverImage: "./images/hotels/hotel_modern.jpg",
      gallery: [
        { url: "./images/hotels/hotel_modern.jpg", caption: "Şık Tasarım Lounge & Bar" },
        { url: "./images/hotels/room_standard.jpg", caption: "Modern Çift Kişilik Oda" }
      ],
      checkInTime: "15:00",
      checkOutTime: "12:00",
      breakfastInfo: "Organik açık büfe kahvaltı (+16,90 €)",
      cityTaxInfo: "Berlin şehir vergisi: %5",
      amenities: ["FEX/RE8/S9 Trenine 3 Dk", "Tasarım Lobi", "Yüksek Hızlı Wi-Fi", "7/24 Resepsiyon"],
      platformScores: { booking: "8.9/10", google: "4.5/5", tripadvisor: "4.5/5", expedia: "9.0/10" },
      rooms: [
        { name: "Queen Tasarım Oda", sizeSqm: 16, bedType: "1 Queen Yatak", maxGuests: 2, priceMultiplier: 1.0, image: "./images/hotels/room_standard.jpg", amenities: ["Yağmur Duş", "Klima", "Smart TV"], breakfastIncluded: false },
        { name: "King Manzara Odası", sizeSqm: 22, bedType: "1 King Yatak", maxGuests: 2, priceMultiplier: 1.24, image: "./images/hotels/room_deluxe.jpg", amenities: ["TV Kulesi Manzarası", "Geniş Çalışma Alanı"], breakfastIncluded: true }
      ],
      reviewSummary: "BER havalimanı treninin (RE8/FEX/S9) tam dibinde, tertemiz, modern ve uygun fiyatlı Berlin favorisi.",
      pros: ["Havalimanı trenine 3 dk", "Müzeler Adası'na yürüyüş mesafesi", "Harika fiyat/performans"],
      cons: ["Odada minibar yoktur, lobide 7/24 bar vardır"],
      airportTransitNote: "BER'den RE8 veya S-Bahn S9 ile aktarmasız Alexanderplatz (28-40 dk).",
      freeCancellation: true
    },
    {
      name: "Mitte Design Apartment (Airbnb / Apart)",
      propertyType: "Apart / Ev",
      neighborhood: "Berlin Mitte / Rosenthaler Platz",
      address: "Torstraße, 10119 Berlin",
      stars: 4,
      rating: 9.0,
      reviewCount: 310,
      budgetTier: "Orta (₺₺)",
      nightlyPriceLocal: 132,
      currencyCode: "EUR",
      nightlyPriceTRY: 5015,
      coverImage: "./images/hotels/room_studio.jpg",
      gallery: [
        { url: "./images/hotels/room_studio.jpg", caption: "Geniş Berlin Loft Stüdyo" },
        { url: "./images/hotels/room_deluxe.jpg", caption: "Yatak Alanı" }
      ],
      checkInTime: "15:00",
      checkOutTime: "11:00",
      breakfastInfo: "Tam mutfak; alt sokakta Berlin'in en iyi 3. nesil kahvecileri",
      cityTaxInfo: "Fiyata dahildir",
      amenities: ["Tam Mutfak", "Çamaşır Makinesi", "U8 Metrosuna 2 Dk", "Fiber Wi-Fi"],
      platformScores: { airbnb: "4.89/5", booking: "8.9/10", google: "4.7/5" },
      rooms: [
        { name: "1+0 Modern Mitte Dairesi", sizeSqm: 38, bedType: "1 King Yatak + Mutfak", maxGuests: 3, priceMultiplier: 1.0, image: "./images/hotels/room_studio.jpg", amenities: ["Tam Mutfak", "Espresso", "Çamaşır Makinesi"], breakfastIncluded: false }
      ],
      reviewSummary: "Kafe, butik ve restoranların tam kalbinde sessiz iç avlulu şık Berlin dairesi.",
      pros: ["Çok trend ve güvenli çevre", "Geniş mutfaklı yaşam alanı", "U-Bahn'a 2 dk"],
      cons: ["Asansörsüz eski binalarda kat bilgisine bakın"],
      airportTransitNote: "Alexanderplatz'dan Tramvay M8 veya U8 ile 2 durak.",
      freeCancellation: true
    }
  ],
  amsterdam: [
    {
      name: "Hotel Estheréa",
      propertyType: "Otel",
      neighborhood: "Singel Kanalı / Merkez",
      address: "Singel 303-309, Amsterdam",
      stars: 4,
      rating: 9.3,
      reviewCount: 2890,
      budgetTier: "Üst Segment (₺₺₺)",
      nightlyPriceLocal: 265,
      currencyCode: "EUR",
      nightlyPriceTRY: 10070,
      coverImage: "./images/hotels/hotel_boutique.jpg",
      gallery: [
        { url: "./images/hotels/hotel_boutique.jpg", caption: "17. Yüzyıl Kanal Binası & Lobi" },
        { url: "./images/hotels/room_deluxe.jpg", caption: "Kanal Manzaralı Deluxe Oda" },
        { url: "./images/hotels/room_standard.jpg", caption: "Klasik Butik Oda" }
      ],
      checkInTime: "15:00",
      checkOutTime: "12:00",
      breakfastInfo: "Kanal manzaralı salonda açık büfe + 7/24 ücretsiz çay/kahve/sıcak çikolata",
      cityTaxInfo: "Amsterdam konaklama vergisi: %12,5",
      amenities: ["Tarihi Kanal Manzarası", "Ücretsiz 7/24 Kahve Barı", "Dam Meydanına 4 Dk", "Fitness"],
      platformScores: { booking: "9.3/10", tripadvisor: "5.0/5", google: "4.8/5", agoda: "9.2/10" },
      rooms: [
        { name: "Klasik Çift Kişilik Oda", sizeSqm: 20, bedType: "1 Queen Yatak", maxGuests: 2, priceMultiplier: 1.0, image: "./images/hotels/room_standard.jpg", amenities: ["L'Occitane Ürünleri", "Klima", "Ücretsiz Kahve Barı"], breakfastIncluded: false },
        { name: "Kanal Manzaralı Deluxe Oda", sizeSqm: 26, bedType: "1 King Yatak", maxGuests: 2, priceMultiplier: 1.28, image: "./images/hotels/room_deluxe.jpg", amenities: ["Doğrudan Singel Kanal Manzarası", "Nespresso", "Küvet"], breakfastIncluded: true }
      ],
      reviewSummary: "Amsterdam'ın en fotojenik kanalı Singel üzerinde, masalsı dekorasyonlu ve rekor puanlı butik otel.",
      pros: ["Doğrudan kanal kenarı", "7/24 ücretsiz kahve & pasta barı", "Her yere yürüyüş mesafesi"],
      cons: ["Lale (Nisan-Mayıs) döneminde çok hızlı dolar"],
      airportTransitNote: "NS Treni (Centraal) + Tramvay 2/12 (Spui) ile 28 dk.",
      freeCancellation: true
    },
    {
      name: "Motel One Amsterdam Waterlooplein",
      propertyType: "Otel",
      neighborhood: "Waterlooplein / Merkez",
      address: "Valkenburgerstraat 72, Amsterdam",
      stars: 3,
      rating: 8.8,
      reviewCount: 4920,
      budgetTier: "Orta (₺₺)",
      nightlyPriceLocal: 162,
      currencyCode: "EUR",
      nightlyPriceTRY: 6155,
      coverImage: "./images/hotels/hotel_modern.jpg",
      gallery: [
        { url: "./images/hotels/hotel_modern.jpg", caption: "Modern Lobi & Lounge" },
        { url: "./images/hotels/room_standard.jpg", caption: "Temiz Modern Oda" }
      ],
      checkInTime: "15:00",
      checkOutTime: "12:00",
      breakfastInfo: "Organik kahvaltı büfesi (+16,90 €)",
      cityTaxInfo: "Amsterdam vergisi %12,5",
      amenities: ["Metroya 3 Dk", "Sessiz Odalar", "Yüksek Hızlı Wi-Fi", "7/24 Bar"],
      platformScores: { booking: "8.8/10", google: "4.5/5", hotelscom: "9.0/10" },
      rooms: [
        { name: "Queen Standart Oda", sizeSqm: 16, bedType: "1 Queen Yatak", maxGuests: 2, priceMultiplier: 1.0, image: "./images/hotels/room_standard.jpg", amenities: ["Yağmur Duş", "Klima", "Smart TV"], breakfastIncluded: false }
      ],
      reviewSummary: "Amsterdam'ın yüksek otel fiyatları içinde merkezde modern, tertemiz ve makul fiyatlı en iyi seçenek.",
      pros: ["Merkeze yürüme mesafesi", "Çok temiz ve sessiz", "Amsterdam için ideal fiyat"],
      cons: ["Odalar kompakt tasarımlıdır"],
      airportTransitNote: "NS Treni (Centraal) + Metro 51/53/54 (1 durak Waterlooplein).",
      freeCancellation: true
    }
  ],
  viyana: [
    {
      name: "Motel One Wien-Staatsoper",
      propertyType: "Otel",
      neighborhood: "İç Şehir / Devlet Operası Yanı",
      address: "Elisabethstraße 5, 1010 Wien",
      stars: 3,
      rating: 9.0,
      reviewCount: 6410,
      budgetTier: "Orta (₺₺)",
      nightlyPriceLocal: 138,
      currencyCode: "EUR",
      nightlyPriceTRY: 5245,
      coverImage: "./images/hotels/hotel_boutique.jpg",
      gallery: [
        { url: "./images/hotels/hotel_boutique.jpg", caption: "Tarihi 19. Yüzyıl Bina" },
        { url: "./images/hotels/room_standard.jpg", caption: "Şık Klasik Oda" }
      ],
      checkInTime: "15:00",
      checkOutTime: "12:00",
      breakfastInfo: "Organik Viyana kahvaltısı (+16,90 €)",
      cityTaxInfo: "Viyana yerel vergisi (%3,2) fiyata dahildir",
      amenities: ["Devlet Operası'na 1 Dk", "Metro U1/U2/U4 Karlsplatz 2 Dk", "7/24 Lounge"],
      platformScores: { booking: "9.0/10", google: "4.6/5", tripadvisor: "4.5/5" },
      rooms: [
        { name: "Klasik Queen Oda", sizeSqm: 17, bedType: "1 Queen Yatak", maxGuests: 2, priceMultiplier: 1.0, image: "./images/hotels/room_standard.jpg", amenities: ["Klima", "Yağmur Duş", "Wi-Fi"], breakfastIncluded: false }
      ],
      reviewSummary: "Viyana Devlet Operası'nın tam yanında, saray havasında tarihi binada bütçe dostu lüks.",
      pros: ["Rakipsiz merkez konumu", "Tertemiz ve zarif", "Metroya 2 dk"],
      cons: ["Noel pazarı (Aralık) döneminde çok erken dolar"],
      airportTransitNote: "ÖBB Railjet (Hauptbahnhof) + Metro U1 (Karlsplatz) 25 dk.",
      freeCancellation: true
    }
  ],
  atina: [
    {
      name: "Electra Metropolis Athens",
      propertyType: "Otel",
      neighborhood: "Syntagma / Plaka",
      address: "Mitropoleos 15, Athens",
      stars: 5,
      rating: 9.2,
      reviewCount: 4230,
      budgetTier: "Üst Segment (₺₺₺)",
      nightlyPriceLocal: 235,
      currencyCode: "EUR",
      nightlyPriceTRY: 8930,
      coverImage: "./images/hotels/hotel_modern.jpg",
      gallery: [
        { url: "./images/hotels/hotel_modern.jpg", caption: "Akropolis Manzaralı Çatı Havuzu" },
        { url: "./images/hotels/room_deluxe.jpg", caption: "Akropolis Manzaralı Deluxe Oda" },
        { url: "./images/hotels/room_standard.jpg", caption: "Klasik Modern Oda" }
      ],
      checkInTime: "15:00",
      checkOutTime: "11:00",
      breakfastInfo: "10. katta doğrudan Akropolis manzaralı efsane açık büfe kahvaltı DAHİL",
      cityTaxInfo: "Yunanistan iklim/konaklama vergisi: 10 € / gece",
      amenities: ["Akropolis Manzaralı Havuz", "Kahvaltı Dahil", "Syntagma Metrosuna 3 Dk", "Spa"],
      platformScores: { booking: "9.2/10", google: "4.7/5", tripadvisor: "4.5/5", agoda: "9.2/10" },
      rooms: [
        { name: "Klasik Çift Kişilik Oda", sizeSqm: 24, bedType: "1 Queen Yatak", maxGuests: 2, priceMultiplier: 1.0, image: "./images/hotels/room_standard.jpg", amenities: ["Kahvaltı Dahil", "Ahşap Zemin", "Espresso"], breakfastIncluded: true },
        { name: "Akropolis Manzaralı Deluxe", sizeSqm: 28, bedType: "1 King Yatak", maxGuests: 3, priceMultiplier: 1.32, image: "./images/hotels/room_deluxe.jpg", amenities: ["Doğrudan Akropolis Manzarası", "Balkon", "Kahvaltı Dahil"], breakfastIncluded: true }
      ],
      reviewSummary: "Syntagma'ya 3 dk mesafede, çatı havuzundan ve kahvaltı salonundan doğrudan Akropolis'i gören eşsiz otel.",
      pros: ["Doğrudan Akropolis manzarası", "Havalimanı M3/X95 durağına 3 dk", "Harika kahvaltı"],
      cons: ["Yüksek sezonda fiyatlar yükselir"],
      airportTransitNote: "Metro M3 veya Otobüs X95 ile Syntagma durağından 3 dk yürüyüş.",
      freeCancellation: true
    },
    {
      name: "Plaka Historic Suites (Airbnb / Apart)",
      propertyType: "Apart / Ev",
      neighborhood: "Plaka / Monastiraki",
      address: "Adrianou Street, Athens",
      stars: 4,
      rating: 9.0,
      reviewCount: 540,
      budgetTier: "Orta (₺₺)",
      nightlyPriceLocal: 118,
      currencyCode: "EUR",
      nightlyPriceTRY: 4485,
      coverImage: "./images/hotels/room_studio.jpg",
      gallery: [
        { url: "./images/hotels/room_studio.jpg", caption: "Teraslı Modern Atina Dairesi" },
        { url: "./images/hotels/room_deluxe.jpg", caption: "Yatak Odası" }
      ],
      checkInTime: "15:00",
      checkOutTime: "11:00",
      breakfastInfo: "Tam mutfak; alt sokakta geleneksel Yunan kahvecileri",
      cityTaxInfo: "Konaklama vergisi düşük kategoride",
      amenities: ["Tam Mutfak", "Akropolis Terası", "Klima", "Temassız Giriş"],
      platformScores: { airbnb: "4.90/5", booking: "9.0/10", google: "4.7/5" },
      rooms: [
        { name: "Plaka Stüdyo Daire", sizeSqm: 34, bedType: "1 Queen Yatak", maxGuests: 2, priceMultiplier: 1.0, image: "./images/hotels/room_studio.jpg", amenities: ["Tam Mutfak", "Espresso", "Wi-Fi"], breakfastIncluded: false }
      ],
      reviewSummary: "Akropolis ve Plaka sokaklarının tam ortasında, uygun fiyatlı ve çok temiz daire.",
      pros: ["Her yere yürüyüş mesafesi", "Mutfaklı ve ferah", "Ekonomik"],
      cons: ["Ara sokaklarda taksi bina önüne kadar giremeyebilir"],
      airportTransitNote: "Metro M3 (Monastiraki) durağından 5 dk yürüyüş.",
      freeCancellation: true
    }
  ],
  prag: [
    {
      name: "BoHo Prague Hotel",
      propertyType: "Otel",
      neighborhood: "Eski Şehir / Namesti Republiky",
      address: "Senovážná 4, Praha 1",
      stars: 4,
      rating: 9.4,
      reviewCount: 2450,
      budgetTier: "Üst Segment (₺₺₺)",
      nightlyPriceLocal: 4800,
      currencyCode: "CZK",
      nightlyPriceTRY: 7200,
      coverImage: "./images/hotels/hotel_boutique.jpg",
      gallery: [
        { url: "./images/hotels/hotel_boutique.jpg", caption: "Zarif Butik Lobi & Kütüphane" },
        { url: "./images/hotels/room_deluxe.jpg", caption: "Superior Geniş Oda" }
      ],
      checkInTime: "15:00",
      checkOutTime: "12:00",
      breakfastInfo: "Taze yumurta ve ev yapımı hamur işli açık büfe",
      cityTaxInfo: "Prag şehir vergisi: 50 CZK / gece",
      amenities: ["Ücretsiz Spa & Sauna", "Eski Şehir Meydanı 6 Dk", "Fiber Wi-Fi"],
      platformScores: { booking: "9.4/10", tripadvisor: "5.0/5", google: "4.8/5" },
      rooms: [
        { name: "Superior Çift Kişilik Oda", sizeSqm: 26, bedType: "1 King Yatak", maxGuests: 2, priceMultiplier: 1.0, image: "./images/hotels/room_deluxe.jpg", amenities: ["Nespresso", "Spa Erişimi", "Bornoz"], breakfastIncluded: true }
      ],
      reviewSummary: "Prag'ın en yüksek puanlı butik otellerinden; sessiz sokakta spa keyfi ve 6 dk yürüyüşle Eski Şehir.",
      pros: ["9.6 temizlik & personel puanı", "Merkeze yürüyüş mesafesi", "Ücretsiz spa"],
      cons: ["Hafta sonları erken tükenir"],
      airportTransitNote: "Airport Express (AE) ile Ana Gar'dan 7 dk yürüyüş.",
      freeCancellation: true
    }
  ],
  dubai: [
    {
      name: "Rove Downtown Dubai",
      propertyType: "Otel",
      neighborhood: "Downtown / Burj Khalifa Karşısı",
      address: "312 Happiness St, Downtown Dubai",
      stars: 3,
      rating: 9.1,
      reviewCount: 11420,
      budgetTier: "Orta (₺₺)",
      nightlyPriceLocal: 540,
      currencyCode: "AED",
      nightlyPriceTRY: 5185,
      coverImage: "./images/hotels/hotel_modern.jpg",
      gallery: [
        { url: "./images/hotels/hotel_modern.jpg", caption: "Burj Khalifa Manzaralı Havuz" },
        { url: "./images/hotels/room_standard.jpg", caption: "Rover Room (Burj Manzaralı Seçenek)" },
        { url: "./images/hotels/room_deluxe.jpg", caption: "Bağlantılı Aile Odası" }
      ],
      checkInTime: "16:00",
      checkOutTime: "14:00 (Geç Çıkış Standart!)",
      breakfastInfo: "Zengin uluslararası açık büfe (+79 AED)",
      cityTaxInfo: "Tourism Dirham: 15 AED / gece",
      amenities: ["Burj Khalifa Manzaralı Havuz", "Dubai Mall'a 8 Dk Yürüyüş", "Saat 14:00 Geç Çıkış", "Ücretsiz Plaj Servisi"],
      platformScores: { booking: "9.1/10", google: "4.7/5", agoda: "9.2/10", tripadvisor: "5.0/5" },
      rooms: [
        { name: "Rover Oda (Şehir / Burj Manzaralı)", sizeSqm: 26, bedType: "1 Queen veya 2 Tek Yatak", maxGuests: 2, priceMultiplier: 1.0, image: "./images/hotels/room_standard.jpg", amenities: ["Saat 14:00 Çıkış", "Mini Buzdolabı", "Yüksek Hızlı Wi-Fi"], breakfastIncluded: false },
        { name: "Burj Khalifa Manzaralı Rover Oda", sizeSqm: 26, bedType: "1 Queen Yatak + Kanepe", maxGuests: 3, priceMultiplier: 1.22, image: "./images/hotels/room_deluxe.jpg", amenities: ["Doğrudan Burj Khalifa Manzarası", "Kahvaltı Dahil"], breakfastIncluded: true }
      ],
      reviewSummary: "Dubai Mall'un tam karşısında, havuzdan Burj Khalifa'yı gören, 14:00'e kadar geç çıkışlı Dubai'nin fiyat/performans şampiyonu.",
      pros: ["Dubai Mall'a yürüyüş mesafesi", "Burj Khalifa manzaralı havuz", "14:00 ücretsiz geç çıkış"],
      cons: ["Kış aylarında (Kasım-Mart) fiyatlar yükselebilir"],
      airportTransitNote: "DXB'den RTA Taksi 15 dk (~60 AED) veya Kırmızı Hat Metro.",
      freeCancellation: true
    },
    {
      name: "Dubai Marina View Suite (Airbnb / Apart)",
      propertyType: "Apart / Ev",
      neighborhood: "Dubai Marina / JBR",
      address: "Marina Promenade, Dubai",
      stars: 4,
      rating: 9.0,
      reviewCount: 430,
      budgetTier: "Orta (₺₺)",
      nightlyPriceLocal: 620,
      currencyCode: "AED",
      nightlyPriceTRY: 5950,
      coverImage: "./images/hotels/room_studio.jpg",
      gallery: [
        { url: "./images/hotels/room_studio.jpg", caption: "Marina Manzaralı Geniş 1+1 Daire" },
        { url: "./images/hotels/room_deluxe.jpg", caption: "Ana Yatak Odası" }
      ],
      checkInTime: "15:00",
      checkOutTime: "11:00",
      breakfastInfo: "Tam mutfak; alt katta 7/24 süpermarket ve marina kafeleri",
      cityTaxInfo: "Tourism Dirham: 15 AED / gece",
      amenities: ["Sonsuzluk Havuzu & Spor Salonu", "JBR Plajına 6 Dk", "Tam Mutfak", "Çamaşır Makinesi"],
      platformScores: { airbnb: "4.91/5", booking: "9.0/10", agoda: "9.0/10" },
      rooms: [
        { name: "1+1 Balkonlu Marina Dairesi", sizeSqm: 62, bedType: "1 King Yatak + Salon Kanepe", maxGuests: 4, priceMultiplier: 1.0, image: "./images/hotels/room_studio.jpg", amenities: ["Tam Mutfak", "Balkon", "Havuz Erişimi"], breakfastIncluded: false }
      ],
      reviewSummary: "Plaja yürüme mesafesinde, geniş 62 m² aile dostu ve balkonlu marina rezidansı.",
      pros: ["Plaj + Marina yürüyüşü", "Çok geniş aile alanı", "Havuz & spor salonu dahil"],
      cons: ["Havalimanından 35-45 dk uzaklıktadır"],
      airportTransitNote: "Kırmızı Hat Metro (Sobha Realty) veya RTA Taksi (~100 AED).",
      freeCancellation: true
    }
  ]
});

// Ek Ülke Asistanı Bilgileri
Object.assign(window.TRAVEL_DB.countryKnowledge, {
  "almanya": {
    priz: "Almanya'da Tip C ve Tip F (230V) prizler kullanılır. Türkiye'deki tüm fişler adaptörsüz doğrudan uyumludur.",
    bahsis: "Restoran ve kafelerde hesabın %5-10'u kadar yuvarlama şeklinde bahşiş yaygındır. Ödeme yaparken toplam vermek istediğiniz tutarı söylemeniz yeterlidir.",
    kurallar: "• Pazar günleri (Sonntag) marketler ve neredeyse tüm mağazalar kapalıdır; sadece büyük tren garlarındaki marketler ve restoranlar açıktır.\n• Metro/S-Bahn'da turnike yoktur ama sivil kontrolör sık gezer; kağıt bileti damgalatmazsanız 60 € ceza kesilir.\n• Yaya geçidinde kırmızı ışıkta kesinlikle geçmeyin.",
    guvenlik: "Genel olarak çok güvenlidir; büyük gar çevrelerinde gece dikkatli olun. Acil durum: **112**, Polis: **110**.",
    vize: "Bordo pasaport için Schengen vizesi gerekir; Yeşil pasaport 90 güne kadar vizesizdir.",
    sim: "eSIM veya Telekom / Vodafone mağazalarında turist paketleri mevcuttur.",
    odeme: "Büyük yerlerde kart ve Apple Pay geçer; ancak bazı fırın, dönerci ve küçük büfeler hâlâ 'Nur Bargeld' (sadece nakit) isteyebilir. Yanınızda 40-50 € nakit bulundurun."
  },
  "birlesik krallik": {
    priz: "Birleşik Krallık'ta **Tip G** (3 kalın dikdörtgen uç, 230V) priz kullanılır. Türkiye fişleri uymaz; mutlaka İngiltere adaptörü getirin.",
    bahsis: "Londra restoranlarının çoğunda hesaba '%12,5 Optional Service Charge' otomatik eklenir; bu varsa ekstra bahşiş gerekmez.",
    kurallar: "• Trafik SOLDAN akar; karşıdan karşıya geçerken önce SAĞA bakın (yerde 'LOOK RIGHT' yazar).\n• Londra otobüslerinde nakit kesinlikle geçmez; yalnızca Apple Pay veya temassız kart okutulur.\n• Yürüyen merdivenlerde sağda durulur, soldan yürünür.",
    guvenlik: "Genel olarak güvenlidir; Oxford Street ve Soho'da telefonunuzu yol kenarında elde tutarken kapkaç/bisikletliye dikkat edin. Acil durum: **999**.",
    vize: "Bordo ve Yeşil pasaport dahil tüm T.C. vatandaşları için **İngiltere Vizesi** gerekir (Schengen geçmez).",
    sim: "eSIM veya Three / EE / Vodafone UK turist SIM kartları çok ekonomiktir.",
    odeme: "Neredeyse %100 nakitsiz toplumdur; metro, otobüs, sokak tezgahı her yerde Apple Pay / temassız kart geçer."
  },
  "ispanya": {
    priz: "İspanya'da Tip C ve Tip F (230V) prizler kullanılır; Türkiye fişleri doğrudan uyar.",
    bahsis: "Bahşiş zorunlu değildir; memnuniyet halinde %5 veya bozuk para bırakılır.",
    kurallar: "• İspanya'da öğle yemeği 14:00-16:00, akşam yemeği 20:30-22:30 arası yenir; birçok yerel restoran 16:00-20:00 arası kapalıdır.\n• Sagrada Família, Elhamra gibi ikonik yerlere bilet haftalar öncesinden biter.",
    guvenlik: "Barselona La Rambla, plaj ve metroda yankesicilik çok yaygındır; çantanızı asla sandalye arkasına asmayın. Acil durum: **112**.",
    vize: "Bordo pasaport Schengen vizesi ister; Yeşil pasaport 90 güne kadar vizesizdir.",
    sim: "eSIM veya Orange / Vodafone ES turist paketleri idealdir.",
    odeme: "Kart ve Apple Pay her yerde geçerlidir."
  },
  "hollanda": {
    priz: "Hollanda'da Tip C/F (230V) prizler kullanılır; Türkiye fişleri adaptörsüz uyumludur.",
    bahsis: "Zorunlu değildir; memnun kalırsanız hesabı %5-10 yuvarlayabilirsiniz.",
    kurallar: "• Kırmızı renkli bisiklet yollarında yürümek tehlikelidir; bisikletlilerin mutlak geçiş üstünlüğü vardır.\n• Tren/otobüs/tramvayda OVpay ile Apple Pay okuturken hem BİNİŞTE hem İNİŞTE okutmayı unutmayın.",
    guvenlik: "Çok güvenli bir ülkedir. Acil durum: **112**.",
    vize: "Bordo pasaport için Schengen vizesi gerekir; Yeşil pasaport vizesizdir.",
    sim: "AB dolaşım uyumlu eSIM sorunsuz çalışır.",
    odeme: "Hollanda'da birçok kafe ve market 'Pin Only' (sadece kart) çalışır, nakit kabul etmeyebilir! Visa/Mastercard ve Apple Pay her yerde geçer."
  },
  "avusturya": {
    priz: "Avusturya'da Tip C/F (230V) prizler kullanılır; Türkiye fişleri doğrudan uyar.",
    bahsis: "Restoran ve kahve evlerinde %5-10 arası yuvarlama (Trinkgeld) beklenir.",
    kurallar: "• Pazar günleri marketler kapalıdır.\n• Viyana çeşme suyu Alpler'den gelir, son derece temiz ve içilebilirdir.",
    guvenlik: "Dünyanın en güvenli şehirlerinden biridir. Acil durum: **112**.",
    vize: "Bordo pasaport Schengen vizesi ister; Yeşil pasaport vizesizdir.",
    sim: "eSIM veya A1 / Magenta turist paketleri.",
    odeme: "Kart her yerde yaygındır; küçük sosis büfeleri için az miktarda nakit bulundurun."
  },
  "yunanistan": {
    priz: "Yunanistan'da Tip C/F (230V) prizler kullanılır; Türkiye fişleri doğrudan uyumludur.",
    bahsis: "Zorunlu değildir; tavernalarda %5-10 veya masaya birkaç Euro bırakılır.",
    kurallar: "• Akropolis gibi antik alanlara sabah erken gidin; öğle güneşi çok yakıcı olur.\n• Feribot biletlerini (Ferryhopper) yazın önceden alın.",
    guvenlik: "Genel olarak güvenli; Atina Omonia/Monastiraki metrosunda çantanıza dikkat edin. Acil durum: **112**.",
    vize: "Bordo pasaport Schengen vizesi (veya seçili 10 adada kapı vizesi) ister; Yeşil pasaport vizesizdir.",
    sim: "eSIM veya Cosmote / Vodafone GR.",
    odeme: "Yasal zorunluluk gereği tüm taksi, taverna ve büfelerde POS / kart geçerlidir."
  },
  "cekya": {
    priz: "Çekya'da Tip C/E (230V) prizler kullanılır; Türkiye fişleri doğrudan uyar.",
    bahsis: "Restoranlarda %10 bahşiş standarttır; hesabı öderken toplam tutarı söyleyin.",
    kurallar: "• Sokaktaki yüksek komisyonlu döviz bürolarından kesinlikle para bozdurmayın ve Euronet ATM'lerinden kaçının.\n• Metro/tramvayda turnike yoktur; bileti binişte mutlaka damgalatın (veya PID Lítačka uygulamasında 2 dk önceden aktif edin).",
    guvenlik: "Çok güvenlidir; Karl Köprüsü ve kalabalık tramvaylarda çantanızı önde tutun. Acil durum: **112**.",
    vize: "Bordo pasaport Schengen vizesi ister; Yeşil pasaport vizesizdir.",
    sim: "AB uyumlu eSIM kusursuz çalışır.",
    odeme: "Prag'da neredeyse her yerde (otobüs dahil) kart/Apple Pay geçer; ödeme cihazında her zaman CZK (yerel para) seçin!"
  },
  "bae": {
    priz: "Dubai/BAE'de **Tip G** (İngiliz tipi 3 uçlu, 230V) priz kullanılır; adaptör getirmeniz gerekir (birçok otelde USB prizi bulunur).",
    bahsis: "Zorunlu değildir ancak restoran ve vale hizmetlerinde %10 memnuniyetle karşılanır.",
    kurallar: "• Metroda yemek, içmek ve sakız çiğnemek yasaktır (para cezası vardır).\n• Alışveriş merkezlerinde ve camilerde (Abu Dabi Şeyh Zayid) omuz-diz kapalı kıyafet kurallarına dikkat edin.\n• WhatsApp sesli/görüntülü aramaları BAE'de kısıtlıdır (mesajlaşma çalışır).",
    guvenlik: "Dünyanın en güvenli şehirlerinden biridir. Acil Polis: **999**, Ambulans: **998**.",
    vize: "Bordo pasaportlu T.C. vatandaşları için BAE e-vizesi gerekir; Yeşil pasaportlular 90 güne kadar vizesiz girebilir.",
    sim: "DXB pasaport kontrolünde ücretsiz turist SIM verilir; ekstra paket için eSIM veya du/Etisalat kullanılabilir.",
    odeme: "Her yerde Apple Pay ve kredi kartı geçerlidir; metro/otobüs için Nol Kart gerekir."
  },
  "abd": {
    priz: "ABD'de **Tip A/B** (120V) priz kullanılır; Türkiye fişleri uymaz, mutlaka Amerikan adaptörü getirin.",
    bahsis: "ABD'de restoran, bar, taksi ve otel hizmetlerinde **%18-20 bahşiş neredeyse zorunlu sosyal kuraldır**; menü fiyatlarına vergi (%8-9) ve bahşiş eklenerek hesaplanır.",
    kurallar: "• Pasaport ve otel bilgilerinizi girişte hazır bulundurun.\n• New York metrosunda OMNY ile doğrudan Apple Pay okutarak geçebilirsiniz.",
    guvenlik: "Turistik bölgeler polis kontrollüdür; gece geç saatte ıssız metro istasyonları yerine Uber tercih edin. Acil durum: **911**.",
    vize: "Bordo ve Yeşil pasaport dahil tüm T.C. vatandaşları için geçerli ABD (B1/B2) vizesi zorunludur.",
    sim: "eSIM (Airalo / T-Mobile eSIM) inmeden önce kurmak en kolay yoldur.",
    odeme: "Kredi kartı ve Apple Pay her yerde geçerlidir; bahşiş için yanınızda az miktarda 1-5 $ banknot bulundurabilirsiniz."
  }
});

// Ek Ülke Çok Günlük Konaklama Bölgeleri
Object.assign(window.COUNTRY_ITINERARY_PACKS, {
  "ispanya": {
    defaultCity: "Barselona",
    stayAreas: [
      { area: "Eixample", bestFor: "İlk kez gidenler, güvenlik & Gaudí rotası", priceNote: "140 - 220 € / gece", transit: "Metro L2/L3/L5 + Aerobús", why: "Geniş aydınlık caddeler, harika restoranlar ve çok güvenli atmosfer." },
      { area: "El Born & Gotik Mahalle", bestFor: "Tarihi atmosfer & plaja yürüyüş", priceNote: "130 - 200 € / gece", transit: "Metro L4 (Jaume I)", why: "Tarihi taş sokaklar, butikler ve Barceloneta plajına yürüyüş mesafesi." }
    ],
    extraDays: []
  },
  "almanya": {
    defaultCity: "Berlin",
    stayAreas: [
      { area: "Berlin Mitte (Alexanderplatz / Hackescher Markt)", bestFor: "İlk kez gidenler & müzeler", priceNote: "105 - 170 € / gece", transit: "FEX / RE8 / S9 + U-Bahn", why: "Tüm ana anıtlara ve havalimanı trenine yürüme mesafesi." },
      { area: "Charlottenburg / Ku'damm", bestFor: "Sakin aile konaklaması & alışveriş", priceNote: "100 - 160 € / gece", transit: "S-Bahn S9 (Zoo) + U2", why: "Geniş bulvarlar, güvenli sokaklar ve şık kafeler." }
    ],
    extraDays: []
  },
  "birlesik krallik": {
    defaultCity: "Londra",
    stayAreas: [
      { area: "South Bank / Westminster", bestFor: "İlk kez gidenler & Big Ben manzarası", priceNote: "145 - 230 £ / gece", transit: "Elizabeth Line + Jubilee / Bakerloo", why: "Nehir kıyısında yürüyerek tüm ikonik noktalara kolay ulaşım." },
      { area: "Soho / Covent Garden", bestFor: "Yemek, tiyatro & gece hayatı", priceNote: "175 - 280 £ / gece", transit: "Elizabeth Line (Tottenham Ct Rd) + Piccadilly", why: "Heathrow'dan 32 dk'da aktarmasız ulaşım." }
    ],
    extraDays: []
  },
  "hollanda": {
    defaultCity: "Amsterdam",
    stayAreas: [
      { area: "Jordaan & Kanal Çevresi", bestFor: "Masalsı kanal manzarası & yürüyüş", priceNote: "180 - 280 € / gece", transit: "Tramvay 2/12 + Otobüs 397", why: "Amsterdam'ın en fotojenik ve sakin tarihi kanalları." },
      { area: "De Pijp & Museumplein", bestFor: "Yerel kafeler & müzeler", priceNote: "150 - 230 € / gece", transit: "Otobüs 397 (Direkt Schiphol) + Metro 52", why: "Albert Cuyp pazarı ve harika kahvaltıcılarla dolu canlı mahalle." }
    ],
    extraDays: []
  },
  "avusturya": {
    defaultCity: "Viyana",
    stayAreas: [
      { area: "Innere Stadt (1. Bölge)", bestFor: "Tarihi merkez & her yere yürüyüş", priceNote: "140 - 230 € / gece", transit: "U1 / U3 + S-Bahn S7", why: "Stephansdom, Opera ve Hofburg'a adım mesafesinde." },
      { area: "Neubau (7. Bölge) / MuseumsQuartier", bestFor: "Genç atmosfer, kafeler & bütçe dengesi", priceNote: "105 - 165 € / gece", transit: "U3 / Tramvay 49", why: "Tasarım butikleri ve harika yerel restoranlar." }
    ],
    extraDays: []
  },
  "yunanistan": {
    defaultCity: "Atina",
    stayAreas: [
      { area: "Plaka & Syntagma", bestFor: "İlk kez gidenler & Akropolis manzarası", priceNote: "110 - 210 € / gece", transit: "Metro M3 + Otobüs X95", why: "Havalimanından aktarmasız ulaşım ve tamamen yürüyerek gezme imkanı." },
      { area: "Koukaki", bestFor: "Sakin yerel mahalle & uygun fiyat", priceNote: "80 - 140 € / gece", transit: "Metro M2 (Syngrou-Fix / Akropoli)", why: "Akropolis'in hemen güneyinde şık kafeler ve güvenli sokaklar." }
    ],
    extraDays: []
  },
  "cekya": {
    defaultCity: "Prag",
    stayAreas: [
      { area: "Staré Město (Eski Şehir - Prag 1)", bestFor: "Her yere yürüyerek ulaşım", priceNote: "2.800 - 4.800 CZK / gece", transit: "Metro A (Staroměstská) + Tramvay 22", why: "Astronomik Saat ve Karl Köprüsü'ne 5 dk." },
      { area: "Vinohrady (Prag 2)", bestFor: "Sakin, şık & bütçe dostu", priceNote: "1.900 - 3.200 CZK / gece", transit: "Metro A (Náměstí Míru)", why: "Yerel restoranlar, parklar ve turist kalabalığından uzak zarif mimari." }
    ],
    extraDays: []
  },
  "bae": {
    defaultCity: "Dubai",
    stayAreas: [
      { area: "Downtown Dubai", bestFor: "İlk kez gidenler & Burj Khalifa / Dubai Mall", priceNote: "480 - 850 AED / gece", transit: "Dubai Metro Kırmızı Hat", why: "Havalimanına 15 dk, tüm ana simgelere yürüyüş mesafesi." },
      { area: "Dubai Marina / JBR", bestFor: "Plaj, deniz & akşam yürüyüşü", priceNote: "450 - 780 AED / gece", transit: "Kırmızı Hat + Dubai Tramvay", why: "Sahil yürüyüşü, plaj ve modern rezidanslar." }
    ],
    extraDays: []
  },
  "abd": {
    defaultCity: "New York",
    stayAreas: [
      { area: "Midtown Manhattan / Bryant Park", bestFor: "İlk kez gidenler & tüm metro hatları", priceNote: "220 - 360 $ / gece", transit: "LIRR (Penn/Grand Central) + Metro E/B/D/F/M", why: "JFK'den tek aktarmayla ulaşım ve merkezi konum." },
      { area: "Long Island City (Queens)", bestFor: "Daha ekonomik fiyat + 10 dk'da Manhattan", priceNote: "145 - 230 $ / gece", transit: "Metro E / M / 7 / N / W", why: "Manhattan'a 1-2 metro durağı mesafede çok daha modern ve uygun fiyatlı oteller." }
    ],
    extraDays: []
  }
});
