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
          providerName: "Trenitalia",
          routeLineName: "Leonardo Express (Direkt)",
          estimatedMinutes: 32,
          estimatedCostLocal: 14,
          currencyCode: "EUR",
          estimatedCostTRY: 530,
          transfersCount: 0,
          operatingHours: "06:08 - 23:23",
          luggageFriendliness: "Çok Yüksek (geniş valiz rafları)",
          boardingPoint: "Havalimanı Tren İstasyonu (Terminal 3 karşısı)",
          notes: "Trafikten etkilenmez, her 15 dakikada bir kalkar ve duraksız Termini'ye ulaşır.",
          ticketGuide: {
            title: "Leonardo Express Havalimanı Treni",
            category: "Havalimanı Ulaşımı",
            city: "Roma",
            priceSummary: "14 € (~530 ₺) • Tek yön",
            channels: [
              { type: "Bilet Otomatı", name: "Trenitalia Kırmızı/Yeşil Otomatlar", instructions: "İngilizce menüyü seçip 'Fiumicino Aeroporto → Roma Termini' hattını seçin. Temassız kart veya nakit geçerlidir." },
              { type: "Resmi Mobil Uygulama", name: "Trenitalia Uygulaması", instructions: "Uçak iner inmez QR kodlu bilet alabilirsiniz; gişe sırası beklemezsiniz.", url: "https://www.trenitalia.com" },
              { type: "Fiziksel Gişe", name: "Trenitalia Gişesi ve Tabacchi Büfeleri", instructions: "İstasyon girişindeki gişeden veya 'T' tabelalı büfelerden satın alabilirsiniz." },
              { type: "Temassız Kart / Apple Pay", name: "Tap&Tap Turnike Geçişi", instructions: "Doğrudan Apple Pay veya temassız kartınızı turnikeye okutarak binebilirsiniz." }
            ],
            touristPasses: [
              { name: "Roma Pass 72 Saat", durationText: "72 Saat", priceText: "58,50 €", savingsNote: "Şehir içi ulaşımı kapsar (Leonardo Express ayrıca alınır).", whereToBuy: "romapass.it" }
            ],
            validationRules: "Kağıt bilet aldıysanız trene binmeden önce perondaki yeşil/sarı cihazlara mutlaka okutun; aksi halde yüksek ceza kesilir.",
            insiderTips: ["Dijital QR biletlerde ayrıca makine onayı gerekmez.", "Gidiş-dönüş birlikte almak zorunda değilsiniz, fiyat sabittir."]
          }
        },
        {
          mode: "Havalimanı Servisi",
          providerName: "Terravision / SIT Bus",
          routeLineName: "FCO → Roma Termini Ekspres Otobüs",
          estimatedMinutes: 55,
          estimatedCostLocal: 6,
          currencyCode: "EUR",
          estimatedCostTRY: 230,
          transfersCount: 0,
          operatingHours: "05:35 - 00:30",
          luggageFriendliness: "Yüksek (valizler alt bagajda)",
          boardingPoint: "Terminal 3 Dış Hatlar Çıkışı, Peron 14",
          notes: "En ekonomik direkt seçenek. Online alımda 6 €, gişede 7 €'dur.",
          ticketGuide: {
            title: "Terravision Havalimanı Otobüsü",
            category: "Havalimanı Ulaşımı",
            city: "Roma",
            priceSummary: "6 € (~230 ₺) • Online tek yön",
            channels: [
              { type: "Resmi Web Sitesi", name: "terravision.eu", instructions: "Online bileti alınca gelen QR kodu şoföre göstermeniz yeterlidir. Uçağınız rötar yaparsa sonraki sefere binebilirsiniz.", url: "https://www.terravision.eu" },
              { type: "Fiziksel Gişe", name: "Terminal 3 Otobüs Peronu Gişesi", instructions: "Peron 14 yanındaki gişeden kartla veya nakit alınabilir." }
            ],
            touristPasses: [],
            validationRules: "Telefondaki QR kodu binişte okutmanız yeterlidir.",
            insiderTips: ["17:00-19:30 arası şehir trafiği nedeniyle yolculuk 70 dakikayı bulabilir."]
          }
        },
        {
          mode: "Metro",
          providerName: "Trenitalia FL1 + ATAC Metro",
          routeLineName: "Bölgesel Tren FL1 → Ostiense → Metro B",
          estimatedMinutes: 50,
          estimatedCostLocal: 9.5,
          currencyCode: "EUR",
          estimatedCostTRY: 360,
          transfersCount: 1,
          operatingHours: "05:57 - 23:27",
          luggageFriendliness: "Orta (aktarma yürüyüşü var)",
          boardingPoint: "Havalimanı Tren İstasyonu, FL1 Peronu",
          notes: "Trastevere veya Kolezyum civarında kalıyorsanız Termini'ye uğramadan ekonomik ulaşım sağlar.",
          ticketGuide: {
            title: "FL1 Bölgesel Tren + Metro B Kombine",
            category: "Havalimanı Ulaşımı",
            city: "Roma",
            priceSummary: "8 € (FL1) + 1,50 € (Metro) = 9,50 € (~360 ₺)",
            channels: [
              { type: "Bilet Otomatı", name: "Trenitalia + ATAC Otomatları", instructions: "FL1 treni için 8 € bilet alın, Ostiense aktarmasında Metro B turnikesinde Apple Pay / temassız kartla 1,50 € ödeyin." }
            ],
            touristPasses: [],
            validationRules: "FL1 kağıt biletini binmeden önce peronda mutlaka onaylatın.",
            insiderTips: ["Trastevere bölgesine gidiyorsanız doğrudan 'Roma Trastevere' durağında inebilirsiniz."]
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
      summary: "CDG'den Paris merkeze en hızlı ve hesaplı toplu taşıma RER B banliyö trenidir. Kalabalık aile veya bol valiz için sabit tarifeli resmi taksiler avantajlıdır.",
      steps: [
        { stepNumber: 1, title: "Pasaport ve Gümrük", detail: "Terminal 1 veya 2'de 'Tous Passeports' yönlendirmesini takip edin.", estimatedMinutes: 30, tip: "AB dışı pasaportlarda bekleme 20-40 dk sürebilir." },
        { stepNumber: 2, title: "Bagaj ve Terminal Geçişi", detail: "Terminal 1'e indiyseniz ücretsiz CDGVAL treniyle RER B istasyonuna geçin.", estimatedMinutes: 15, tip: "CDGVAL 4 dakikada bir kalkar." },
        { stepNumber: 3, title: "Bilet Alımı (Navigo / RER B)", detail: "Ile-de-France Mobilités veya Bonjour RATP uygulamasından doğrudan iPhone Apple Cüzdan'a bilet yükleyebilirsiniz.", estimatedMinutes: 8, tip: "Otomat kuyruğu beklemeden telefonla turnikeden geçebilirsiniz." },
        { stepNumber: 4, title: "Şehir Merkezine Ulaşım", detail: "RER B ile Gare du Nord, Châtelet-Les Halles veya Saint-Michel duraklarına doğrudan inebilirsiniz.", estimatedMinutes: 35, tip: "Çantanızı ve telefonunuzu kapı kenarında güvende tutun." }
      ],
      touristPasses: [
        { name: "Navigo Easy + Günlük Kart", durationText: "24 Saat", priceText: "12 € (Havalimanı hariç)", savingsNote: "Şehir içi metro/otobüs sınırsız. Havalimanı tek yön bileti 13 €'dur.", whereToBuy: "iPhone Apple Cüzdan / Bonjour RATP uygulaması" }
      ],
      transportOptions: [
        {
          mode: "Tren",
          providerName: "RATP / SNCF",
          routeLineName: "RER B Banliyö Treni",
          estimatedMinutes: 35,
          estimatedCostLocal: 13,
          currencyCode: "EUR",
          estimatedCostTRY: 495,
          transfersCount: 0,
          operatingHours: "04:56 - 23:56",
          luggageFriendliness: "Orta (yoğun saatlerde kalabalık)",
          boardingPoint: "Aéroport CDG 2 TGV / Terminal 3 İstasyonu",
          notes: "En hızlı ve güvenilir raylı ulaşım; şehir içi metro aktarması fiyata dahildir.",
          ticketGuide: {
            title: "Paris Havalimanı RER B Bileti",
            category: "Havalimanı Ulaşımı",
            city: "Paris",
            priceSummary: "13 € (~495 ₺) • Tek yön",
            channels: [
              { type: "Resmi Mobil Uygulama", name: "Bonjour RATP / Apple Cüzdan", instructions: "iPhone'da Apple Cüzdan → '+' → Ulaşım Kartı → Fransa (Navigo) seçerek anında havalimanı bileti yükleyin.", url: "https://www.bonjour-ratp.fr" },
              { type: "Bilet Otomatı", name: "RATP Bilet Otomatları", instructions: "İngilizce dil seçip 'Airport Ticket' alın; temassız kart geçerlidir." }
            ],
            touristPasses: [],
            validationRules: "Bileti çıkış turnikesinden geçene kadar saklayın; kontrol sık yapılır.",
            insiderTips: ["Apple Cüzdan'a Navigo eklemek en zahmetsiz yöntemdir."]
          }
        },
        {
          mode: "Otobüs",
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
            insiderTips: ["Opéra çevresinde kalıyorsanız RER'den daha konforludur."]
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
      summary: "Haneda şehir merkezine çok yakındır. iPhone Apple Cüzdan'a saniyeler içinde dijital Suica ekleyip Monorail veya Keikyu hattıyla 20-30 dakikada merkeze ulaşabilirsiniz.",
      steps: [
        { stepNumber: 1, title: "Visit Japan Web QR & Pasaport", detail: "Uçuş öncesi doldurduğunuz Visit Japan Web QR kodunu pasaport ve gümrükte okutun.", estimatedMinutes: 25, tip: "QR kodun ekran görüntüsünü çevrimdışı saklayın." },
        { stepNumber: 2, title: "Apple Cüzdan'a Suica Ekleme", detail: "iPhone → Cüzdan → '+' → Ulaşım Kartı → Japonya → Suica seçip Apple Pay ile 2.000-3.000 JPY yükleyin.", estimatedMinutes: 3, tip: "Fiziksel kart aramanıza hiç gerek kalmaz!" },
        { stepNumber: 3, title: "Tren / Monorail Binişi", detail: "Terminal 3 alt katından Tokyo Monorail (Hamamatsucho yönü) veya Keikyu Line (Shinagawa yönü) peronuna inin.", estimatedMinutes: 6, tip: "Tabelalar İngilizce ve renk kodludur." }
      ],
      touristPasses: [
        { name: "Tokyo Subway Ticket (24/48/72 Saat)", durationText: "72 Saat", priceText: "1.500 ¥ (~350 ₺)", savingsNote: "Tokyo Metro + Toei hatlarında sınırsız yolculuk.", whereToBuy: "Haneda Terminal 3 Turist Danışma veya Klook" }
      ],
      transportOptions: [
        {
          mode: "Tren",
          providerName: "Tokyo Monorail",
          routeLineName: "Haneda → Hamamatsucho (Yamanote Aktarma)",
          estimatedMinutes: 18,
          estimatedCostLocal: 520,
          currencyCode: "JPY",
          estimatedCostTRY: 120,
          transfersCount: 0,
          operatingHours: "05:11 - 00:05",
          luggageFriendliness: "Yüksek",
          boardingPoint: "Terminal 3, 2. Kat Monorail Girişi",
          notes: "En hızlı ve manzaralı seçenek; Hamamatsucho'da JR Yamanote çember hattına bağlanır.",
          ticketGuide: {
            title: "Tokyo Monorail & Suica Geçişi",
            category: "Havalimanı Ulaşımı",
            city: "Tokyo",
            priceSummary: "520 ¥ (~120 ₺)",
            channels: [
              { type: "Temassız Kart / Apple Pay", name: "iPhone Apple Cüzdan (Suica / PASMO)", instructions: "Telefonu turnikeye yaklaştırın; Face ID bile gerekmeden Express Transit ile geçersiniz." },
              { type: "Bilet Otomatı", name: "Monorail Bilet Otomatı", instructions: "İngilizce menüden tek yön 520 ¥ bilet alabilirsiniz." }
            ],
            touristPasses: [],
            validationRules: "Hem girişte hem çıkışta aynı kartı/telefonu okutun.",
            insiderTips: ["Japonya'da Suica/PASMO market ve içecek otomatlarında da geçer."]
          }
        },
        {
          mode: "Havalimanı Servisi",
          providerName: "Airport Limousine Bus",
          routeLineName: "Shinjuku / Shibuya / Tokyo Station Otobüsü",
          estimatedMinutes: 45,
          estimatedCostLocal: 1400,
          currencyCode: "JPY",
          estimatedCostTRY: 325,
          transfersCount: 0,
          operatingHours: "06:00 - 00:20",
          luggageFriendliness: "Çok Yüksek (valizleri görevliler yerleştirir)",
          boardingPoint: "Terminal 3 Geliş Katı Otobüs Gişesi",
          notes: "Büyük valizlerle doğrudan büyük otellerin ve Shinjuku/Shibuya merkezinin önüne gider.",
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
  { code: "SAW", name: "İstanbul Sabiha Gökçen", city: "İstanbul", country: "Türkiye", aliases: "istanbul turkey" }
];

// Puan, misafir yorumları ve fiyat/performansa göre seçilmiş otel önerileri
window.HOTELS_CATALOG = {
  roma: [
    {
      name: "Hotel Artemide",
      neighborhood: "Via Nazionale / Repubblica",
      address: "Via Nazionale, 22, Roma",
      stars: 4,
      rating: 9.4,
      reviewCount: 4820,
      budgetTier: "Üst Segment (₺₺₺)",
      nightlyPriceLocal: 245,
      currencyCode: "EUR",
      nightlyPriceTRY: 9300,
      reviewSummary: "Misafirler ücretsiz günlük minibar, son derece temiz odalar, teras kahvaltısı ve Termini'ye 8 dk yürüme mesafesini övüyor.",
      pros: ["Ücretsiz minibar & zengin kahvaltı", "Termini trenine 8 dk yürüyüş", "Çok yüksek temizlik puanı (9.6)"],
      cons: ["Yüksek sezonda odalar hızlı tükenir"],
      airportTransitNote: "Leonardo Express ile Termini'ye gelip 8 dk yürüyerek ulaşılır.",
      freeCancellation: true
    },
    {
      name: "The Hive Hotel",
      neighborhood: "Termini / Santa Maria Maggiore",
      address: "Via Torino, 6, Roma",
      stars: 4,
      rating: 8.7,
      reviewCount: 6340,
      budgetTier: "Orta (₺₺)",
      nightlyPriceLocal: 155,
      currencyCode: "EUR",
      nightlyPriceTRY: 5890,
      reviewSummary: "Modern odaları, ferah teras restoranı ve havalimanı trenine sadece 5 dakikalık konumuyla fiyat/performans lideri.",
      pros: ["Havalimanı trenine 5 dk mesafe", "Modern ve sessiz odalar", "Fiyat/performans çok yüksek"],
      cons: ["Kahvaltı saati 09:00 civarı kalabalık olabiliyor"],
      airportTransitNote: "Termini çıkışından düz yolda 5 dk yürüyüş.",
      freeCancellation: true
    },
    {
      name: "Hotel Navona",
      neighborhood: "Piazza Navona / Tarihi Merkez",
      address: "Via dei Sediari, 8, Roma",
      stars: 3,
      rating: 8.9,
      reviewCount: 2190,
      budgetTier: "Orta (₺₺)",
      nightlyPriceLocal: 168,
      currencyCode: "EUR",
      nightlyPriceTRY: 6380,
      reviewSummary: "Pantheon ve Navona Meydanı'na 2 dakika mesafede tarihi bina; yürüyerek tüm merkezi gezmek isteyenler çok memnun.",
      pros: ["Her yere yürüyerek ulaşım", "Güler yüzlü resepsiyon", "Tarihi atmosfer"],
      cons: ["Tarihi bina nedeniyle bazı odalar kompakt"],
      airportTransitNote: "Taksi ile 35-40 dk (55 € sabit) veya Termini'den 64/40 nolu otobüs.",
      freeCancellation: true
    },
    {
      name: "The RomeHello Hostel & Private Rooms",
      neighborhood: "Repubblica / Merkez",
      address: "Via Torino, 45, Roma",
      stars: 3,
      rating: 9.1,
      reviewCount: 3890,
      budgetTier: "Ekonomik (₺)",
      nightlyPriceLocal: 92,
      currencyCode: "EUR",
      nightlyPriceTRY: 3495,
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
      neighborhood: "2. Bölge / Louvre & Opéra",
      address: "63 Rue de Richelieu, Paris",
      stars: 4,
      rating: 9.2,
      reviewCount: 2940,
      budgetTier: "Üst Segment (₺₺₺)",
      nightlyPriceLocal: 260,
      currencyCode: "EUR",
      nightlyPriceTRY: 9880,
      reviewSummary: "Louvre'a 6 dk yürüyüş, öğleden sonra ücretsiz açık büfe atıştırmalık ikramı ve kusursuz temizlik yorumlarıyla öne çıkıyor.",
      pros: ["Louvre'a 6 dk yürüyüş", "Ücretsiz öğleden sonra ikram barı", "Sessiz avlu odaları"],
      cons: ["Fiyatlar fuar dönemlerinde artabilir"],
      airportTransitNote: "RoissyBus (Opéra) durağından 8 dk yürüyüş.",
      freeCancellation: true
    },
    {
      name: "CitizenM Paris Gare de Lyon",
      neighborhood: "Gare de Lyon / 12. Bölge",
      address: "8 Rue Van Gogh, Paris",
      stars: 4,
      rating: 8.8,
      reviewCount: 5120,
      budgetTier: "Orta (₺₺)",
      nightlyPriceLocal: 175,
      currencyCode: "EUR",
      nightlyPriceTRY: 6650,
      reviewSummary: "Dev king-size yatak, tablet kontrollü akıllı oda sistemi ve 16. kat Seine manzaralı barıyla genç ve modern gezginlerin favorisi.",
      pros: ["Panoramik Paris manzarası", "Ultra temiz akıllı odalar", "Metro 1 & RER A'ya 2 dk"],
      cons: ["Odalar tek standart boyutta (14 m²)"],
      airportTransitNote: "RER B → Châtelet → RER A (1 durak) ile 45 dk.",
      freeCancellation: true
    },
    {
      name: "Ibis Styles Paris Bercy",
      neighborhood: "Bercy / 12. Bölge",
      address: "77 Rue de Bercy, Paris",
      stars: 3,
      rating: 8.4,
      reviewCount: 4180,
      budgetTier: "Ekonomik (₺)",
      nightlyPriceLocal: 118,
      currencyCode: "EUR",
      nightlyPriceTRY: 4480,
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
      neighborhood: "Shinjuku",
      address: "1-19-1 Kabukicho, Shinjuku, Tokyo",
      stars: 4,
      rating: 8.9,
      reviewCount: 7420,
      budgetTier: "Orta (₺₺)",
      nightlyPriceLocal: 24000,
      currencyCode: "JPY",
      nightlyPriceTRY: 5600,
      reviewSummary: "Godzilla terasıyla ünlü, tertemiz Japon banyosu ve Shinjuku istasyonuna 5 dk mesafesiyle en çok tercih edilen otel.",
      pros: ["Shinjuku tren/metro merkezine 5 dk", "Ayrı banyo & tuvalet düzeni", "Yüksek temizlik puanı"],
      cons: ["Akşamları çevre sokaklar oldukça hareketli"],
      airportTransitNote: "Haneda Limousine Bus doğrudan Shinjuku'ya 45 dk.",
      freeCancellation: true
    },
    {
      name: "Mitsui Garden Hotel Ginza Premier",
      neighborhood: "Ginza",
      address: "8-13-1 Ginza, Chuo-ku, Tokyo",
      stars: 4,
      rating: 9.1,
      reviewCount: 3180,
      budgetTier: "Üst Segment (₺₺₺)",
      nightlyPriceLocal: 38000,
      currencyCode: "JPY",
      nightlyPriceTRY: 8850,
      reviewSummary: "Tokyo Kulesi manzaralı yüksek kat odaları, şık Ginza konumu ve sessiz atmosferiyle balayı ve aileler için mükemmel.",
      pros: ["Tokyo Kulesi manzaralı odalar", "Çok sakin ve güvenli Ginza bölgesi", "Mükemmel servis kalitesi"],
      cons: ["Çiçek açma (Sakura) döneminde çok erken dolar"],
      airportTransitNote: "Haneda Monorail → Hamamatsucho + 10 dk taksi.",
      freeCancellation: true
    },
    {
      name: "Sotetsu Fresa Inn Higashi-Shinjuku",
      neighborhood: "Higashi-Shinjuku",
      address: "7-27-9 Shinjuku, Tokyo",
      stars: 3,
      rating: 8.6,
      reviewCount: 4510,
      budgetTier: "Ekonomik (₺)",
      nightlyPriceLocal: 14500,
      currencyCode: "JPY",
      nightlyPriceTRY: 3380,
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
      neighborhood: "South Bank / London Eye",
      address: "Belvedere Road, London SE1 7PB",
      stars: 3,
      rating: 8.9,
      reviewCount: 6850,
      budgetTier: "Orta (₺₺)",
      nightlyPriceLocal: 165,
      currencyCode: "GBP",
      nightlyPriceTRY: 7600,
      reviewSummary: "Big Ben ve London Eye'ın tam yanında, geniş rahat yatakları ve çocuklara ücretsiz kahvaltı avantajıyla rekor puanlı.",
      pros: ["Big Ben'e 4 dk yürüyüş", "Çok rahat yataklar", "Waterloo istasyonuna 3 dk"],
      cons: ["Hafta sonları hızlı tükenir"],
      airportTransitNote: "Elizabeth Line / Piccadilly Line ile ~50 dk.",
      freeCancellation: true
    },
    {
      name: "Point A Hotel London Westminster",
      neighborhood: "Westminster / Lambeth",
      address: "118-120 Westminster Bridge Rd, London",
      stars: 3,
      rating: 8.5,
      reviewCount: 5210,
      budgetTier: "Ekonomik (₺)",
      nightlyPriceLocal: 112,
      currencyCode: "GBP",
      nightlyPriceTRY: 5150,
      reviewSummary: "Londra merkezde temiz, modern ve bütçeyi yormayan en iyi konumlu otellerden biri.",
      pros: ["Merkeze yürüme mesafesi", "Hızlı Wi-Fi ve temiz odalar", "Uygun Londra fiyatı"],
      cons: ["Penceresiz ekonomik oda seçeneğine dikkat edin"],
      airportTransitNote: "Heathrow'dan Elizabeth Line + Bakerloo hattı.",
      freeCancellation: true
    }
  ]
};


