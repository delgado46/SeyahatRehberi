(() => {
  'use strict';

  const STORAGE_KEY = 'seyahat_rehberi_store_v1';
  const CONFIG_KEY = 'seyahat_rehberi_api_cfg_v1';

  const state = {
    activeTab: 'arrival',
    arrivalSort: 'recommended',
    arrivalModeFilter: 'all',
    currentArrival: null,
    currentRoute: null,
    budgetFilter: 'all',
    tasteFilter: 'all',
    savedCategory: 'arrivals',
    ocrBlocks: [],
    ocrView: 'overlay',
    cameraStream: null,
    cameraBlocks: [],
    speechRecognition: null,
    isListening: false,
    audioEntries: [],
    map: null,
    mapLayers: []
  };

  // --- Yerel Depo (Çevrimdışı Kasa) ---
  function loadStore() {
    try {
      const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
      return {
        arrivals: parsed.arrivals || [],
        hotels: parsed.hotels || [],
        tickets: parsed.tickets || [],
        routes: parsed.routes || [],
        translations: parsed.translations || [],
        messages: parsed.messages || []
      };
    } catch {
      return { arrivals: [], hotels: [], tickets: [], routes: [], translations: [], messages: [] };
    }
  }

  function saveStore(store) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  }

  function loadConfig() {
    try {
      const cfg = JSON.parse(localStorage.getItem(CONFIG_KEY) || '{}');
      return {
        llmBaseUrl: cfg.llmBaseUrl || 'https://api.openai.com/v1',
        llmModel: cfg.llmModel || 'gpt-4o-mini',
        llmKey: cfg.llmKey || '',
        tavilyKey: cfg.tavilyKey || ''
      };
    } catch {
      return { llmBaseUrl: 'https://api.openai.com/v1', llmModel: 'gpt-4o-mini', llmKey: '', tavilyKey: '' };
    }
  }

  let store = loadStore();

  // --- Yardımcılar ---
  function showToast(message) {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.classList.add('show');
    clearTimeout(toast._timer);
    toast._timer = setTimeout(() => toast.classList.remove('show'), 2300);
  }

  function escHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function speakTurkish(text) {
    if (!text || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = 'tr-TR';
    utter.rate = 0.98;
    window.speechSynthesis.speak(utter);
  }

  function appleMapsLink(lat, lng, name) {
    return `https://maps.apple.com/?daddr=${lat},${lng}&q=${encodeURIComponent(name)}&dirflg=w`;
  }

  // --- Çeviri API (LLM varsa LLM, yoksa ücretsiz MyMemory + yerel sözlük) ---
  async function translateToTurkish(text, sourceLang = 'auto') {
    const clean = (text || '').trim();
    if (!clean) return '';

    const cfg = loadConfig();
    if (cfg.llmKey && navigator.onLine) {
      try {
        const res = await fetch(`${cfg.llmBaseUrl.replace(/\/$/, '')}/chat/completions`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${cfg.llmKey}`
          },
          body: JSON.stringify({
            model: cfg.llmModel,
            temperature: 0.1,
            messages: [
              { role: 'system', content: 'Verilen yabancı metni yalnızca doğal ve akıcı Türkçeye çevir. Başka açıklama yazma.' },
              { role: 'user', content: clean }
            ]
          })
        });
        if (res.ok) {
          const data = await res.json();
          const out = data.choices?.[0]?.message?.content?.trim();
          if (out) return out;
        }
      } catch (e) {
        console.warn('LLM çeviri hatası, yedek servise geçiliyor', e);
      }
    }

    // Ücretsiz MyMemory çeviri API'si (anahtarsız çalışır)
    if (navigator.onLine) {
      try {
        const langCode = sourceLang === 'auto' ? 'en' : sourceLang.split('-')[0];
        const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(clean.slice(0, 480))}&langpair=${langCode}|tr`;
        const res = await fetch(url);
        if (res.ok) {
          const json = await res.json();
          const translated = json?.responseData?.translatedText;
          if (translated && !translated.toLowerCase().includes('mymemory warning')) {
            return translated;
          }
        }
      } catch {}
    }

    // Çevrimdışı sözlük yedeği
    const dict = {
      exit: 'Çıkış', entrance: 'Giriş', ticket: 'Bilet', tickets: 'Biletler',
      platform: 'Peron', train: 'Tren', metro: 'Metro', bus: 'Otobüs',
      airport: 'Havalimanı', open: 'Açık', closed: 'Kapalı', menu: 'Menü',
      push: 'İtiniz', pull: 'Çekiniz', water: 'Su', coffee: 'Kahve',
      ausgang: 'Çıkış', uscita: 'Çıkış', sortie: 'Çıkış', salida: 'Çıkış'
    };
    return dict[clean.toLowerCase()] || `[Çevrimdışı] ${clean}`;
  }

  // --- Sekme Gezinmesi ---
  const TAB_TITLES = {
    arrival: 'Varış ve Ulaşım',
    translation: 'Türkçeye Çeviri',
    routes: 'Rota ve Keşfet',
    assistant: 'Ülke Asistanı',
    saved: 'Kaydedilenler'
  };

  function switchTab(tabName) {
    state.activeTab = tabName;
    document.getElementById('page-title').textContent = TAB_TITLES[tabName] || 'Seyahat Rehberi';

    document.querySelectorAll('.tab-content').forEach((el) => {
      el.classList.toggle('active', el.id === `tab-${tabName}`);
    });
    document.querySelectorAll('.tab-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.tab === tabName);
    });

    if (tabName !== 'translation') {
      stopSpeechListening();
      stopCamera();
    }
    if (tabName === 'routes' && state.map) {
      setTimeout(() => state.map.invalidateSize(), 120);
    }
    if (tabName === 'saved') {
      renderSavedItems();
    }
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  document.querySelectorAll('.tab-btn').forEach((btn) => {
    btn.addEventListener('click', () => switchTab(btn.dataset.tab));
  });

  // --- Çevrimiçi / Çevrimdışı Durum ---
  function updateOnlineStatus() {
    const online = navigator.onLine;
    document.getElementById('offline-banner').classList.toggle('visible', !online);
    const lbl = document.getElementById('connection-status-label');
    if (lbl) {
      lbl.textContent = online
        ? 'Çevrimiçi — Veriler Cihazda Otomatik Saklanır'
        : 'Çevrimdışı Mod — Kaydedilen Rehberler Hazır';
    }
  }
  window.addEventListener('online', updateOnlineStatus);
  window.addEventListener('offline', updateOnlineStatus);
  updateOnlineStatus();

  // --- iOS Ana Ekrana Ekleme Banner'ı ---
  const isStandalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
  const installBanner = document.getElementById('install-banner');
  if (!isStandalone && !localStorage.getItem('dismissed_install_banner')) {
    installBanner.classList.remove('hidden');
  }
  document.getElementById('dismiss-install-btn').addEventListener('click', () => {
    installBanner.classList.add('hidden');
    localStorage.setItem('dismissed_install_banner', '1');
  });

  // =========================================================================
  // MODÜL 1: HAVALİMANINDAN KONAKLAMAYA VARIŞ REHBERİ + BİLET REHBERİ
  // =========================================================================
  function normalizeTR(str) {
    return String(str || '')
      .toLowerCase()
      .replace(/ı/g, 'i').replace(/İ/g, 'i').replace(/i̇/g, 'i')
      .replace(/ğ/g, 'g').replace(/ü/g, 'u').replace(/ş/g, 's')
      .replace(/ö/g, 'o').replace(/ç/g, 'c')
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  }

  function findArrivalTemplate(airportText, hotelText, countryText = '') {
    const q = normalizeTR(airportText + ' ' + hotelText + ' ' + countryText);
    const detected = state.detectedAirport;
    const arrivals = window.TRAVEL_DB.arrivals;

    let selected = null;
    if (q.includes('paris') || q.includes('cdg') || q.includes('ory')) selected = structuredClone(arrivals.paris);
    else if (q.includes('tokyo') || q.includes('haneda') || q.includes('narita') || q.includes('hnd') || q.includes('nrt')) selected = structuredClone(arrivals.tokyo);
    else if (q.includes('londra') || q.includes('london') || q.includes('lhr') || q.includes('lgw') || q.includes('stn')) selected = structuredClone(arrivals.londra);
    else if (q.includes('barselona') || q.includes('barcelona') || q.includes('bcn')) selected = structuredClone(arrivals.barselona);
    else if (q.includes('berlin') || q.includes('ber')) selected = structuredClone(arrivals.berlin);

    if (selected) {
      if (detected) { selected.airportName = detected.name; selected.airportCode = detected.code; }
      if (countryText) selected.country = countryText;
      return selected;
    }

    const base = structuredClone(arrivals.roma);
    if (!q.includes('roma') && !q.includes('fco')) {
      base.airportName = detected ? detected.name : (airportText || base.airportName);
      base.airportCode = detected ? detected.code : 'INT';
      base.city = detected ? detected.city : (hotelText.split(',').pop().trim() || base.city);
      base.country = countryText || (detected ? detected.country : base.country);
    }
    return base;
  }

  async function generateArrivalPlan() {
    const departureInput = (document.getElementById('departure-airport-input')?.value || '').trim();
    const countryInput = (document.getElementById('country-input')?.value || '').trim();
    const airportInput = document.getElementById('airport-input').value.trim();
    const hotelInput = document.getElementById('hotel-input').value.trim();
    const btn = document.getElementById('generate-arrival-btn');

    if (!airportInput || !hotelInput) {
      showToast('Lütfen havalimanı ve konaklama adresini girin.');
      return;
    }

    btn.disabled = true;
    btn.textContent = 'Varış Rehberi Hazırlanıyor...';

    const activeLayovers = (state.layovers || []).filter((l) => (l.airport || '').trim().length > 0);
    let plan = findArrivalTemplate(airportInput, hotelInput, countryInput);
    plan.destinationAddress = hotelInput;
    if (countryInput) plan.country = countryInput;
    plan.departureAirport = departureInput || null;
    plan.departureCode = state.detectedDeparture?.code || (departureInput.match(/\(([A-Z]{3})\)/)?.[1] || '');
    plan.layovers = activeLayovers.map((l) => ({ ...l }));
    plan.id = 'arr_' + Date.now();
    plan.createdAt = new Date().toLocaleDateString('tr-TR');

    const cfg = loadConfig();
    if (cfg.llmKey && navigator.onLine) {
      try {
        const countryContextStr = countryInput ? ` (${countryInput} ülkesinde)` : '';
        const depContextStr = departureInput ? `Uçağın kalkış noktası: "${departureInput}". ` : '';
        const layoverContextStr = activeLayovers.length
          ? `Aktarma noktaları: ${activeLayovers.map((l, i) => `${i + 1}. aktarma: ${l.airport} (Bekleme: ${l.waitDuration}, Bagaj/Not: ${l.baggageRule})`).join(' | ')}. `
          : '';
        const aiPlan = await requestLLMJson(
          cfg,
          `Sen yurt dışı seyahat uzmanısın. ${depContextStr}${layoverContextStr}"${airportInput}"${countryContextStr} havalimanından "${hotelInput}" adresine kalkış, aktarma (varsa), iniş anından kapıya kadar adım adım Türkçe varış rehberi ve karşılaştırmalı ulaşım seçenekleri (Tren, Metro, Otobüs, Havalimanı Servisi, Taksi, Araç Çağırma) üret.
          ÇOK ÖNEMLİ: Her ulaşım seçeneği için kullanıcının tam olarak HANGİ NUMARALI OTOBÜSE, METRO HATTINA, TRAMVAYA veya TRENE bineceğini, biniş durağını, iniş durağını ve aracın önündeki yön tabelasını 'transitLegs' dizisinde eksiksiz yaz!
          Tam olarak şu JSON yapısını döndür: {"airportName":"","airportCode":"","city":"","country":"","currencyCode":"","summary":"","steps":[{"stepNumber":1,"title":"","detail":"","estimatedMinutes":15,"tip":""}],"touristPasses":[{"name":"","durationText":"","priceText":"","savingsNote":"","whereToBuy":""}],"transportOptions":[{"mode":"Tren","providerName":"","routeLineName":"","estimatedMinutes":30,"estimatedCostLocal":12,"currencyCode":"EUR","estimatedCostTRY":450,"transfersCount":0,"operatingHours":"","luggageFriendliness":"","boardingPoint":"","notes":"","transitLegs":[{"vehicleType":"bus","lineCode":"Otobüs 40","fromStop":"Biniş Durağı (Peron)","toStop":"İniş Durağı","direction":"Ön Tabela / Yön Adı","durationMin":15}],"ticketGuide":{"title":"","category":"Havalimanı Ulaşımı","city":"","priceSummary":"","channels":[{"type":"Bilet Otomatı","name":"","instructions":"","url":""}],"touristPasses":[],"validationRules":"","insiderTips":[""]}}]}`
        );
        if (aiPlan && Array.isArray(aiPlan.transportOptions) && aiPlan.transportOptions.length > 0) {
          plan = {
            ...aiPlan,
            destinationAddress: hotelInput,
            departureAirport: plan.departureAirport,
            departureCode: plan.departureCode,
            layovers: plan.layovers,
            id: plan.id,
            createdAt: plan.createdAt
          };
        }
      } catch (e) {
        console.warn('LLM varış planı hatası, çevrimdışı şablon kullanıldı:', e);
      }
    }

    // Kalkış ve aktarma bilgileri girildiyse adım adım sürecin başına ekle
    const preSteps = [];
    if (departureInput) {
      preSteps.push({
        stepNumber: 0,
        title: `Kalkış: ${departureInput}`,
        detail: `Uçuştan en az 2,5-3 saat önce dış hatlar terminalinde olun. Pasaport, vize/yeşil pasaport ve otel rezervasyonunuzun çevrimdışı kopyası hazır olsun.`,
        estimatedMinutes: 150,
        tip: 'Online check-in yapıp biniş kartını Apple Cüzdan\'a ekleyin.'
      });
    }
    activeLayovers.forEach((layover, i) => {
      preSteps.push({
        stepNumber: 0,
        title: `${i + 1}. Aktarma: ${layover.airport} (${layover.waitDuration || 'Aktarma'})`,
        detail: `İniş sonrası 'Flight Connections / Transfer' tabelalarını takip edin. Bagaj durumu: ${layover.baggageRule || 'Biletinizde bagajın son hedefe bağlı olup olmadığını kontrol edin'}.`,
        estimatedMinutes: 45,
        tip: 'Schengen bölgesine ilk giriş yaptığınız aktarma havalimanında pasaport kontrolünden geçersiniz; kapı değişimlerini ekranlardan izleyin.'
      });
    });

    if (preSteps.length > 0) {
      const mergedSteps = [...preSteps, ...(plan.steps || [])].map((s, idx) => ({
        ...s,
        stepNumber: idx + 1
      }));
      plan.steps = mergedSteps;
    }

    state.currentArrival = plan;
    store.arrivals.unshift(plan);
    store.arrivals = store.arrivals.slice(0, 12);
    saveStore(store);

    renderArrivalPlan(plan);
    document.getElementById('arrival-form-body').style.display = 'none';
    document.getElementById('toggle-arrival-form-btn').textContent = 'Düzenle';
    showToast('Uçuş, aktarma ve varış rehberi çevrimdışı kaydedildi!');

    btn.disabled = false;
    btn.textContent = 'Adım Adım Varış Rehberi Oluştur';
  }

  function renderArrivalPlan(plan) {
    const container = document.getElementById('arrival-results');
    if (!plan) {
      container.innerHTML = '';
      return;
    }

    const opts = plan.transportOptions || [];
    const cheapest = [...opts].sort((a, b) => a.estimatedCostTRY - b.estimatedCostTRY)[0];
    const fastest = [...opts].sort((a, b) => a.estimatedMinutes - b.estimatedMinutes)[0];

    let filtered = opts.filter((o) => state.arrivalModeFilter === 'all' || o.mode === state.arrivalModeFilter);
    if (state.arrivalSort === 'cheapest') {
      filtered.sort((a, b) => a.estimatedCostTRY - b.estimatedCostTRY);
    } else if (state.arrivalSort === 'fastest') {
      filtered.sort((a, b) => a.estimatedMinutes - b.estimatedMinutes);
    } else {
      filtered.sort((a, b) => (a.estimatedMinutes * 0.6 + a.estimatedCostTRY / 35) - (b.estimatedMinutes * 0.6 + b.estimatedCostTRY / 35));
    }

    const modes = ['all', ...new Set(opts.map((o) => o.mode))];

    const hasFlightChain = Boolean(plan.departureAirport || (plan.layovers && plan.layovers.length));
    const flightChainHtml = hasFlightChain ? `
      <div class="flight-route-summary" style="margin:8px 0;">
        ${plan.departureAirport ? `<span class="flight-code-pill">${escHtml(plan.departureCode || plan.departureAirport.split(' ')[0])}</span><span class="line-arrow">→</span>` : ''}
        ${(plan.layovers || []).map((l) => `
          <span class="flight-layover-tag">Aktarma: ${escHtml(l.code || l.airport)} (${escHtml(l.waitDuration || 'Transit')})</span>
          <span class="line-arrow">→</span>
        `).join('')}
        <span class="flight-code-pill" style="background:var(--success);">${escHtml(plan.airportCode)}</span>
      </div>
    ` : '';

    container.innerHTML = `
      <section class="card">
        <div style="display:flex; gap:6px; flex-wrap:wrap; margin-bottom:8px;">
          <span class="pill">${escHtml(plan.airportCode)}</span>
          ${(plan.layovers && plan.layovers.length) ? `<span class="pill accent">${plan.layovers.length} Aktarmalı Uçuş</span>` : ''}
          <span class="pill success">Çevrimdışı Hazır</span>
        </div>
        <h2 class="card-title">${escHtml(plan.airportName)} → ${escHtml(plan.destinationAddress)}</h2>
        ${flightChainHtml}
        <p class="muted" style="margin:6px 0 0;">${escHtml(plan.summary)}</p>
      </section>

      ${cheapest && fastest ? `
        <div class="compare-grid">
          <div class="compare-box">
            <span class="pill success" style="align-self:flex-start;">En Ucuz</span>
            <strong>${escHtml(cheapest.mode)}</strong>
            <div class="compare-price" style="color:var(--success)">${cheapest.estimatedCostLocal} ${escHtml(cheapest.currencyCode)} (~${Math.round(cheapest.estimatedCostTRY)} ₺)</div>
            <div class="small-muted">${cheapest.estimatedMinutes} dk • ${escHtml(cheapest.providerName)}</div>
          </div>
          <div class="compare-box">
            <span class="pill accent" style="align-self:flex-start;">En Hızlı</span>
            <strong>${escHtml(fastest.mode)}</strong>
            <div class="compare-price" style="color:var(--accent)">${fastest.estimatedMinutes} dakika</div>
            <div class="small-muted">${fastest.estimatedCostLocal} ${escHtml(fastest.currencyCode)} (~${Math.round(fastest.estimatedCostTRY)} ₺)</div>
          </div>
        </div>
      ` : ''}

      <section class="card">
        <h3 class="card-title" style="margin-bottom:8px;">Uçaktan Kapıya Adım Adım Süreç</h3>
        ${(plan.steps || []).map((step) => `
          <div class="step-item">
            <div class="step-num">${step.stepNumber}</div>
            <div style="flex:1">
              <div style="display:flex; justify-content:space-between; gap:8px;">
                <strong style="font-size:14px;">${escHtml(step.title)}</strong>
                <span class="small-muted">~${step.estimatedMinutes} dk</span>
              </div>
              <div class="small-muted" style="margin-top:3px;">${escHtml(step.detail)}</div>
              ${step.tip ? `<div class="step-tip">İpucu: ${escHtml(step.tip)}</div>` : ''}
            </div>
          </div>
        `).join('')}
      </section>

      <h3 class="section-heading">Ulaşım Seçenekleri (${filtered.length})</h3>
      <div class="segmented" id="arrival-sort-seg">
        <button type="button" class="${state.arrivalSort === 'recommended' ? 'active' : ''}" data-sort="recommended">Önerilen</button>
        <button type="button" class="${state.arrivalSort === 'cheapest' ? 'active' : ''}" data-sort="cheapest">En Ucuz</button>
        <button type="button" class="${state.arrivalSort === 'fastest' ? 'active' : ''}" data-sort="fastest">En Hızlı</button>
      </div>

      <div class="chips-scroll" id="arrival-mode-chips">
        ${modes.map((m) => `<button type="button" class="chip ${state.arrivalModeFilter === m ? 'active' : ''}" data-mode="${escHtml(m)}">${m === 'all' ? 'Tümü' : escHtml(m)}</button>`).join('')}
      </div>

      ${filtered.map((opt, idx) => `
        <article class="card">
          <div style="display:flex; gap:6px; flex-wrap:wrap; margin-bottom:6px;">
            <span class="pill">${escHtml(opt.mode)}</span>
            ${cheapest && opt.routeLineName === cheapest.routeLineName ? '<span class="pill success">En Ucuz</span>' : ''}
            ${fastest && opt.routeLineName === fastest.routeLineName ? '<span class="pill accent">En Hızlı</span>' : ''}
          </div>
          <h3 class="card-title">${escHtml(opt.routeLineName)}</h3>
          <div class="small-muted">${escHtml(opt.providerName)}</div>

          ${(opt.transitLegs && opt.transitLegs.length) ? `
            <div class="line-badges-bar">
              ${opt.transitLegs.map((leg, lIdx) => `
                ${lIdx > 0 ? '<span class="line-arrow">→</span>' : ''}
                <span class="line-badge ${escHtml(leg.vehicleType || 'bus')}">${escHtml(leg.lineCode)}</span>
              `).join('')}
            </div>

            <div class="transit-legs-box">
              <div class="small-muted" style="font-weight:700; color:var(--text-primary);">Bineceğiniz Taşıt & Hat Numaraları</div>
              ${opt.transitLegs.map((leg, lIdx) => `
                <div class="transit-leg-row">
                  <span class="line-badge ${escHtml(leg.vehicleType || 'bus')}" style="font-size:11px; padding:4px 8px;">${lIdx + 1}. ${escHtml(leg.lineCode)}</span>
                  <div style="flex:1;">
                    <div style="font-size:12.5px; font-weight:600;">${escHtml(leg.fromStop)} → ${escHtml(leg.toStop)}</div>
                    <div class="leg-direction">Yön Tabelası: ${escHtml(leg.direction)} ${leg.durationMin ? `• ~${leg.durationMin} dk` : ''}</div>
                  </div>
                </div>
              `).join('')}
            </div>
          ` : ''}

          <div class="metrics-row">
            <div class="metric-tile"><span>Süre</span><strong>${opt.estimatedMinutes} dk</strong></div>
            <div class="metric-tile"><span>Ücret</span><strong>${opt.estimatedCostLocal} ${escHtml(opt.currencyCode)} (~${Math.round(opt.estimatedCostTRY)} ₺)</strong></div>
            <div class="metric-tile"><span>Aktarma</span><strong>${opt.transfersCount === 0 ? 'Direkt' : opt.transfersCount + ' aktarma'}</strong></div>
          </div>

          <div class="small-muted"><strong>Biniş:</strong> ${escHtml(opt.boardingPoint)}</div>
          <div class="small-muted"><strong>Saatler:</strong> ${escHtml(opt.operatingHours)} • <strong>Bagaj:</strong> ${escHtml(opt.luggageFriendliness)}</div>
          <p class="muted" style="margin:8px 0 0;">${escHtml(opt.notes)}</p>

          ${opt.ticketGuide ? `
            <button type="button" class="ticket-teaser" data-ticket-idx="${idx}">
              <div style="display:flex; justify-content:space-between; width:100%; align-items:center;">
                <span style="font-size:12px; font-weight:700; color:var(--accent);">Bilet Satın Alma Rehberi</span>
                <span style="font-size:12px; color:var(--accent);">Detay ›</span>
              </div>
              <strong style="font-size:14px;">${escHtml(opt.ticketGuide.title)}</strong>
              <span class="small-muted">${escHtml(opt.ticketGuide.priceSummary)} • ${(opt.ticketGuide.channels || []).map((c) => c.type).join(' · ')}</span>
            </button>
          ` : ''}
        </article>
      `).join('')}

      ${(plan.touristPasses || []).length ? `
        <section class="card">
          <h3 class="card-title" style="color:var(--success); margin-bottom:10px;">İndirimli Turist & Günlük Ulaşım Kartları</h3>
          ${plan.touristPasses.map((p) => `
            <div style="padding:10px; background:var(--bg-tertiary); border-radius:12px; margin-bottom:8px;">
              <div style="display:flex; justify-content:space-between; gap:8px;">
                <strong style="font-size:14px;">${escHtml(p.name)}</strong>
                <span class="pill success">${escHtml(p.priceText)}</span>
              </div>
              <div class="small-muted" style="margin-top:4px;">${escHtml(p.durationText)} • ${escHtml(p.savingsNote)}</div>
              <div class="small-muted" style="color:var(--primary); margin-top:4px;">Alım: ${escHtml(p.whereToBuy)}</div>
            </div>
          `).join('')}
        </section>
      ` : ''}
    `;

    container.querySelectorAll('#arrival-sort-seg button').forEach((b) => {
      b.addEventListener('click', () => {
        state.arrivalSort = b.dataset.sort;
        renderArrivalPlan(plan);
      });
    });

    container.querySelectorAll('#arrival-mode-chips button').forEach((b) => {
      b.addEventListener('click', () => {
        state.arrivalModeFilter = b.dataset.mode;
        renderArrivalPlan(plan);
      });
    });

    container.querySelectorAll('.ticket-teaser').forEach((btn) => {
      btn.addEventListener('click', () => {
        const option = filtered[Number(btn.dataset.ticketIdx)];
        if (option?.ticketGuide) openTicketModal(option.ticketGuide);
      });
    });
  }

  // Bilet Satın Alma Rehberi Modalı
  function openTicketModal(guide) {
    const modal = document.getElementById('ticket-modal');
    const body = document.getElementById('ticket-modal-body');
    const isSaved = store.tickets.some((t) => t.title === guide.title);

    body.innerHTML = `
      <div class="card-title-row">
        <div>
          <span class="pill accent">${escHtml(guide.category || 'Bilet Rehberi')}</span>
          <span class="pill">${escHtml(guide.city || '')}</span>
        </div>
        <button id="close-ticket-modal-btn" class="btn-link" type="button">Kapat</button>
      </div>

      <section class="card" style="margin-bottom:12px;">
        <h2 class="card-title">${escHtml(guide.title)}</h2>
        <div style="margin-top:6px; font-weight:700; color:var(--success);">${escHtml(guide.priceSummary)}</div>
        <button id="bookmark-ticket-btn" class="btn-primary" style="margin-top:12px;" type="button">
          ${isSaved ? 'Çevrimdışı Kasada Kayıtlı ✓' : 'Bilet Rehberini Çevrimdışı Kaydet'}
        </button>
      </section>

      <h3 class="section-heading">Nereden ve Nasıl Alınır?</h3>
      ${(guide.channels || []).map((ch) => `
        <div class="card" style="margin-bottom:10px;">
          <span class="pill">${escHtml(ch.type)}</span>
          <h4 style="margin:6px 0 4px; font-size:15px;">${escHtml(ch.name)}</h4>
          <p class="muted" style="margin:0;">${escHtml(ch.instructions)}</p>
          ${ch.url ? `<a href="${escHtml(ch.url)}" target="_blank" rel="noopener" class="citation-link" style="margin-top:8px;">Resmi Sayfayı Aç ↗</a>` : ''}
        </div>
      `).join('')}

      ${(guide.touristPasses || []).length ? `
        <h3 class="section-heading">İndirimli Turist Kartları</h3>
        ${guide.touristPasses.map((p) => `
          <div class="card" style="margin-bottom:10px;">
            <div style="display:flex; justify-content:space-between;">
              <strong>${escHtml(p.name)}</strong>
              <span class="pill success">${escHtml(p.priceText)}</span>
            </div>
            <p class="muted" style="margin:6px 0 4px;">${escHtml(p.savingsNote)}</p>
            <div class="small-muted">Alım Noktası: ${escHtml(p.whereToBuy)}</div>
          </div>
        `).join('')}
      ` : ''}

      <div class="card" style="margin-bottom:10px;">
        <strong style="color:var(--warning); font-size:14px;">Bilet Onaylama & Kural</strong>
        <p class="muted" style="margin:6px 0 0;">${escHtml(guide.validationRules || 'Biniş veya giriş öncesi bileti okutunuz.')}</p>
      </div>

      ${(guide.insiderTips || []).length ? `
        <div class="card">
          <strong style="color:var(--primary); font-size:14px;">Pratik İpuçları</strong>
          <ul style="margin:6px 0 0; padding-left:18px; color:var(--text-secondary); font-size:13px;">
            ${guide.insiderTips.map((t) => `<li style="margin-bottom:4px;">${escHtml(t)}</li>`).join('')}
          </ul>
        </div>
      ` : ''}
    `;

    modal.classList.add('open');
    document.getElementById('close-ticket-modal-btn').addEventListener('click', () => modal.classList.remove('open'));
    document.getElementById('bookmark-ticket-btn').addEventListener('click', () => {
      if (!store.tickets.some((t) => t.title === guide.title)) {
        store.tickets.unshift({ ...guide, id: 'tkt_' + Date.now() });
        saveStore(store);
      }
      document.getElementById('bookmark-ticket-btn').textContent = 'Çevrimdışı Kasada Kayıtlı ✓';
      showToast('Bilet rehberi çevrimdışı kaydedildi!');
    });
  }

  document.getElementById('ticket-modal').addEventListener('click', (e) => {
    if (e.target.id === 'ticket-modal') e.target.classList.remove('open');
  });

  // --- Kalkış Havalimanı, Aktarma Bilgileri, Ülke ve İniş Havalimanı Otomatik Tespiti ---
  const departureInputEl = document.getElementById('departure-airport-input');
  const departureListEl = document.getElementById('departure-suggestions');
  const clearDepartureBtn = document.getElementById('clear-departure-btn');
  const addLayoverBtn = document.getElementById('add-layover-btn');
  const layoversContainerEl = document.getElementById('layovers-container');
  const flightPreviewEl = document.getElementById('flight-route-preview');

  const countryInputEl = document.getElementById('country-input');
  const countryListEl = document.getElementById('country-suggestions');
  const clearCountryBtn = document.getElementById('clear-country-btn');
  const airportInputEl = document.getElementById('airport-input');
  const airportListEl = document.getElementById('airport-suggestions');
  const detectedPillEl = document.getElementById('detected-airport-pill');
  const hotelInputEl = document.getElementById('hotel-input');
  const hotelListEl = document.getElementById('hotel-suggestions');

  let airportRemoteTimer = null;
  let hotelRemoteTimer = null;

  state.detectedDeparture = null;
  state.layovers = [];
  state.selectedCountry = '';
  state.detectedAirport = (window.AIRPORTS_CATALOG || [])[0] || null;

  function updateFlightRoutePreview() {
    const depVal = departureInputEl.value.trim();
    const depCode = state.detectedDeparture?.code || (depVal.match(/\(([A-Z]{3})\)/)?.[1] || depVal.slice(0, 12));
    const arrCode = state.detectedAirport?.code || (airportInputEl.value.match(/\(([A-Z]{3})\)/)?.[1] || 'HEDEF');
    const validLayovers = state.layovers.filter((l) => (l.airport || '').trim().length > 0);

    if (!depVal && !validLayovers.length) {
      flightPreviewEl.style.display = 'none';
      return;
    }

    flightPreviewEl.style.display = 'flex';
    flightPreviewEl.innerHTML = `
      ${depVal ? `<span class="flight-code-pill">${escHtml(depCode)}</span><span class="line-arrow">→</span>` : ''}
      ${validLayovers.map((l) => `
        <span class="flight-layover-tag">${escHtml(l.code || l.airport)} • ${escHtml(l.waitDuration || 'Aktarma')}</span>
        <span class="line-arrow">→</span>
      `).join('')}
      <span class="flight-code-pill" style="background:var(--success);">${escHtml(arrCode)}</span>
    `;
  }

  function renderLayovers() {
    if (!state.layovers.length) {
      layoversContainerEl.innerHTML = '';
      updateFlightRoutePreview();
      return;
    }

    layoversContainerEl.innerHTML = state.layovers.map((l, idx) => `
      <div class="layover-card" data-layover-row="${idx}">
        <div style="display:flex; justify-content:space-between; align-items:center;">
          <strong style="font-size:12.5px; color:var(--accent);">${idx + 1}. Aktarma Noktası</strong>
          <button type="button" class="btn-link" style="color:var(--danger); font-size:12px;" data-remove-layover="${idx}">Kaldır</button>
        </div>
        <input type="text" class="input" style="padding:9px 11px; font-size:13.5px;" data-layover-airport="${idx}" value="${escHtml(l.airport)}" placeholder="Aktarma havalimanı (Örn: Frankfurt FRA, Doha DOH, Münih MUC)" />
        <div class="form-row">
          <input type="text" class="input" style="padding:8px 10px; font-size:13px;" data-layover-wait="${idx}" value="${escHtml(l.waitDuration)}" placeholder="Bekleme (Örn: 2s 15dk)" />
          <select class="select" style="padding:8px 10px; font-size:12.5px;" data-layover-bag="${idx}">
            <option value="Bagaj hedefe doğrudan aktarılır" ${l.baggageRule === 'Bagaj hedefe doğrudan aktarılır' ? 'selected' : ''}>Bagaj hedefe bağlı</option>
            <option value="Aktarmada bagajı alıp tekrar teslim etmelisiniz" ${l.baggageRule === 'Aktarmada bagajı alıp tekrar teslim etmelisiniz' ? 'selected' : ''}>Bagaj tekrar teslim</option>
            <option value="Terminal değişikliği / Pasaport kontrolü var" ${l.baggageRule === 'Terminal değişikliği / Pasaport kontrolü var' ? 'selected' : ''}>Terminal / Pasaport geçişi</option>
          </select>
        </div>
      </div>
    `).join('');

    layoversContainerEl.querySelectorAll('[data-remove-layover]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.layovers.splice(Number(btn.dataset.removeLayover), 1);
        renderLayovers();
      });
    });

    layoversContainerEl.querySelectorAll('[data-layover-airport]').forEach((inp) => {
      inp.addEventListener('input', () => {
        const i = Number(inp.dataset.layoverAirport);
        state.layovers[i].airport = inp.value;
        const match = searchLocalAirports(inp.value)[0];
        state.layovers[i].code = match ? match.code : '';
        updateFlightRoutePreview();
      });
    });

    layoversContainerEl.querySelectorAll('[data-layover-wait]').forEach((inp) => {
      inp.addEventListener('input', () => {
        state.layovers[Number(inp.dataset.layoverWait)].waitDuration = inp.value;
        updateFlightRoutePreview();
      });
    });

    layoversContainerEl.querySelectorAll('[data-layover-bag]').forEach((sel) => {
      sel.addEventListener('change', () => {
        state.layovers[Number(sel.dataset.layoverBag)].baggageRule = sel.value;
      });
    });

    updateFlightRoutePreview();
  }

  addLayoverBtn.addEventListener('click', () => {
    state.layovers.push({
      airport: '',
      code: '',
      waitDuration: '2s 15dk',
      baggageRule: 'Bagaj hedefe doğrudan aktarılır'
    });
    renderLayovers();
  });

  function setDepartureAirport(ap) {
    state.detectedDeparture = ap;
    if (ap) {
      departureInputEl.value = `${ap.name} (${ap.code})`;
      clearDepartureBtn.style.display = 'inline-block';
    } else {
      departureInputEl.value = '';
      clearDepartureBtn.style.display = 'none';
    }
    departureListEl.classList.remove('open');
    updateFlightRoutePreview();
  }

  departureInputEl.addEventListener('input', () => {
    const val = departureInputEl.value.trim();
    clearDepartureBtn.style.display = val ? 'inline-block' : 'none';
    if (!val) {
      state.detectedDeparture = null;
      departureListEl.classList.remove('open');
      updateFlightRoutePreview();
      return;
    }
    const matches = searchLocalAirports(val, true);
    state.detectedDeparture = matches[0] || null;
    updateFlightRoutePreview();

    if (!matches.length) {
      departureListEl.classList.remove('open');
      return;
    }
    departureListEl.innerHTML = matches.map((ap, i) => `
      <button type="button" class="autocomplete-item" data-dep-idx="${i}" role="option">
        <div>
          <div style="font-size:13.5px; font-weight:700;">${escHtml(ap.name)}</div>
          <div class="small-muted">${escHtml(ap.city)}, ${escHtml(ap.country)}</div>
        </div>
        <span class="autocomplete-code">${escHtml(ap.code)}</span>
      </button>
    `).join('');
    departureListEl.classList.add('open');
    departureListEl.querySelectorAll('.autocomplete-item').forEach((btn) => {
      btn.addEventListener('click', () => setDepartureAirport(matches[Number(btn.dataset.depIdx)]));
    });
  });

  clearDepartureBtn.addEventListener('click', () => setDepartureAirport(null));

  document.getElementById('quick-departure-chips').addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-dep-code]');
    if (!btn) return;
    const ap = (window.AIRPORTS_CATALOG || []).find((a) => a.code === btn.dataset.depCode);
    if (ap) setDepartureAirport(ap);
  });

  // Katalogdaki tüm ülkeler (Türkçe ad + havalimanı sayısı)
  const COUNTRY_LIST = (() => {
    const map = new Map();
    for (const ap of (window.AIRPORTS_CATALOG || [])) {
      const prev = map.get(ap.country) || { name: ap.country, count: 0, aliases: new Set() };
      prev.count += 1;
      (ap.aliases || '').split(' ').forEach((a) => { if (a) prev.aliases.add(a); });
      map.set(ap.country, prev);
    }
    return [...map.values()].map((c) => ({
      name: c.name,
      count: c.count,
      aliases: [...c.aliases].join(' ')
    })).sort((a, b) => a.name.localeCompare(b.name, 'tr'));
  })();

  function updateClearCountryBtn() {
    clearCountryBtn.style.display = countryInputEl.value.trim() ? 'inline-block' : 'none';
  }

  function applySelectedCountry(countryName, openAirportsDropdown = false) {
    state.selectedCountry = countryName.trim();
    countryInputEl.value = state.selectedCountry;
    updateClearCountryBtn();
    countryListEl.classList.remove('open');

    const assistantCountryEl = document.getElementById('assistant-country-input');
    if (assistantCountryEl && state.selectedCountry) {
      assistantCountryEl.value = state.selectedCountry;
    }

    if (state.selectedCountry) {
      const countryAirports = getAirportsForCountry(state.selectedCountry);
      airportInputEl.placeholder = `${state.selectedCountry} havalimanı seçin veya yazın...`;
      if (openAirportsDropdown && countryAirports.length) {
        airportInputEl.value = '';
        setDetectedAirport(countryAirports[0], false);
        renderAirportSuggestions(countryAirports.slice(0, 7));
      }
    } else {
      airportInputEl.placeholder = 'Örn: FCO, Roma, Charles de Gaulle, Münih...';
    }
  }

  function getAirportsForCountry(countryName) {
    const normCountry = normalizeTR(countryName);
    if (!normCountry) return [];
    return (window.AIRPORTS_CATALOG || []).filter((ap) =>
      normalizeTR(ap.country).includes(normCountry) || normalizeTR(ap.aliases || '').includes(normCountry)
    );
  }

  function searchCountries(rawQuery) {
    const q = normalizeTR(rawQuery).trim();
    if (!q) return COUNTRY_LIST.slice(0, 8);
    return COUNTRY_LIST.filter((c) =>
      normalizeTR(c.name).includes(q) || normalizeTR(c.aliases).includes(q)
    ).sort((a, b) => {
      const aStarts = normalizeTR(a.name).startsWith(q) ? 1 : 0;
      const bStarts = normalizeTR(b.name).startsWith(q) ? 1 : 0;
      return bStarts - aStarts;
    }).slice(0, 7);
  }

  function renderCountrySuggestions(items) {
    if (!items.length) {
      countryListEl.classList.remove('open');
      countryListEl.innerHTML = '';
      return;
    }
    countryListEl.innerHTML = items.map((c, i) => `
      <button type="button" class="autocomplete-item" data-country-idx="${i}" role="option">
        <div>
          <div style="font-size:13.5px; font-weight:700;">${escHtml(c.name)}</div>
          <div class="small-muted">${c.count} havalimanı kayıtlı</div>
        </div>
        <span class="autocomplete-code">ÜLKE</span>
      </button>
    `).join('');
    countryListEl.classList.add('open');

    countryListEl.querySelectorAll('.autocomplete-item').forEach((btn) => {
      btn.addEventListener('click', () => {
        const chosen = items[Number(btn.dataset.countryIdx)];
        if (chosen) applySelectedCountry(chosen.name, true);
      });
    });
  }

  countryInputEl.addEventListener('input', () => {
    const val = countryInputEl.value.trim();
    state.selectedCountry = val;
    updateClearCountryBtn();
    renderCountrySuggestions(searchCountries(val));
  });

  countryInputEl.addEventListener('focus', () => {
    renderCountrySuggestions(searchCountries(countryInputEl.value));
  });

  clearCountryBtn.addEventListener('click', () => {
    applySelectedCountry('', false);
    airportListEl.classList.remove('open');
  });

  function setDetectedAirport(airport, updateInputText = false) {
    state.detectedAirport = airport;
    if (airport) {
      detectedPillEl.textContent = `Tespit edildi: ${airport.city}, ${airport.country} • ${airport.code}`;
      detectedPillEl.className = 'pill success';
      detectedPillEl.style.display = 'inline-flex';
      if (updateInputText) {
        airportInputEl.value = `${airport.name} (${airport.code})`;
        if (airport.country) {
          state.selectedCountry = airport.country;
          countryInputEl.value = airport.country;
          updateClearCountryBtn();
        }
      }
      hotelInputEl.placeholder = `Örn: ${airport.city} şehir merkezi veya otel adınız`;
      // Diğer sekmelerin şehir/ülke bağlamını da otomatik güncelle
      const routeCityEl = document.getElementById('route-city-input');
      const assistantCountryEl = document.getElementById('assistant-country-input');
      if (routeCityEl && airport.city) routeCityEl.value = airport.city;
      if (assistantCountryEl && airport.country) assistantCountryEl.value = airport.country;
    } else {
      detectedPillEl.textContent = state.selectedCountry
        ? `${state.selectedCountry} içinden bir havalimanı yazın`
        : 'Havalimanı adı, şehir veya 3 harfli IATA kodu yazın';
      detectedPillEl.className = 'pill warning';
    }
    updateFlightRoutePreview();
    if (typeof renderTrustedPlatformsGuide === 'function') {
      renderTrustedPlatformsGuide();
    }
  }

  function searchLocalAirports(rawQuery, ignoreCountryFilter = false) {
    const q = normalizeTR(rawQuery).trim();
    const countryFilter = ignoreCountryFilter ? '' : normalizeTR(state.selectedCountry || countryInputEl.value).trim();
    const catalog = window.AIRPORTS_CATALOG || [];

    if (!q && countryFilter) {
      return getAirportsForCountry(countryFilter).slice(0, 7);
    }
    if (!q) return [];

    const scored = [];
    for (const ap of catalog) {
      const code = normalizeTR(ap.code);
      const city = normalizeTR(ap.city);
      const name = normalizeTR(ap.name);
      const country = normalizeTR(ap.country);
      const aliases = normalizeTR(ap.aliases || '');

      let score = 0;
      if (code === q) score = 100;
      else if (code.startsWith(q)) score = 90;
      else if (city.startsWith(q)) score = 85;
      else if (name.startsWith(q)) score = 80;
      else if (aliases.split(' ').some((a) => a.startsWith(q))) score = 75;
      else if (city.includes(q) || name.includes(q) || country.includes(q) || aliases.includes(q)) score = 60;

      if (score > 0) {
        // Kullanıcı bir ülke girdiyse o ülkedeki havalimanlarını en üste taşı
        if (countryFilter && (country.includes(countryFilter) || aliases.includes(countryFilter))) {
          score += 50;
        }
        scored.push({ ap, score });
      }
    }

    scored.sort((a, b) => b.score - a.score);
    return scored.slice(0, 6).map((s) => s.ap);
  }

  function renderAirportSuggestions(items) {
    if (!items.length) {
      airportListEl.classList.remove('open');
      airportListEl.innerHTML = '';
      return;
    }

    airportListEl.innerHTML = items.map((ap, i) => `
      <button type="button" class="autocomplete-item" data-ap-idx="${i}" role="option">
        <div>
          <div style="font-size:13.5px; font-weight:700;">${escHtml(ap.name)}</div>
          <div class="small-muted">${escHtml(ap.city)}, ${escHtml(ap.country)}</div>
        </div>
        <span class="autocomplete-code">${escHtml(ap.code)}</span>
      </button>
    `).join('');
    airportListEl.classList.add('open');

    airportListEl.querySelectorAll('.autocomplete-item').forEach((btn) => {
      btn.addEventListener('click', () => {
        const chosen = items[Number(btn.dataset.apIdx)];
        if (!chosen) return;
        setDetectedAirport(chosen, true);
        airportListEl.classList.remove('open');
        // Eğer konaklama alanı hala varsayılan Roma ise yeni şehrin merkeziyle öner
        if (!hotelInputEl.value.trim() || hotelInputEl.value === 'Piazza Navona, Roma') {
          hotelInputEl.value = `${chosen.city} Merkez`;
        }
      });
    });
  }

  async function searchRemoteAirports(query) {
    if (!navigator.onLine || query.trim().length < 3) return [];
    try {
      const countryBias = (state.selectedCountry || countryInputEl.value).trim();
      const fullQ = countryBias ? `${query} ${countryBias} airport` : `${query} airport`;
      const url = `https://nominatim.openstreetmap.org/search?format=json&addressdetails=1&limit=5&accept-language=tr&q=${encodeURIComponent(fullQ)}`;
      const res = await fetch(url);
      if (!res.ok) return [];
      const rows = await res.json();
      return rows
        .filter((r) => r.class === 'aeroway' || (r.display_name || '').toLowerCase().includes('airport') || (r.display_name || '').toLowerCase().includes('havaliman'))
        .map((r) => {
          const shortName = (r.name || r.display_name.split(',')[0]).trim();
          const city = r.address?.city || r.address?.town || r.address?.state || shortName;
          const country = r.address?.country || countryBias || '';
          const iataMatch = (r.display_name || '').match(/\b([A-Z]{3})\b/);
          return {
            code: iataMatch ? iataMatch[1] : 'AIR',
            name: shortName,
            city,
            country
          };
        });
    } catch {
      return [];
    }
  }

  airportInputEl.addEventListener('input', () => {
    const val = airportInputEl.value.trim();
    if (!val) {
      const countryAirports = getAirportsForCountry(state.selectedCountry || countryInputEl.value);
      setDetectedAirport(null, false);
      renderAirportSuggestions(countryAirports.slice(0, 6));
      return;
    }

    const localMatches = searchLocalAirports(val);
    if (localMatches.length > 0) {
      // Yazarken en güçlü eşleşmeyi anında otomatik tespit et
      setDetectedAirport(localMatches[0], false);
      renderAirportSuggestions(localMatches);
    } else {
      detectedPillEl.textContent = 'Dünya genelinde havalimanı aranıyor...';
      detectedPillEl.className = 'pill';
      renderAirportSuggestions([]);
    }

    clearTimeout(airportRemoteTimer);
    if (localMatches.length < 2 && val.length >= 3 && navigator.onLine) {
      airportRemoteTimer = setTimeout(async () => {
        const remote = await searchRemoteAirports(val);
        if (airportInputEl.value.trim() !== val) return;
        const merged = [...localMatches];
        for (const r of remote) {
          if (!merged.some((m) => normalizeTR(m.name) === normalizeTR(r.name))) {
            merged.push(r);
          }
        }
        if (merged.length > 0) {
          setDetectedAirport(merged[0], false);
          renderAirportSuggestions(merged.slice(0, 6));
        } else {
          setDetectedAirport(null, false);
        }
      }, 380);
    }
  });

  airportInputEl.addEventListener('focus', () => {
    const matches = searchLocalAirports(airportInputEl.value.trim());
    if (matches.length) renderAirportSuggestions(matches);
  });

  // Konaklama adresi için tespit edilen şehre/ülkeye odaklı otomatik tamamlama
  hotelInputEl.addEventListener('input', () => {
    const val = hotelInputEl.value.trim();
    clearTimeout(hotelRemoteTimer);
    if (val.length < 3 || !navigator.onLine) {
      hotelListEl.classList.remove('open');
      return;
    }
    hotelRemoteTimer = setTimeout(async () => {
      try {
        const locBias = state.detectedAirport
          ? ` ${state.detectedAirport.city} ${state.detectedAirport.country}`
          : (state.selectedCountry ? ` ${state.selectedCountry}` : '');
        const url = `https://nominatim.openstreetmap.org/search?format=json&limit=4&accept-language=tr&q=${encodeURIComponent(val + locBias)}`;
        const res = await fetch(url);
        if (!res.ok) return;
        const rows = await res.json();
        if (hotelInputEl.value.trim() !== val || !rows.length) {
          hotelListEl.classList.remove('open');
          return;
        }
        hotelListEl.innerHTML = rows.map((r, i) => `
          <button type="button" class="autocomplete-item" data-hotel-idx="${i}" role="option">
            <div>
              <div style="font-size:13px; font-weight:600;">${escHtml(r.display_name.split(',').slice(0, 2).join(', '))}</div>
              <div class="small-muted">${escHtml(r.display_name.split(',').slice(2, 4).join(', '))}</div>
            </div>
          </button>
        `).join('');
        hotelListEl.classList.add('open');
        hotelListEl.querySelectorAll('.autocomplete-item').forEach((btn) => {
          btn.addEventListener('click', () => {
            const chosen = rows[Number(btn.dataset.hotelIdx)];
            if (chosen) {
              hotelInputEl.value = chosen.display_name.split(',').slice(0, 3).join(', ');
            }
            hotelListEl.classList.remove('open');
          });
        });
      } catch {}
    }, 420);
  });

  // Dışarı tıklanınca öneri listelerini kapat
  document.addEventListener('click', (e) => {
    if (!e.target.closest('.autocomplete-wrap')) {
      departureListEl.classList.remove('open');
      countryListEl.classList.remove('open');
      airportListEl.classList.remove('open');
      hotelListEl.classList.remove('open');
    }
  });

  document.getElementById('quick-airport-chips').addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-airport]');
    if (!btn) return;
    const match = (window.AIRPORTS_CATALOG || []).find((a) => a.code === btn.dataset.code);
    if (match) {
      setDetectedAirport(match, true);
    } else {
      airportInputEl.value = btn.dataset.airport;
    }
    hotelInputEl.value = btn.dataset.dest;
    airportListEl.classList.remove('open');
    countryListEl.classList.remove('open');
  });

  document.getElementById('toggle-arrival-form-btn').addEventListener('click', () => {
    const body = document.getElementById('arrival-form-body');
    const isHidden = body.style.display === 'none';
    body.style.display = isHidden ? 'block' : 'none';
    document.getElementById('toggle-arrival-form-btn').textContent = isHidden ? 'Gizle' : 'Düzenle';
  });

  document.getElementById('generate-arrival-btn').addEventListener('click', generateArrivalPlan);

  // =========================================================================
  // MODÜL 1B: OTEL & KONAKLAMA ÖNERİSİ, ODA FOTOĞRAFLARI VE 8 GÜVENİLİR PLATFORM
  // =========================================================================
  const checkinInput = document.getElementById('hotel-checkin');
  const checkoutInput = document.getElementById('hotel-checkout');
  const nightsPill = document.getElementById('hotel-nights-pill');
  const dateErrorEl = document.getElementById('hotel-date-error');
  const onlyAvailCheckbox = document.getElementById('only-available-hotels');
  const hotelSortSelect = document.getElementById('hotel-sort-select');
  const searchHotelsBtn = document.getElementById('search-hotels-btn');
  const hotelResultsList = document.getElementById('hotel-results-list');
  const hotelTypeChips = document.getElementById('hotel-type-filter-chips');
  const trustedPlatformsGrid = document.getElementById('trusted-platforms-grid');

  state.currentHotels = [];
  state.hotelTypeFilter = 'all';

  function toISODate(date) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  function initHotelDates() {
    const today = new Date();
    const defaultIn = new Date(today);
    defaultIn.setDate(today.getDate() + 14);
    const defaultOut = new Date(defaultIn);
    defaultOut.setDate(defaultIn.getDate() + 3);

    checkinInput.min = toISODate(today);
    checkoutInput.min = toISODate(new Date(today.getTime() + 86400000));
    checkinInput.value = toISODate(defaultIn);
    checkoutInput.value = toISODate(defaultOut);
    validateHotelDates();
  }

  function validateHotelDates() {
    const inVal = checkinInput.value;
    const outVal = checkoutInput.value;
    const todayStr = toISODate(new Date());

    if (!inVal || !outVal) {
      dateErrorEl.textContent = 'Lütfen giriş ve çıkış tarihlerini seçin.';
      dateErrorEl.style.display = 'block';
      nightsPill.textContent = 'Tarih Seçin';
      return { valid: false, nights: 0 };
    }

    if (inVal < todayStr) {
      dateErrorEl.textContent = 'Giriş tarihi bugünden önceki bir tarih olamaz.';
      dateErrorEl.style.display = 'block';
      nightsPill.textContent = 'Geçersiz Tarih';
      return { valid: false, nights: 0 };
    }

    const dIn = new Date(inVal + 'T00:00:00');
    const dOut = new Date(outVal + 'T00:00:00');
    const nights = Math.round((dOut - dIn) / 86400000);

    if (nights < 1) {
      dateErrorEl.textContent = 'Çıkış tarihi, giriş tarihinden en az 1 gün sonra olmalıdır.';
      dateErrorEl.style.display = 'block';
      nightsPill.textContent = 'Geçersiz Aralık';
      return { valid: false, nights: 0 };
    }

    if (nights > 30) {
      dateErrorEl.textContent = 'En fazla 30 gecelik konaklama aralığı kontrol edilebilir.';
      dateErrorEl.style.display = 'block';
      nightsPill.textContent = `${nights} Gece`;
      return { valid: false, nights };
    }

    dateErrorEl.style.display = 'none';
    nightsPill.textContent = `${nights} Gece`;
    return { valid: true, nights, checkIn: inVal, checkOut: outVal, dIn, dOut };
  }

  checkinInput.addEventListener('change', () => {
    const dIn = new Date(checkinInput.value + 'T00:00:00');
    if (!isNaN(dIn)) {
      const nextDay = new Date(dIn.getTime() + 86400000);
      checkoutInput.min = toISODate(nextDay);
      if (!checkoutInput.value || checkoutInput.value <= checkinInput.value) {
        const autoOut = new Date(dIn.getTime() + 3 * 86400000);
        checkoutInput.value = toISODate(autoOut);
      }
    }
    validateHotelDates();
    renderTrustedPlatformsGuide();
  });

  checkoutInput.addEventListener('change', () => {
    validateHotelDates();
    renderTrustedPlatformsGuide();
  });

  function buildPlatformUrl(platformId, hotelName, city, checkIn, checkOut, guests) {
    const target = hotelName ? `${hotelName}, ${city}` : city;
    const q = encodeURIComponent(target);
    const cityQ = encodeURIComponent(city || 'Roma');
    const g = guests || 2;
    switch (platformId) {
      case 'booking':
        return `https://www.booking.com/searchresults.tr.html?ss=${q}&checkin=${checkIn}&checkout=${checkOut}&group_adults=${g}&no_rooms=1`;
      case 'airbnb':
        return `https://www.airbnb.com.tr/s/${cityQ}/homes?checkin=${checkIn}&checkout=${checkOut}&adults=${g}`;
      case 'google':
        return `https://www.google.com/travel/hotels?q=${encodeURIComponent(`${target} ${checkIn} ${checkOut}`)}`;
      case 'agoda':
        return `https://www.agoda.com/tr-tr/search?textToSearch=${q}&checkIn=${checkIn}&checkOut=${checkOut}&adults=${g}&rooms=1`;
      case 'hotelscom':
        return `https://tr.hotels.com/Hotel-Search?destination=${q}&startDate=${checkIn}&endDate=${checkOut}&adults=${g}`;
      case 'expedia':
        return `https://www.expedia.com/Hotel-Search?destination=${q}&startDate=${checkIn}&endDate=${checkOut}&adults=${g}`;
      case 'tripadvisor':
        return `https://www.tripadvisor.com.tr/Search?q=${q}`;
      case 'hostelworld':
        return `https://www.hostelworld.com/st/hostels/${cityQ.toLowerCase()}/?dateFrom=${checkIn}&dateTo=${checkOut}&number_of_guests=${g}`;
      default:
        return `https://www.google.com/travel/hotels?q=${q}`;
    }
  }

  function getActiveHotelSearchCity() {
    return state.detectedAirport?.city
      || document.getElementById('route-city-input')?.value?.trim()
      || document.getElementById('airport-input').value.split('(')[0].trim()
      || 'Roma';
  }

  function renderTrustedPlatformsGuide() {
    if (!trustedPlatformsGrid) return;
    const platforms = window.TRUSTED_STAY_PLATFORMS || [];
    const dateInfo = validateHotelDates();
    const city = getActiveHotelSearchCity();
    const guests = Number(document.getElementById('passenger-count')?.value) || 2;
    const cIn = dateInfo.checkIn || checkinInput.value || '';
    const cOut = dateInfo.checkOut || checkoutInput.value || '';

    trustedPlatformsGrid.innerHTML = platforms.map((p) => {
      const url = buildPlatformUrl(p.id, '', city, cIn, cOut, guests);
      return `
        <div class="platform-card">
          <div style="display:flex; justify-content:space-between; align-items:center; gap:4px;">
            <strong>${escHtml(p.name)}</strong>
            <span class="pill" style="font-size:9.5px; padding:2px 6px;">${escHtml(p.category)}</span>
          </div>
          <div style="font-size:10.5px; font-weight:700; color:var(--accent);">${escHtml(p.badge)}</div>
          <div class="small-muted">${escHtml(p.strength)}</div>
          <a href="${url}" target="_blank" rel="noopener" class="btn-link" style="padding:2px 0 0; font-size:11.5px; text-align:left; text-decoration:none;">
            ${escHtml(city)} Ara ↗
          </a>
        </div>
      `;
    }).join('');
  }

  function evaluateDateAvailability(hotel, dateInfo, guests) {
    const today = new Date();
    const daysAhead = Math.max(0, Math.round((dateInfo.dIn - today) / 86400000));
    const month = dateInfo.dIn.getMonth() + 1;
    const isPeakSeason = (month >= 5 && month <= 9) || month === 12;
    const dayOfWeek = dateInfo.dIn.getDay();
    const includesWeekend = dayOfWeek === 5 || dayOfWeek === 6 || dateInfo.nights >= 5;

    const seedStr = `${hotel.name}|${dateInfo.checkIn}|${dateInfo.checkOut}`;
    let hash = 0;
    for (let i = 0; i < seedStr.length; i++) {
      hash = ((hash << 5) - hash + seedStr.charCodeAt(i)) | 0;
    }
    const bucket = Math.abs(hash) % 10;

    let multiplier = 1.0;
    if (isPeakSeason) multiplier += 0.16;
    if (includesWeekend) multiplier += 0.08;
    if (daysAhead <= 5) multiplier += 0.12;
    if (guests >= 3) multiplier += 0.22;

    const nightlyLocal = Math.round(hotel.nightlyPriceLocal * multiplier);
    const nightlyTRY = Math.round(hotel.nightlyPriceTRY * multiplier);

    let status = 'open';
    let roomsLeft = 4 + (bucket % 5);
    let label = `Müsait • ${roomsLeft} oda kaldı`;

    if (daysAhead <= 3 && bucket < 3) {
      status = 'full';
      roomsLeft = 0;
      label = 'Seçili tarihlerde dolu';
    } else if ((isPeakSeason && includesWeekend && bucket < 3) || daysAhead <= 7) {
      status = 'limited';
      roomsLeft = 1 + (bucket % 2);
      label = `Son ${roomsLeft} oda • Hızlı tükeniyor`;
    } else if (bucket === 0 && hotel.rating >= 9.2 && isPeakSeason) {
      status = 'full';
      roomsLeft = 0;
      label = 'Seçili tarihlerde dolu';
    }

    const altStart = new Date(dateInfo.dIn.getTime() + 2 * 86400000);
    const altEnd = new Date(altStart.getTime() + dateInfo.nights * 86400000);

    return {
      status,
      roomsLeft,
      label,
      nightlyLocal,
      nightlyTRY,
      totalLocal: nightlyLocal * dateInfo.nights,
      totalTRY: nightlyTRY * dateInfo.nights,
      altDateRange: `${altStart.toLocaleDateString('tr-TR', { day: 'numeric', month: 'short' })} – ${altEnd.toLocaleDateString('tr-TR', { day: 'numeric', month: 'short' })}`
    };
  }

  function ensureHotelMediaAndRooms(hotel) {
    const propType = hotel.propertyType || 'Otel';
    const defaultCover = propType === 'Apart / Ev'
      ? './images/hotels/room_studio.jpg'
      : (propType === 'Hostel / Ekonomik' ? './images/hotels/room_standard.jpg' : './images/hotels/hotel_boutique.jpg');
    const coverImage = hotel.coverImage || defaultCover;
    const gallery = (hotel.gallery && hotel.gallery.length) ? hotel.gallery : [
      { url: coverImage, caption: `${hotel.name} — Genel Görünüm` },
      { url: './images/hotels/room_deluxe.jpg', caption: 'Deluxe Çift Kişilik Oda' },
      { url: './images/hotels/room_standard.jpg', caption: 'Standart Şehir Odası' }
    ];
    const rooms = (hotel.rooms && hotel.rooms.length) ? hotel.rooms : [
      {
        name: propType === 'Apart / Ev' ? 'Stüdyo Daire (Mutfaklı)' : 'Standart Çift Kişilik Oda',
        sizeSqm: propType === 'Apart / Ev' ? 32 : 20,
        bedType: '1 Çift Kişilik veya 2 Tek Yatak',
        maxGuests: 2,
        priceMultiplier: 1.0,
        image: propType === 'Apart / Ev' ? './images/hotels/room_studio.jpg' : './images/hotels/room_standard.jpg',
        amenities: ['Özel Banyo', 'Yüksek Hızlı Wi-Fi', 'Klima', 'Kasa'],
        breakfastIncluded: false
      },
      {
        name: propType === 'Apart / Ev' ? '1+1 Geniş Aile Dairesi' : 'Deluxe Geniş Oda',
        sizeSqm: propType === 'Apart / Ev' ? 48 : 28,
        bedType: '1 King Yatak + Oturma Alanı',
        maxGuests: 3,
        priceMultiplier: 1.26,
        image: './images/hotels/room_deluxe.jpg',
        amenities: ['Geniş Manzara', 'Kahve Makinesi', 'Çalışma Masası', 'Bornoz & Terlik'],
        breakfastIncluded: true
      }
    ];
    const platformScores = hotel.platformScores || {
      booking: `${Number(hotel.rating || 8.8).toFixed(1)}/10`,
      google: `${Math.min(5, Math.max(4.0, (hotel.rating || 8.8) / 2)).toFixed(1)}/5`,
      tripadvisor: '4.5/5'
    };
    return {
      ...hotel,
      propertyType: propType,
      coverImage,
      gallery,
      rooms,
      platformScores,
      checkInTime: hotel.checkInTime || '14:00',
      checkOutTime: hotel.checkOutTime || '11:00',
      breakfastInfo: hotel.breakfastInfo || 'Kahvaltı seçeneği rezervasyon tipine göre değişir',
      cityTaxInfo: hotel.cityTaxInfo || 'Yerel şehir vergisi tesiste tahsil edilebilir',
      amenities: (hotel.amenities && hotel.amenities.length) ? hotel.amenities : ['Ücretsiz Wi-Fi', 'Klima', '7/24 Destek', 'Bagaj Emaneti']
    };
  }

  function getCatalogHotelsForCity(city, country) {
    const norm = normalizeTR(city);
    const catalog = window.HOTELS_CATALOG || {};
    if (norm.includes('roma') || norm.includes('rome')) return structuredClone(catalog.roma);
    if (norm.includes('paris')) return structuredClone(catalog.paris);
    if (norm.includes('tokyo')) return structuredClone(catalog.tokyo);
    if (norm.includes('londra') || norm.includes('london')) return structuredClone(catalog.londra);

    return [
      {
        name: `${city} Boutique & Suites`,
        propertyType: 'Otel',
        neighborhood: `${city} Tarihi Merkez`,
        address: `Ana Cadde No:18, ${city}${country ? ', ' + country : ''}`,
        stars: 4,
        rating: 9.3,
        reviewCount: 1920,
        budgetTier: 'Üst Segment (₺₺₺)',
        nightlyPriceLocal: 215,
        currencyCode: 'EUR',
        nightlyPriceTRY: 8170,
        coverImage: './images/hotels/hotel_boutique.jpg',
        gallery: [
          { url: './images/hotels/hotel_boutique.jpg', caption: 'Tarihi Cephe & Resepsiyon' },
          { url: './images/hotels/room_deluxe.jpg', caption: 'Deluxe King Oda' },
          { url: './images/hotels/room_standard.jpg', caption: 'Superior Çift Kişilik Oda' }
        ],
        checkInTime: '14:00',
        checkOutTime: '12:00',
        breakfastInfo: 'Teras katında zengin açık büfe kahvaltı dahil',
        cityTaxInfo: 'Şehir vergisi girişte tahsil edilir (~4-6 € / gece)',
        amenities: ['Açık Büfe Kahvaltı', 'Çatı Terası', 'Fiber Wi-Fi', '7/24 Resepsiyon', 'Ses Yalıtımı'],
        platformScores: { booking: '9.3/10', google: '4.7/5', tripadvisor: '4.5/5', agoda: '9.2/10' },
        rooms: [
          { name: 'Superior Çift Kişilik Oda', sizeSqm: 22, bedType: '1 Queen Yatak', maxGuests: 2, priceMultiplier: 1.0, image: './images/hotels/room_standard.jpg', amenities: ['Kahvaltı Dahil', 'Yağmur Duş', 'Kahve Makinesi'], breakfastIncluded: true },
          { name: 'Deluxe Geniş Süit', sizeSqm: 32, bedType: '1 King Yatak + Oturma Alanı', maxGuests: 3, priceMultiplier: 1.28, image: './images/hotels/room_deluxe.jpg', amenities: ['Balkon', 'Kahvaltı Dahil', 'Nespresso', 'Bornoz'], breakfastIncluded: true }
        ],
        reviewSummary: 'Teras kahvaltısı, geniş süit odaları ve güler yüzlü personeliyle en yüksek misafir puanına sahip tesis.',
        pros: ['Zengin açık büfe kahvaltı', 'Çok yüksek konfor ve temizlik', 'Gezilecek yerlere 5 dk'],
        cons: ['Sezonda fiyatlar artış gösterebilir'],
        airportTransitNote: 'Havalimanından direkt ekspres veya taksi ile 30-40 dk.',
        freeCancellation: true
      },
      {
        name: `${city} Grand Central Hotel`,
        propertyType: 'Otel',
        neighborhood: `${city} Merkez İstasyon`,
        address: `Merkez Meydanı, ${city}${country ? ', ' + country : ''}`,
        stars: 4,
        rating: 8.9,
        reviewCount: 2850,
        budgetTier: 'Orta (₺₺)',
        nightlyPriceLocal: 145,
        currencyCode: 'EUR',
        nightlyPriceTRY: 5510,
        coverImage: './images/hotels/hotel_modern.jpg',
        gallery: [
          { url: './images/hotels/hotel_modern.jpg', caption: 'Modern Lobi & Lounge' },
          { url: './images/hotels/room_standard.jpg', caption: 'Standart Modern Oda' },
          { url: './images/hotels/room_deluxe.jpg', caption: 'Executive Oda' }
        ],
        checkInTime: '15:00',
        checkOutTime: '11:00',
        breakfastInfo: 'İsteğe bağlı açık büfe kahvaltı (+16 €)',
        cityTaxInfo: 'Yerel konaklama vergisi girişte ödenir',
        amenities: ['Havalimanı Trenine 4 Dk', 'Hızlı Wi-Fi', 'Klima', 'Ücretsiz Bagaj Odası'],
        platformScores: { booking: '8.9/10', google: '4.5/5', hotelscom: '9.0/10', expedia: '8.8/10' },
        rooms: [
          { name: 'Klasik Çift Kişilik Oda', sizeSqm: 20, bedType: '1 Çift Kişilik veya 2 Tek Yatak', maxGuests: 2, priceMultiplier: 1.0, image: './images/hotels/room_standard.jpg', amenities: ['Smart TV', 'Klima', 'Çalışma Masası'], breakfastIncluded: false },
          { name: 'Executive Üst Kat Oda', sizeSqm: 27, bedType: '1 King Yatak', maxGuests: 3, priceMultiplier: 1.24, image: './images/hotels/room_deluxe.jpg', amenities: ['Şehir Manzarası', 'Kahvaltı Dahil', 'Nespresso'], breakfastIncluded: true }
        ],
        reviewSummary: `Misafir yorumlarında ${city} merkezine yürüme mesafesi, sessiz odaları ve yüksek temizlik puanı öne çıkıyor.`,
        pros: ['Şehir merkezinde yürüme mesafesi', 'Havalimanı toplu taşımasına yakın', 'Ücretsiz iptal seçeneği'],
        cons: ['Hafta sonu erken rezervasyon önerilir'],
        airportTransitNote: 'Havalimanı ekspres hattı ile merkeze inip kısa yürüyüşle ulaşılır.',
        freeCancellation: true
      },
      {
        name: `${city} Central Loft (Airbnb / Apart)`,
        propertyType: 'Apart / Ev',
        neighborhood: `${city} Eski Şehir`,
        address: `Kültür Sokağı No:9, ${city}${country ? ', ' + country : ''}`,
        stars: 4,
        rating: 9.1,
        reviewCount: 480,
        budgetTier: 'Orta (₺₺)',
        nightlyPriceLocal: 138,
        currencyCode: 'EUR',
        nightlyPriceTRY: 5240,
        coverImage: './images/hotels/room_studio.jpg',
        gallery: [
          { url: './images/hotels/room_studio.jpg', caption: 'Aydınlık Stüdyo & Tam Mutfak' },
          { url: './images/hotels/room_deluxe.jpg', caption: 'Yatak Bölümü' }
        ],
        checkInTime: '15:00 (Şifreli Kendi Kendine Giriş)',
        checkOutTime: '11:00',
        breakfastInfo: 'Tam donanımlı mutfak, kahve makinesi ve çevrede fırınlar',
        cityTaxInfo: 'Vergiler platformda şeffaf gösterilir',
        amenities: ['Tam Mutfak', 'Çamaşır Makinesi', 'Süper Ev Sahibi', 'Temassız Giriş', 'Fiber Wi-Fi'],
        platformScores: { airbnb: '4.90/5', booking: '9.0/10', google: '4.7/5' },
        rooms: [
          { name: '1+0 Mutfaklı Stüdyo Daire', sizeSqm: 34, bedType: '1 Queen Yatak', maxGuests: 2, priceMultiplier: 1.0, image: './images/hotels/room_studio.jpg', amenities: ['Tam Mutfak', 'Çamaşır Makinesi', 'Ütü'], breakfastIncluded: false },
          { name: '1+1 Aile Dairesi', sizeSqm: 50, bedType: '1 King Yatak + Açılır Kanepe', maxGuests: 4, priceMultiplier: 1.32, image: './images/hotels/room_deluxe.jpg', amenities: ['Balkon', 'Tam Mutfak', 'Aileye Uygun'], breakfastIncluded: false }
        ],
        reviewSummary: `Ev rahatlığında mutfaklı ve çamaşır makineli, ${city} merkezinde yüksek puanlı Süper Ev Sahibi dairesi.`,
        pros: ['Mutfak ile yeme-içme tasarrufu', '7/24 şifreli esnek giriş', 'Uzun konaklamada indirimli'],
        cons: ['Günlük oda temizliği otel gibi değil, talep üzerine yapılır'],
        airportTransitNote: 'Merkez metro/otobüs durağından 5 dk yürüyüş.',
        freeCancellation: true
      },
      {
        name: `${city} Smart Budget Inn & Private Rooms`,
        propertyType: 'Hostel / Ekonomik',
        neighborhood: `${city} İstasyon Çevresi`,
        address: `İstasyon Bulvarı, ${city}${country ? ', ' + country : ''}`,
        stars: 3,
        rating: 8.7,
        reviewCount: 3180,
        budgetTier: 'Ekonomik (₺)',
        nightlyPriceLocal: 88,
        currencyCode: 'EUR',
        nightlyPriceTRY: 3345,
        coverImage: './images/hotels/room_standard.jpg',
        gallery: [
          { url: './images/hotels/room_standard.jpg', caption: 'Özel Banyolu Ekonomik Oda' },
          { url: './images/hotels/hotel_modern.jpg', caption: 'Ortak Salon & Kafe' }
        ],
        checkInTime: '14:00',
        checkOutTime: '10:30',
        breakfastInfo: 'Ekonomik kahvaltı (+8 €) & ücretsiz ortak mutfak',
        cityTaxInfo: 'Düşük kategori şehir vergisi (~3 €)',
        amenities: ['Özel Banyolu Odalar', 'Metroya 2 Dk', 'Ücretsiz Bagaj Kilidi', '7/24 Güvenlik'],
        platformScores: { hostelworld: '9.1/10', booking: '8.7/10', agoda: '8.8/10' },
        rooms: [
          { name: 'Ekonomik Özel Banyolu Oda', sizeSqm: 15, bedType: '1 Çift Kişilik veya 2 Tek Yatak', maxGuests: 2, priceMultiplier: 1.0, image: './images/hotels/room_standard.jpg', amenities: ['Özel Banyo', 'Klima', 'Wi-Fi'], breakfastIncluded: false }
        ],
        reviewSummary: 'Ekonomik bütçeyle temiz, güvenli ve ulaşım ağının tam ortasında konaklamak isteyen gezginlerin favorisi.',
        pros: ['Uygun gecelik fiyat', 'Tren ve metro durağına 2 dk', 'Hızlı giriş/çıkış'],
        cons: ['Odalar sade ve kompakt tasarımlı'],
        airportTransitNote: 'Havalimanı tren/otobüs durağının hemen yanında.',
        freeCancellation: true
      }
    ];
  }

  function saveHotelOffline(hotel) {
    const existsIdx = store.hotels.findIndex((x) => x.name === hotel.name && x.city === hotel.city);
    const snapshot = {
      ...hotel,
      savedId: 'htl_' + Date.now(),
      savedAt: new Date().toLocaleDateString('tr-TR')
    };
    if (existsIdx >= 0) {
      store.hotels[existsIdx] = snapshot;
    } else {
      store.hotels.unshift(snapshot);
      store.hotels = store.hotels.slice(0, 20);
    }
    saveStore(store);
    showToast(`${hotel.name} ve oda bilgileri çevrimdışı kasaya kaydedildi!`);
  }

  function openHotelDetailModal(hotel) {
    const modal = document.getElementById('hotel-detail-modal');
    const body = document.getElementById('hotel-detail-modal-body');
    const av = hotel.availability;
    const isSaved = store.hotels.some((x) => x.name === hotel.name && x.city === hotel.city);
    const nights = hotel.dateInfo?.nights || 3;
    const platforms = window.TRUSTED_STAY_PLATFORMS || [];

    const scoresEntries = Object.entries(hotel.platformScores || {});
    const platformLabelMap = {
      booking: 'Booking.com',
      airbnb: 'Airbnb',
      google: 'Google',
      agoda: 'Agoda',
      hotelscom: 'Hotels.com',
      expedia: 'Expedia',
      tripadvisor: 'Tripadvisor',
      hostelworld: 'Hostelworld'
    };

    body.innerHTML = `
      <div class="card-title-row">
        <div style="display:flex; gap:6px; flex-wrap:wrap;">
          <span class="pill accent">${escHtml(hotel.propertyType || 'Otel')}</span>
          <span class="avail-badge ${av.status}">${av.status === 'full' ? '✕' : '●'} ${escHtml(av.label)}</span>
        </div>
        <button id="close-hotel-modal-btn" class="btn-link" type="button">Kapat</button>
      </div>

      <div class="modal-gallery-strip">
        ${(hotel.gallery || []).map((g) => `
          <div class="modal-gallery-slide">
            <img src="${escHtml(g.url)}" alt="${escHtml(g.caption)}" />
            <div class="modal-gallery-caption">${escHtml(g.caption)}</div>
          </div>
        `).join('')}
      </div>

      <section class="card" style="margin-bottom:12px;">
        <div class="hotel-header">
          <div style="flex:1;">
            <h2 class="card-title">${escHtml(hotel.name)} ${'★'.repeat(Math.min(5, hotel.stars || 4))}</h2>
            <div class="small-muted">${escHtml(hotel.address)}</div>
            <div class="small-muted" style="margin-top:2px;">${escHtml(hotel.neighborhood)} • ${(hotel.reviewCount || 0).toLocaleString('tr-TR')} misafir yorumu</div>
          </div>
          <div class="rating-box">
            <strong>${Number(hotel.rating).toFixed(1)}</strong>
            <span>${hotel.rating >= 9.0 ? 'Olağanüstü' : 'Çok İyi'}</span>
          </div>
        </div>

        ${scoresEntries.length ? `
          <div class="platform-scores-row">
            ${scoresEntries.map(([k, v]) => `<span class="platform-score-chip">${escHtml(platformLabelMap[k] || k)}: <strong>${escHtml(v)}</strong></span>`).join('')}
          </div>
        ` : ''}

        <div class="hotel-price-bar">
          <div>
            <div class="small-muted">Gecelik Başlangıç</div>
            <strong>${av.nightlyLocal.toLocaleString('tr-TR')} ${escHtml(hotel.currencyCode)} (~${av.nightlyTRY.toLocaleString('tr-TR')} ₺)</strong>
          </div>
          <div style="text-align:right;">
            <div class="small-muted">${nights} Gece Toplam</div>
            <strong style="color:var(--primary);">${av.totalLocal.toLocaleString('tr-TR')} ${escHtml(hotel.currencyCode)} (~${av.totalTRY.toLocaleString('tr-TR')} ₺)</strong>
          </div>
        </div>

        <div class="small-muted" style="display:flex; flex-direction:column; gap:4px; margin-top:6px;">
          <div><strong>Giriş / Çıkış:</strong> ${escHtml(hotel.checkInTime)} / ${escHtml(hotel.checkOutTime)}</div>
          <div><strong>Kahvaltı &amp; Mutfak:</strong> ${escHtml(hotel.breakfastInfo)}</div>
          <div><strong>Şehir Vergisi:</strong> ${escHtml(hotel.cityTaxInfo)}</div>
          ${hotel.airportTransitNote ? `<div><strong>Havalimanından Ulaşım:</strong> ${escHtml(hotel.airportTransitNote)}</div>` : ''}
        </div>

        <div class="amenities-wrap">
          ${(hotel.amenities || []).map((a) => `<span class="amenity-tag">✓ ${escHtml(a)}</span>`).join('')}
        </div>

        <div style="display:flex; gap:8px; margin-top:12px;">
          <button id="modal-select-hotel-btn" class="btn-primary" style="flex:1; padding:10px 12px; font-size:13px;" type="button">
            Bu Tesisi Seç
          </button>
          <button id="modal-save-hotel-btn" class="btn-secondary" style="flex:1; font-size:12.5px;" type="button">
            ${isSaved ? 'Çevrimdışı Kayıtlı ✓' : 'Çevrimdışı Kaydet'}
          </button>
        </div>
      </section>

      <h3 class="section-heading">Oda Fotoğrafları ve Oda Özellikleri (${(hotel.rooms || []).length})</h3>
      ${(hotel.rooms || []).map((room) => {
        const rmNightLocal = Math.round(av.nightlyLocal * (room.priceMultiplier || 1));
        const rmNightTRY = Math.round(av.nightlyTRY * (room.priceMultiplier || 1));
        const rmTotalLocal = rmNightLocal * nights;
        const rmTotalTRY = rmNightTRY * nights;
        return `
          <article class="room-detail-card">
            <img src="${escHtml(room.image || hotel.coverImage)}" alt="${escHtml(room.name)}" />
            <div class="room-detail-body">
              <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:8px;">
                <strong style="font-size:14.5px;">${escHtml(room.name)}</strong>
                ${room.breakfastIncluded ? '<span class="pill success">Kahvaltı Dahil</span>' : '<span class="pill">Sadece Oda</span>'}
              </div>
              <div class="small-muted" style="margin-top:4px;">
                ${room.sizeSqm} m² • ${escHtml(room.bedType)} • Maks. ${room.maxGuests} kişi
              </div>
              <div class="amenities-wrap">
                ${(room.amenities || []).map((a) => `<span class="amenity-tag">${escHtml(a)}</span>`).join('')}
              </div>
              <div class="hotel-price-bar" style="margin:10px 0 0;">
                <div>
                  <div class="small-muted">Gecelik</div>
                  <strong>${rmNightLocal.toLocaleString('tr-TR')} ${escHtml(hotel.currencyCode)} <span class="small-muted">(~${rmNightTRY.toLocaleString('tr-TR')} ₺)</span></strong>
                </div>
                <div style="text-align:right;">
                  <div class="small-muted">${nights} Gece</div>
                  <strong style="color:var(--primary);">${rmTotalLocal.toLocaleString('tr-TR')} ${escHtml(hotel.currencyCode)} <span class="small-muted">(~${rmTotalTRY.toLocaleString('tr-TR')} ₺)</span></strong>
                </div>
              </div>
            </div>
          </article>
        `;
      }).join('')}

      <h3 class="section-heading">8 Güvenilir Platformda Anlık Fiyat &amp; Müsaitlik</h3>
      <p class="small-muted" style="margin:0 4px 6px;">Seçtiğiniz tarih (${escHtml(hotel.dateInfo.checkIn)} – ${escHtml(hotel.dateInfo.checkOut)}) ve ${hotel.guests} misafir otomatik doldurulur:</p>
      <div class="platform-links-grid">
        ${platforms.map((p) => `
          <a href="${buildPlatformUrl(p.id, hotel.name, hotel.city, hotel.dateInfo.checkIn, hotel.dateInfo.checkOut, hotel.guests)}" target="_blank" rel="noopener" class="platform-link-btn">
            <span>${escHtml(p.name)}</span>
            <span>↗</span>
          </a>
        `).join('')}
      </div>
    `;

    modal.classList.add('open');
    document.getElementById('close-hotel-modal-btn').addEventListener('click', () => modal.classList.remove('open'));
    document.getElementById('modal-save-hotel-btn').addEventListener('click', (e) => {
      saveHotelOffline(hotel);
      e.target.textContent = 'Çevrimdışı Kayıtlı ✓';
    });
    document.getElementById('modal-select-hotel-btn').addEventListener('click', () => {
      hotelInputEl.value = `${hotel.name}, ${hotel.address}`;
      document.getElementById('arrival-form-body').style.display = 'block';
      document.getElementById('toggle-arrival-form-btn').textContent = 'Gizle';
      modal.classList.remove('open');
      showToast(`${hotel.name} konaklama adresi olarak seçildi!`);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  document.getElementById('hotel-detail-modal').addEventListener('click', (e) => {
    if (e.target.id === 'hotel-detail-modal') e.target.classList.remove('open');
  });

  async function searchAndRecommendHotels(silent = false) {
    const dateInfo = validateHotelDates();
    if (!dateInfo.valid) {
      if (!silent) showToast('Lütfen geçerli giriş ve çıkış tarihleri seçin.');
      return;
    }

    const city = getActiveHotelSearchCity();
    const country = (document.getElementById('country-input')?.value || state.detectedAirport?.country || '').trim();
    const guests = Number(document.getElementById('passenger-count').value) || 2;

    if (!silent) {
      searchHotelsBtn.disabled = true;
      searchHotelsBtn.textContent = `${city} otelleri, odalar ve platformlar yükleniyor...`;
    }

    let hotels = getCatalogHotelsForCity(city, country);
    let isLiveAISource = false;

    const cfg = loadConfig();
    if (!silent && cfg.llmKey && navigator.onLine) {
      try {
        let webSnippets = '';
        if (cfg.tavilyKey) {
          const tRes = await fetch('https://api.tavily.com/search', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              api_key: cfg.tavilyKey,
              query: `best rated hotels apartments airbnb in ${city} ${country} room details prices reviews ${dateInfo.checkIn}`,
              max_results: 4
            })
          });
          if (tRes.ok) {
            const tData = await tRes.json();
            webSnippets = (tData.results || []).map((r) => `- ${r.title}: ${r.content.slice(0, 220)}`).join('\n');
          }
        }

        const aiHotels = await requestLLMJson(
          cfg,
          `"${city}${country ? ', ' + country : ''}" için ${dateInfo.checkIn} - ${dateInfo.checkOut} (${dateInfo.nights} gece, ${guests} misafir) tarihlerinde Booking, Airbnb, Google Hotels ve Tripadvisor yorumlarına göre en yüksek puanlı 4 gerçek konaklama tesisi öner (Otel, Apart / Ev ve Hostel / Ekonomik karışık). Her tesis için oda tiplerini (m2, yatak, fiyat çarpanı) ekle.
          ${webSnippets ? '\nWeb kaynakları:\n' + webSnippets : ''}
          Tam JSON formatı: {"hotels":[{"name":"","propertyType":"Otel","neighborhood":"","address":"","stars":4,"rating":9.1,"reviewCount":2400,"budgetTier":"Orta (₺₺)","nightlyPriceLocal":150,"currencyCode":"EUR","nightlyPriceTRY":5700,"checkInTime":"14:00","checkOutTime":"11:00","breakfastInfo":"","cityTaxInfo":"","amenities":["Wi-Fi","Klima"],"reviewSummary":"","pros":["Artı 1","Artı 2"],"cons":["Eksi 1"],"airportTransitNote":"","freeCancellation":true,"rooms":[{"name":"Standart Oda","sizeSqm":22,"bedType":"1 Çift Kişilik Yatak","maxGuests":2,"priceMultiplier":1.0,"amenities":["Wi-Fi","Klima"],"breakfastIncluded":true}]}]}`
        );
        if (aiHotels && Array.isArray(aiHotels.hotels) && aiHotels.hotels.length > 0) {
          hotels = aiHotels.hotels;
          isLiveAISource = true;
        }
      } catch (e) {
        console.warn('LLM otel öneri hatası, yerel katalog kullanıldı:', e);
      }
    }

    state.currentHotels = hotels.map((raw) => {
      const h = ensureHotelMediaAndRooms(raw);
      return {
        ...h,
        city,
        country,
        guests,
        dateInfo,
        isLiveAISource,
        availability: evaluateDateAvailability(h, dateInfo, guests)
      };
    });

    renderTrustedPlatformsGuide();
    renderHotelResults();
    if (!silent) {
      searchHotelsBtn.disabled = false;
      searchHotelsBtn.textContent = 'Tarihleri Kontrol Et — Otel & Odaları Yükle';
      showToast(`${city} için ${state.currentHotels.length} tesis, oda fotoğrafları ve 8 platform hazır!`);
    }
  }

  function renderHotelResults() {
    if (!state.currentHotels.length) {
      hotelResultsList.innerHTML = '';
      return;
    }

    const onlyAvail = onlyAvailCheckbox.checked;
    const sortBy = hotelSortSelect.value;
    const typeFilter = state.hotelTypeFilter;

    let list = state.currentHotels.filter((h) => {
      if (onlyAvail && h.availability.status === 'full') return false;
      if (typeFilter !== 'all' && (h.propertyType || 'Otel') !== typeFilter) return false;
      return true;
    });

    if (sortBy === 'rating') {
      list.sort((a, b) => (b.rating * 10 + Math.log10(b.reviewCount + 1)) - (a.rating * 10 + Math.log10(a.reviewCount + 1)));
    } else if (sortBy === 'price') {
      list.sort((a, b) => a.availability.nightlyTRY - b.availability.nightlyTRY);
    } else {
      list.sort((a, b) => (b.rating / (b.availability.nightlyTRY / 1000)) - (a.rating / (a.availability.nightlyTRY / 1000)));
    }

    const sample = state.currentHotels[0];
    const checkInLabel = new Date(sample.dateInfo.checkIn + 'T00:00:00').toLocaleDateString('tr-TR', { day: 'numeric', month: 'short' });
    const checkOutLabel = new Date(sample.dateInfo.checkOut + 'T00:00:00').toLocaleDateString('tr-TR', { day: 'numeric', month: 'short' });

    if (!list.length) {
      hotelResultsList.innerHTML = `
        <div class="card muted">
          Bu filtrede müsait tesis bulunamadı. Farklı bir konaklama türü seçin veya “Sadece Müsaitler” işaretini kaldırarak alternatif tarihleri görün.
        </div>`;
      return;
    }

    const platformShortName = {
      booking: 'Booking',
      airbnb: 'Airbnb',
      google: 'Google',
      agoda: 'Agoda',
      hotelscom: 'Hotels.com',
      expedia: 'Expedia',
      tripadvisor: 'Tripadvisor',
      hostelworld: 'Hostelworld'
    };

    hotelResultsList.innerHTML = `
      <div class="small-muted" style="padding:2px 2px;">
        <strong>${escHtml(sample.city)}</strong> • ${checkInLabel} – ${checkOutLabel} (${sample.dateInfo.nights} gece, ${sample.guests} misafir) •
        ${sample.isLiveAISource ? 'Yapay Zeka + Web Kaynaklı' : 'Otel & oda fotoğrafları çevrimdışı hazır • 8 platform canlı doğrulama'}
      </div>
    ` + list.map((h, idx) => {
      const av = h.availability;
      const bUrl = buildPlatformUrl('booking', h.name, h.city, h.dateInfo.checkIn, h.dateInfo.checkOut, h.guests);
      const aUrl = buildPlatformUrl(h.propertyType === 'Apart / Ev' ? 'airbnb' : 'agoda', h.name, h.city, h.dateInfo.checkIn, h.dateInfo.checkOut, h.guests);
      const gUrl = buildPlatformUrl('google', h.name, h.city, h.dateInfo.checkIn, h.dateInfo.checkOut, h.guests);
      const ratingDesc = h.rating >= 9.0 ? 'Olağanüstü' : (h.rating >= 8.5 ? 'Çok İyi' : 'İyi');
      const isSaved = store.hotels.some((x) => x.name === h.name && x.city === h.city);
      const scores = Object.entries(h.platformScores || {}).slice(0, 4);

      return `
        <article class="card" style="padding:14px;">
          <div class="hotel-cover-wrap" data-open-hotel-detail="${idx}">
            <img src="${escHtml(h.coverImage)}" alt="${escHtml(h.name)}" loading="lazy" />
            <span class="hotel-type-tag">${escHtml(h.propertyType || 'Otel')}</span>
            <span class="hotel-photo-count">${(h.gallery || []).length} Fotoğraf • ${(h.rooms || []).length} Oda ›</span>
          </div>

          ${(h.rooms && h.rooms.length) ? `
            <div class="room-thumbs-strip">
              ${h.rooms.map((rm) => {
                const rmPrice = Math.round(av.nightlyLocal * (rm.priceMultiplier || 1));
                return `
                  <button type="button" class="room-thumb-item" data-open-hotel-detail="${idx}">
                    <img src="${escHtml(rm.image || h.coverImage)}" alt="${escHtml(rm.name)}" loading="lazy" />
                    <div class="room-thumb-meta">
                      <strong>${escHtml(rm.name)}</strong>
                      <span>${rm.sizeSqm} m² • ${rmPrice.toLocaleString('tr-TR')} ${escHtml(h.currencyCode)}</span>
                    </div>
                  </button>
                `;
              }).join('')}
            </div>
          ` : ''}

          <div class="hotel-header">
            <div style="flex:1">
              <div style="display:flex; gap:6px; flex-wrap:wrap; margin-bottom:6px;">
                <span class="avail-badge ${av.status}">${av.status === 'full' ? '✕' : '●'} ${escHtml(av.label)}</span>
                <span class="pill">${escHtml(h.budgetTier)}</span>
                ${h.freeCancellation ? '<span class="pill success">Ücretsiz İptal</span>' : ''}
              </div>
              <h3 class="card-title">${escHtml(h.name)} ${'★'.repeat(Math.min(5, h.stars || 4))}</h3>
              <div class="small-muted">${escHtml(h.neighborhood)} • ${(h.reviewCount || 0).toLocaleString('tr-TR')} misafir yorumu</div>
            </div>
            <div class="rating-box">
              <strong>${Number(h.rating).toFixed(1)}</strong>
              <span>${ratingDesc}</span>
            </div>
          </div>

          ${scores.length ? `
            <div class="platform-scores-row">
              ${scores.map(([k, v]) => `<span class="platform-score-chip">${escHtml(platformShortName[k] || k)} ${escHtml(v)}</span>`).join('')}
            </div>
          ` : ''}

          <div class="hotel-price-bar">
            <div>
              <div class="small-muted">Gecelik Tahmini Fiyat</div>
              <strong style="font-size:15px;">${av.nightlyLocal.toLocaleString('tr-TR')} ${escHtml(h.currencyCode)} <span class="small-muted">(~${av.nightlyTRY.toLocaleString('tr-TR')} ₺)</span></strong>
            </div>
            <div style="text-align:right;">
              <div class="small-muted">${h.dateInfo.nights} Gece Toplam</div>
              <strong style="font-size:15px; color:var(--primary);">${av.totalLocal.toLocaleString('tr-TR')} ${escHtml(h.currencyCode)} <span class="small-muted">(~${av.totalTRY.toLocaleString('tr-TR')} ₺)</span></strong>
            </div>
          </div>

          <div class="small-muted" style="margin-bottom:4px;">
            <strong>Giriş/Çıkış:</strong> ${escHtml(h.checkInTime)} / ${escHtml(h.checkOutTime)} • ${escHtml(h.breakfastInfo)}
          </div>

          <p class="muted" style="margin:6px 0 4px;">${escHtml(h.reviewSummary)}</p>

          <ul class="review-points">
            ${(h.pros || []).map((p) => `<li class="pro">+ ${escHtml(p)}</li>`).join('')}
            ${(h.cons || []).map((c) => `<li class="con">• Dikkat: ${escHtml(c)}</li>`).join('')}
          </ul>

          ${h.airportTransitNote ? `<div class="small-muted" style="margin-top:8px;"><strong>Havalimanından Ulaşım:</strong> ${escHtml(h.airportTransitNote)}</div>` : ''}
          ${av.status === 'full' ? `<div class="small-muted" style="color:var(--accent); font-weight:600; margin-top:6px;">Alternatif müsait tarih önerisi: ${escHtml(av.altDateRange)}</div>` : ''}

          <div class="hotel-actions">
            <button type="button" class="btn-primary accent" style="flex:1; min-width:140px; padding:10px 12px; font-size:12.5px;" data-open-hotel-detail="${idx}">
              Oda Fotoğrafları &amp; Detay
            </button>
            <button type="button" class="btn-primary" style="flex:1; min-width:130px; padding:10px 12px; font-size:12.5px;" data-pick-hotel="${idx}">
              Bu Tesisi Seç
            </button>
            <button type="button" class="btn-secondary" style="font-size:12px;" data-save-hotel="${idx}">
              ${isSaved ? 'Kayıtlı ✓' : 'Çevrimdışı Kaydet'}
            </button>
            <a href="${bUrl}" target="_blank" rel="noopener" class="btn-secondary" style="font-size:12px;">Booking ↗</a>
            <a href="${aUrl}" target="_blank" rel="noopener" class="btn-secondary" style="font-size:12px;">${h.propertyType === 'Apart / Ev' ? 'Airbnb' : 'Agoda'} ↗</a>
            <a href="${gUrl}" target="_blank" rel="noopener" class="btn-secondary" style="font-size:12px;">Google ↗</a>
          </div>
        </article>
      `;
    }).join('');

    hotelResultsList.querySelectorAll('[data-open-hotel-detail]').forEach((el) => {
      el.addEventListener('click', () => {
        const picked = list[Number(el.dataset.openHotelDetail)];
        if (picked) openHotelDetailModal(picked);
      });
    });

    hotelResultsList.querySelectorAll('[data-save-hotel]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const picked = list[Number(btn.dataset.saveHotel)];
        if (!picked) return;
        saveHotelOffline(picked);
        btn.textContent = 'Kayıtlı ✓';
      });
    });

    hotelResultsList.querySelectorAll('[data-pick-hotel]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const picked = list[Number(btn.dataset.pickHotel)];
        if (!picked) return;
        hotelInputEl.value = `${picked.name}, ${picked.address}`;
        document.getElementById('arrival-form-body').style.display = 'block';
        document.getElementById('toggle-arrival-form-btn').textContent = 'Gizle';
        showToast(`${picked.name} konaklama adresi olarak seçildi! Varış rehberi oluşturabilirsiniz.`);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    });
  }

  if (hotelTypeChips) {
    hotelTypeChips.addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-prop-type]');
      if (!btn) return;
      state.hotelTypeFilter = btn.dataset.propType;
      hotelTypeChips.querySelectorAll('button').forEach((b) => b.classList.toggle('active', b === btn));
      renderHotelResults();
    });
  }

  initHotelDates();
  renderTrustedPlatformsGuide();
  searchAndRecommendHotels(true);
  searchHotelsBtn.addEventListener('click', () => searchAndRecommendHotels(false));
  onlyAvailCheckbox.addEventListener('change', renderHotelResults);
  hotelSortSelect.addEventListener('change', renderHotelResults);

  // =========================================================================
  // MODÜL 2: ÇEVİRİ (CANLI SES + EKRAN GÖRÜNTÜSÜ OCR + CANLI KAMERA)
  // =========================================================================
  document.querySelectorAll('[data-trans-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const mode = btn.dataset.transMode;
      document.querySelectorAll('[data-trans-mode]').forEach((b) => b.classList.toggle('active', b === btn));
      document.querySelectorAll('.trans-panel').forEach((panel) => {
        panel.style.display = panel.id === `trans-panel-${mode}` ? 'flex' : 'none';
      });
      if (mode !== 'audio') stopSpeechListening();
      if (mode !== 'camera') stopCamera();
    });
  });

  // 2A. Canlı Dinleme (Web Speech API + Türkçe Çeviri + Sesli Okuma)
  let speechDebounceTimer = null;
  function stopSpeechListening() {
    if (state.speechRecognition) {
      try { state.speechRecognition.stop(); } catch {}
      state.speechRecognition = null;
    }
    state.isListening = false;
    const btn = document.getElementById('toggle-mic-btn');
    if (btn) {
      btn.textContent = 'Canlı Dinlemeyi Başlat';
      btn.classList.remove('danger');
    }
  }

  document.getElementById('toggle-mic-btn').addEventListener('click', () => {
    if (state.isListening) {
      stopSpeechListening();
      return;
    }
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRec) {
      showToast('Bu tarayıcıda canlı mikrofon tanıma desteklenmiyor; alttaki metin kutusunu kullanabilirsiniz.');
      return;
    }

    const lang = document.getElementById('speech-lang-select').value;
    const recognition = new SpeechRec();
    recognition.lang = lang;
    recognition.interimResults = true;
    recognition.continuous = true;

    recognition.onresult = (event) => {
      let transcript = '';
      let isFinal = false;
      for (let i = event.resultIndex; i < event.results.length; i++) {
        transcript += event.results[i][0].transcript;
        if (event.results[i].isFinal) isFinal = true;
      }
      document.getElementById('live-original-text').textContent = transcript;

      clearTimeout(speechDebounceTimer);
      speechDebounceTimer = setTimeout(async () => {
        const translated = await translateToTurkish(transcript, lang);
        document.getElementById('live-turkish-text').textContent = translated;
        if (isFinal && translated) {
          state.audioEntries.unshift({ original: transcript, translated, lang });
          renderAudioHistory();
          if (document.getElementById('auto-speak-tr').checked) {
            speakTurkish(translated);
          }
        }
      }, isFinal ? 50 : 450);
    };

    recognition.onerror = (ev) => {
      showToast('Mikrofon dinleme hatası: ' + ev.error);
      stopSpeechListening();
    };

    recognition.onend = () => {
      if (state.isListening) stopSpeechListening();
    };

    try {
      recognition.start();
      state.speechRecognition = recognition;
      state.isListening = true;
      const btn = document.getElementById('toggle-mic-btn');
      btn.textContent = 'Dinlemeyi Durdur';
      btn.classList.add('danger');
    } catch {
      showToast('Mikrofon başlatılamadı.');
    }
  });

  document.getElementById('speak-live-btn').addEventListener('click', () => {
    speakTurkish(document.getElementById('live-turkish-text').textContent);
  });

  document.getElementById('quick-text-btn').addEventListener('click', async () => {
    const input = document.getElementById('quick-text-input');
    const txt = input.value.trim();
    if (!txt) return;
    const lang = document.getElementById('speech-lang-select').value;
    document.getElementById('live-original-text').textContent = txt;
    document.getElementById('live-turkish-text').textContent = 'Çevriliyor...';
    const translated = await translateToTurkish(txt, lang);
    document.getElementById('live-turkish-text').textContent = translated;
    state.audioEntries.unshift({ original: txt, translated, lang });
    renderAudioHistory();
    if (document.getElementById('auto-speak-tr').checked) speakTurkish(translated);
    input.value = '';
  });

  document.getElementById('save-live-trans-btn').addEventListener('click', () => {
    const orig = document.getElementById('live-original-text').textContent;
    const trans = document.getElementById('live-turkish-text').textContent;
    if (!orig || orig.startsWith('Mikrofona dokunun')) return;
    saveTranslationRecord('Canlı Ses', orig, trans);
  });

  function renderAudioHistory() {
    const list = document.getElementById('audio-history-list');
    list.innerHTML = state.audioEntries.slice(0, 8).map((item) => `
      <div class="card">
        <div class="small-muted">${escHtml(item.original)}</div>
        <div style="font-weight:700; margin-top:4px;">${escHtml(item.translated)}</div>
      </div>
    `).join('');
  }

  function saveTranslationRecord(mode, original, translated) {
    store.translations.unshift({
      id: 'tr_' + Date.now(),
      mode,
      original,
      translated,
      createdAt: new Date().toLocaleDateString('tr-TR')
    });
    saveStore(store);
    showToast('Çeviri çevrimdışı notlara kaydedildi!');
  }

  // Lazy load Tesseract.js only when user runs OCR or Camera Scan
  let tesseractPromise = null;
  function ensureTesseract() {
    if (window.Tesseract) return Promise.resolve(window.Tesseract);
    if (!tesseractPromise) {
      tesseractPromise = new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.src = 'https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js';
        script.onload = () => resolve(window.Tesseract);
        script.onerror = () => reject(new Error('OCR motoru yüklenemedi.'));
        document.head.appendChild(script);
      });
    }
    return tesseractPromise;
  }

  async function runImageOCRAndTranslate(imageSource, naturalWidth, naturalHeight, statusEl) {
    statusEl.textContent = 'OCR motoru hazırlanıyor ve metinler okunuyor...';
    const Tesseract = await ensureTesseract();
    const { data } = await Tesseract.recognize(imageSource, 'eng+ita+fra+deu+spa');
    const lines = (data.lines || []).filter((l) => (l.text || '').trim().length >= 2 && l.confidence > 35);

    if (!lines.length) {
      statusEl.textContent = 'Görselde okunabilir metin bulunamadı. Daha net bir açı veya ışık deneyin.';
      return [];
    }

    statusEl.textContent = `${lines.length} metin satırı bulundu, Türkçeye çevriliyor...`;
    const blocks = [];
    for (const line of lines.slice(0, 14)) {
      const original = line.text.trim();
      const translated = await translateToTurkish(original, 'auto');
      blocks.push({
        original,
        translated,
        xPct: (line.bbox.x0 / naturalWidth) * 100,
        yPct: (line.bbox.y0 / naturalHeight) * 100,
        wPct: Math.max(((line.bbox.x1 - line.bbox.x0) / naturalWidth) * 100, 16),
        hPct: Math.max(((line.bbox.y1 - line.bbox.y0) / naturalHeight) * 100, 5)
      });
    }
    statusEl.textContent = `${blocks.length} satır Türkçeye çevrildi.`;
    return blocks;
  }

  function renderOverlayBoxes(layerEl, blocks) {
    layerEl.innerHTML = blocks.map((b) => `
      <div class="overlay-box" style="left:${b.xPct}%; top:${b.yPct}%; width:${b.wPct}%; min-height:${b.hPct}%;">
        ${escHtml(b.translated)}
      </div>
    `).join('');
  }

  // 2B. Ekran Görüntüsü OCR
  const screenshotInput = document.getElementById('screenshot-file-input');
  document.getElementById('pick-screenshot-btn').addEventListener('click', () => screenshotInput.click());

  screenshotInput.addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async (ev) => {
      const img = document.getElementById('ocr-preview-img');
      img.src = ev.target.result;
      await new Promise((res) => { img.onload = res; });

      document.getElementById('ocr-result-container').style.display = 'flex';
      const statusEl = document.getElementById('ocr-status');
      try {
        const blocks = await runImageOCRAndTranslate(img, img.naturalWidth, img.naturalHeight, statusEl);
        state.ocrBlocks = blocks;
        renderOverlayBoxes(document.getElementById('ocr-overlay-layer'), blocks);
        document.getElementById('ocr-text-list').innerHTML = blocks.map((b) => `
          <div class="card">
            <div class="small-muted">${escHtml(b.original)}</div>
            <div style="font-weight:700; margin-top:4px;">${escHtml(b.translated)}</div>
          </div>
        `).join('');
      } catch (err) {
        statusEl.textContent = err.message;
      }
    };
    reader.readAsDataURL(file);
  });

  document.querySelectorAll('[data-ocr-view]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const view = btn.dataset.ocrView;
      document.querySelectorAll('[data-ocr-view]').forEach((b) => b.classList.toggle('active', b === btn));
      document.getElementById('ocr-stage-wrapper').style.display = view === 'overlay' ? 'block' : 'none';
      document.getElementById('ocr-text-list').style.display = view === 'list' ? 'flex' : 'none';
    });
  });

  document.getElementById('copy-ocr-btn').addEventListener('click', () => {
    const text = state.ocrBlocks.map((b) => b.translated).join('\n');
    if (text && navigator.clipboard) {
      navigator.clipboard.writeText(text);
      showToast('Türkçe çeviri kopyalandı!');
    }
  });
  document.getElementById('speak-ocr-btn').addEventListener('click', () => {
    speakTurkish(state.ocrBlocks.map((b) => b.translated).join('. '));
  });
  document.getElementById('save-ocr-btn').addEventListener('click', () => {
    if (!state.ocrBlocks.length) return;
    saveTranslationRecord(
      'Ekran Görüntüsü',
      state.ocrBlocks.map((b) => b.original).join('\n'),
      state.ocrBlocks.map((b) => b.translated).join('\n')
    );
  });

  // 2C. Canlı Kamera Çevirisi
  function stopCamera() {
    if (state.cameraStream) {
      state.cameraStream.getTracks().forEach((t) => t.stop());
      state.cameraStream = null;
    }
    document.getElementById('start-camera-btn').style.display = 'inline-flex';
    document.getElementById('scan-camera-btn').style.display = 'none';
    document.getElementById('save-camera-btn').style.display = 'none';
  }

  document.getElementById('start-camera-btn').addEventListener('click', async () => {
    const statusEl = document.getElementById('camera-status');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'environment' } },
        audio: false
      });
      state.cameraStream = stream;
      const video = document.getElementById('camera-video');
      video.srcObject = stream;
      document.getElementById('start-camera-btn').style.display = 'none';
      document.getElementById('scan-camera-btn').style.display = 'inline-flex';
      document.getElementById('save-camera-btn').style.display = 'inline-flex';
      statusEl.textContent = 'Kamera açık. Tabela veya menüye tutup “Tara ve Çevir” butonuna basın.';
    } catch {
      statusEl.textContent = 'Kamera erişimi verilmedi veya cihaz desteklemiyor. iOS Safari ayarlarından kamera izni verebilirsiniz.';
    }
  });

  document.getElementById('scan-camera-btn').addEventListener('click', async () => {
    const video = document.getElementById('camera-video');
    const canvas = document.getElementById('camera-canvas');
    const statusEl = document.getElementById('camera-status');
    if (!video.videoWidth) return;

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext('2d').drawImage(video, 0, 0, canvas.width, canvas.height);

    try {
      const blocks = await runImageOCRAndTranslate(canvas, canvas.width, canvas.height, statusEl);
      state.cameraBlocks = blocks;
      renderOverlayBoxes(document.getElementById('camera-overlay-layer'), blocks);
    } catch (err) {
      statusEl.textContent = err.message;
    }
  });

  document.getElementById('save-camera-btn').addEventListener('click', () => {
    if (!state.cameraBlocks.length) return;
    saveTranslationRecord(
      'Canlı Kamera',
      state.cameraBlocks.map((b) => b.original).join('\n'),
      state.cameraBlocks.map((b) => b.translated).join('\n')
    );
  });

  // =========================================================================
  // MODÜL 3: ÇOKLU ÜLKE & GÜN PLANLAYICI, GEZİ ROTALARI VE KONAKLAMA ÖNERİLERİ
  // =========================================================================
  state.countryStays = [{ country: 'İtalya', days: 3 }];
  state.tripDays = [];
  state.selectedTripDayIdx = 0;

  const countryStaysListEl = document.getElementById('country-stays-list');
  const tripDurationSummaryEl = document.getElementById('trip-duration-summary');

  function renderCountryStaysEditor() {
    const totalDays = state.countryStays.reduce((sum, s) => sum + (Number(s.days) || 1), 0);
    tripDurationSummaryEl.textContent = `Toplam: ${totalDays} Gün • ${state.countryStays.length} Ülke`;

    const countryOptions = [
      'İtalya', 'Fransa', 'Japonya', 'İspanya', 'Birleşik Krallık',
      'Almanya', 'Hollanda', 'Avusturya', 'Çekya', 'Macaristan',
      'Yunanistan', 'İsviçre', 'Belçika', 'Portekiz', 'ABD', 'BAE', 'Güney Kore', 'Tayland'
    ];

    countryStaysListEl.innerHTML = state.countryStays.map((stay, idx) => `
      <div class="country-stay-row">
        <select class="select" data-stay-country="${idx}" style="padding:9px 10px; font-size:13.5px;">
          ${countryOptions.map((c) => `<option value="${c}" ${stay.country === c ? 'selected' : ''}>${c}</option>`).join('')}
          ${!countryOptions.includes(stay.country) ? `<option value="${escHtml(stay.country)}" selected>${escHtml(stay.country)}</option>` : ''}
        </select>
        <select class="select" data-stay-days="${idx}" style="padding:9px 8px; font-size:13.5px;">
          ${[1, 2, 3, 4, 5, 6, 7, 8, 10, 14].map((d) => `<option value="${d}" ${Number(stay.days) === d ? 'selected' : ''}>${d} Gün</option>`).join('')}
        </select>
        <button type="button" class="remove-row-btn" data-remove-stay="${idx}" ${state.countryStays.length <= 1 ? 'disabled style="opacity:.35"' : ''} aria-label="Ülkeyi kaldır">×</button>
      </div>
    `).join('');

    countryStaysListEl.querySelectorAll('[data-stay-country]').forEach((sel) => {
      sel.addEventListener('change', () => {
        const i = Number(sel.dataset.stayCountry);
        state.countryStays[i].country = sel.value;
        if (i === 0) {
          const pack = window.COUNTRY_ITINERARY_PACKS?.[normalizeTR(sel.value)];
          if (pack?.defaultCity) document.getElementById('route-city-input').value = pack.defaultCity;
        }
        renderCountryStaysEditor();
      });
    });

    countryStaysListEl.querySelectorAll('[data-stay-days]').forEach((sel) => {
      sel.addEventListener('change', () => {
        const i = Number(sel.dataset.stayDays);
        state.countryStays[i].days = Number(sel.value);
        if (i === 0) {
          const quickSel = document.getElementById('route-day-select');
          if ([...quickSel.options].some((o) => Number(o.value) === Number(sel.value))) {
            quickSel.value = sel.value;
          }
        }
        renderCountryStaysEditor();
      });
    });

    countryStaysListEl.querySelectorAll('[data-remove-stay]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (state.countryStays.length <= 1) return;
        state.countryStays.splice(Number(btn.dataset.removeStay), 1);
        renderCountryStaysEditor();
      });
    });
  }

  document.getElementById('add-country-stay-btn').addEventListener('click', () => {
    const used = new Set(state.countryStays.map((s) => s.country));
    const nextCountry = ['Fransa', 'İtalya', 'İspanya', 'Almanya', 'Japonya', 'Hollanda'].find((c) => !used.has(c)) || 'Fransa';
    state.countryStays.push({ country: nextCountry, days: 2 });
    renderCountryStaysEditor();
  });

  document.getElementById('route-day-select').addEventListener('change', (e) => {
    if (state.countryStays.length) {
      state.countryStays[0].days = Number(e.target.value);
      renderCountryStaysEditor();
    }
  });

  function getStayAreasForCountry(country, city) {
    const pack = window.COUNTRY_ITINERARY_PACKS?.[normalizeTR(country)];
    if (pack?.stayAreas) return pack.stayAreas;
    return [
      {
        area: `${city} Tarihi Merkez`,
        bestFor: 'İlk kez gidenler & yürüyerek gezme',
        priceNote: '130 - 210 € / gece',
        transit: 'Merkez Metro / Havalimanı Ekspres Hattı',
        why: `Gezilecek yerlere yürüme mesafesi ve ${city} gece güvenliği yüksek.`
      },
      {
        area: `${city} Merkez İstasyon Çevresi`,
        bestFor: 'Bütçe dostu & havalimanı ulaşım kolaylığı',
        priceNote: '85 - 140 € / gece',
        transit: 'Havalimanı Treni + Ana Otobüs Hatları',
        why: 'Valizle kolay ulaşım ve çevre şehirlere günübirlik tren avantajı.'
      }
    ];
  }

  function buildDayRouteForCountry(country, cityOverride, dayInCountry, globalDayNum, totalDaysInCountry) {
    const normCountry = normalizeTR(country);
    const pack = window.COUNTRY_ITINERARY_PACKS?.[normCountry];
    const targetCity = cityOverride || pack?.defaultCity || country;

    const baseTemplate = normCountry.includes('fransa') || normalizeTR(targetCity).includes('paris')
      ? structuredClone(window.TRAVEL_DB.routes.paris)
      : structuredClone(window.TRAVEL_DB.routes.roma);

    let dayPlan = null;
    if (dayInCountry === 1) {
      dayPlan = {
        ...baseTemplate,
        city: targetCity,
        country,
        dayNumber: globalDayNum,
        dayInCountry,
        totalDaysInCountry,
        title: `${targetCity} • ${dayInCountry}. Gün: Klasik İkonik Duraklar`
      };
    } else if (pack?.extraDays && pack.extraDays[dayInCountry - 2]) {
      const extra = structuredClone(pack.extraDays[dayInCountry - 2]);
      dayPlan = {
        city: targetCity,
        country,
        dayNumber: globalDayNum,
        dayInCountry,
        totalDaysInCountry,
        title: `${targetCity} • ${dayInCountry}. Gün: ${extra.title}`,
        overview: extra.overview,
        estimatedWalkingKm: extra.estimatedWalkingKm,
        stops: extra.stops,
        restaurants: baseTemplate.restaurants
      };
    } else {
      const themeNames = [
        'Yerel Mahalleler, Pazarlar & Gizli Sokaklar',
        'Müzeler, Parklar & Gün Batımı Manzaraları',
        'Çevre Kasaba / Günübirlik Kaçamak & Gastronomi',
        'Alışveriş, Kahve Durakları & Serbest Keşif'
      ];
      const theme = themeNames[(dayInCountry - 2) % themeNames.length];
      dayPlan = {
        ...baseTemplate,
        city: targetCity,
        country,
        dayNumber: globalDayNum,
        dayInCountry,
        totalDaysInCountry,
        title: `${targetCity} • ${dayInCountry}. Gün: ${theme}`,
        overview: `${country} (${targetCity}) seyahatinizin ${dayInCountry}. günü için daha sakin tempoda yerel yaşam, lezzet durakları ve keşif planı.`
      };
    }

    dayPlan.stayAreas = getStayAreasForCountry(country, targetCity);
    dayPlan.recommendedHotels = getCatalogHotelsForCity(targetCity, country).slice(0, 2);
    return dayPlan;
  }

  async function generateRoutePlan() {
    const focusCity = document.getElementById('route-city-input').value.trim();
    const btn = document.getElementById('generate-route-btn');

    if (!state.countryStays.length) {
      showToast('Lütfen en az bir ülke ve gün sayısı seçin.');
      return;
    }

    btn.disabled = true;
    btn.textContent = 'Çok Günlü Gezi & Konaklama Planı Hazırlanıyor...';

    const generatedDays = [];
    let globalDay = 1;

    for (let sIdx = 0; sIdx < state.countryStays.length; sIdx++) {
      const stay = state.countryStays[sIdx];
      const daysCount = Math.min(Math.max(Number(stay.days) || 1, 1), 14);
      const cityForStay = sIdx === 0 && focusCity ? focusCity : (window.COUNTRY_ITINERARY_PACKS?.[normalizeTR(stay.country)]?.defaultCity || stay.country);

      for (let d = 1; d <= daysCount; d++) {
        let dayRoute = buildDayRouteForCountry(stay.country, cityForStay, d, globalDay, daysCount);

        // İlk 3 gün için API anahtarı varsa LLM ile zenginleştir
        const cfg = loadConfig();
        if (cfg.llmKey && navigator.onLine && globalDay <= 3) {
          try {
            const aiRoute = await requestLLMJson(
              cfg,
              `"${cityForStay}, ${stay.country}" için toplam ${daysCount} günlük seyahatin ${d}. gününe özel (diğer günlerden farklı) 4-5 duraklı Türkçe gezi rotası, duraklar arası otobüs/metro hat numaraları ve 3 yerel yemek mekanı oluştur.
              Tam olarak şu JSON yapısını döndür: {"city":"${cityForStay}","country":"${stay.country}","title":"","dayNumber":${globalDay},"overview":"","estimatedWalkingKm":5.5,"stops":[{"orderIndex":1,"name":"","localName":"","category":"","shortDescription":"","visitDurationMinutes":60,"recommendedTimeSlot":"09:00 - 10:00","latitude":41.89,"longitude":12.49,"address":"","transitTipFromPrevious":"Metro/Otobüs numarası + yürüyüş","ticketGuide":null}],"restaurants":[{"name":"","nearStopName":"","cuisineType":"","budgetTier":"Orta (₺₺)","tasteTags":["Yerel Klasik"],"openingHours":"12:00 - 22:00","priceRangeText":"15-25 EUR","signatureDishes":["Yemek 1"],"address":"","latitude":41.89,"longitude":12.49,"reservationTip":""}]}`
            );
            if (aiRoute && Array.isArray(aiRoute.stops) && aiRoute.stops.length > 0) {
              dayRoute = {
                ...dayRoute,
                ...aiRoute,
                dayNumber: globalDay,
                dayInCountry: d,
                totalDaysInCountry: daysCount,
                stayAreas: dayRoute.stayAreas,
                recommendedHotels: dayRoute.recommendedHotels
              };
            }
          } catch (e) {
            console.warn('LLM çok günlük rota hatası:', e);
          }
        }

        generatedDays.push(dayRoute);
        globalDay += 1;
      }
    }

    state.tripDays = generatedDays;
    state.selectedTripDayIdx = 0;

    const tripPackage = {
      id: 'rt_' + Date.now(),
      createdAt: new Date().toLocaleDateString('tr-TR'),
      ...generatedDays[0],
      tripDays: generatedDays,
      countryStays: structuredClone(state.countryStays)
    };

    state.currentRoute = tripPackage;
    store.routes.unshift(tripPackage);
    store.routes = store.routes.slice(0, 12);
    saveStore(store);

    renderTripDayTabs();
    renderRoutePlan(generatedDays[0]);
    showToast(`${generatedDays.length} günlük gezi & konaklama planı çevrimdışı kaydedildi!`);

    btn.disabled = false;
    btn.textContent = 'Seçilen Günlere Göre Gezi & Konaklama Planı Hazırla';
  }

  function renderTripDayTabs() {
    const tabsEl = document.getElementById('trip-day-tabs');
    if (!state.tripDays || state.tripDays.length <= 1) {
      tabsEl.innerHTML = '';
      return;
    }

    tabsEl.innerHTML = state.tripDays.map((day, idx) => `
      <button type="button" class="day-tab-btn ${idx === state.selectedTripDayIdx ? 'active' : ''}" data-trip-day="${idx}">
        <span>${day.dayNumber}. Gün</span>
        <small>${escHtml(day.country || day.city)}</small>
      </button>
    `).join('');

    tabsEl.querySelectorAll('[data-trip-day]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.selectedTripDayIdx = Number(btn.dataset.tripDay);
        renderTripDayTabs();
        renderRoutePlan(state.tripDays[state.selectedTripDayIdx]);
      });
    });
  }

  function renderStayRecommendations(route) {
    const el = document.getElementById('route-stay-recommendations');
    const areas = route.stayAreas || getStayAreasForCountry(route.country || '', route.city || '');
    const hotels = route.recommendedHotels || getCatalogHotelsForCity(route.city || '', route.country || '').slice(0, 2);
    const nights = route.totalDaysInCountry || 3;

    el.innerHTML = `
      <section class="card">
        <div class="card-title-row">
          <h3 class="card-title">Nerede Kalınır? (${escHtml(route.city)} • ${nights} Gün)</h3>
          <span class="pill accent">Konaklama Önerisi</span>
        </div>

        ${areas.map((a) => `
          <div style="padding:10px 12px; background:var(--bg-tertiary); border-radius:12px; margin-bottom:8px;">
            <div style="display:flex; justify-content:space-between; gap:8px; align-items:center;">
              <strong style="font-size:13.5px;">${escHtml(a.area)}</strong>
              <span class="pill success">${escHtml(a.priceNote)}</span>
            </div>
            <div class="small-muted" style="margin-top:3px;"><strong>Kimler için:</strong> ${escHtml(a.bestFor)}</div>
            <div class="small-muted" style="color:var(--primary); margin-top:2px;"><strong>Ulaşım:</strong> ${escHtml(a.transit)}</div>
            <div class="small-muted" style="margin-top:2px;">${escHtml(a.why)}</div>
          </div>
        `).join('')}

        ${hotels.length ? `
          <div class="small-muted" style="font-weight:700; margin:10px 0 6px;">Öne Çıkan Puanlı Oteller:</div>
          ${hotels.map((h) => `
            <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; padding:9px 11px; border:1px solid var(--border-subtle); border-radius:11px; margin-bottom:6px;">
              <div>
                <strong style="font-size:13.5px;">${escHtml(h.name)}</strong>
                <div class="small-muted">${escHtml(h.neighborhood)} • Puan: ${Number(h.rating).toFixed(1)} (${(h.reviewCount || 0).toLocaleString('tr-TR')} yorum)</div>
                <div class="small-muted" style="color:var(--success); font-weight:600;">${h.nightlyPriceLocal} ${escHtml(h.currencyCode)}/gece • ${nights} gece ~${(h.nightlyPriceTRY * nights).toLocaleString('tr-TR')} ₺</div>
              </div>
              <button type="button" class="btn-secondary" style="font-size:12px;" data-use-stay-hotel="${escHtml(h.name + ', ' + h.address)}">Seç</button>
            </div>
          `).join('')}
        ` : ''}
      </section>
    `;

    el.querySelectorAll('[data-use-stay-hotel]').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.getElementById('hotel-input').value = btn.dataset.useStayHotel;
        showToast('Otel Varış Planlayıcı adresine aktarıldı!');
      });
    });
  }

  function renderRoutePlan(route) {
    document.getElementById('route-map-wrapper').style.display = 'flex';
    state.activeDisplayRoute = route;

    document.getElementById('route-header-card').innerHTML = `
      <section class="card">
        <div style="display:flex; gap:6px; flex-wrap:wrap; margin-bottom:8px;">
          <span class="pill">${route.dayNumber}. Gün</span>
          ${route.country ? `<span class="pill">${escHtml(route.country)}</span>` : ''}
          <span class="pill accent">${route.estimatedWalkingKm} km yürüyüş</span>
          <span class="pill success">Çevrimdışı Kayıtlı</span>
        </div>
        <h2 class="card-title">${escHtml(route.title)}</h2>
        <p class="muted" style="margin:6px 0 0;">${escHtml(route.overview)}</p>
      </section>
    `;

    renderStayRecommendations(route);

    // Haritayı çiz (Leaflet)
    if (window.L) {
      if (!state.map) {
        state.map = L.map('route-map', { zoomControl: true });
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
          attribution: '&copy; OpenStreetMap'
        }).addTo(state.map);
      }
      state.mapLayers.forEach((l) => state.map.removeLayer(l));
      state.mapLayers = [];

      const coords = [];
      (route.stops || []).forEach((stop) => {
        const latlng = [stop.latitude, stop.longitude];
        coords.push(latlng);
        const icon = L.divIcon({
          className: 'custom-stop-pin',
          html: `<div style="width:28px;height:28px;border-radius:50%;background:#0F5FA6;color:#fff;font-weight:700;font-size:13px;display:flex;align-items:center;justify-content:center;border:2px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,.35);">${stop.orderIndex}</div>`,
          iconSize: [28, 28],
          iconAnchor: [14, 14]
        });
        const marker = L.marker(latlng, { icon })
          .bindPopup(`<strong>${stop.orderIndex}. ${escHtml(stop.name)}</strong><br/>${escHtml(stop.recommendedTimeSlot)}`)
          .addTo(state.map);
        state.mapLayers.push(marker);
      });

      (route.restaurants || []).forEach((rest) => {
        const icon = L.divIcon({
          className: 'custom-rest-pin',
          html: `<div style="width:22px;height:22px;border-radius:50%;background:#E86A2C;color:#fff;font-weight:700;font-size:11px;display:flex;align-items:center;justify-content:center;border:2px solid #fff;">🍽</div>`,
          iconSize: [22, 22],
          iconAnchor: [11, 11]
        });
        const marker = L.marker([rest.latitude, rest.longitude], { icon })
          .bindPopup(`<strong>${escHtml(rest.name)}</strong><br/>${escHtml(rest.priceRangeText)}`)
          .addTo(state.map);
        state.mapLayers.push(marker);
      });

      if (coords.length >= 2) {
        const poly = L.polyline(coords, { color: '#0F5FA6', weight: 4, opacity: 0.85 }).addTo(state.map);
        state.mapLayers.push(poly);
        state.map.fitBounds(poly.getBounds(), { padding: [30, 30] });
      } else if (coords.length === 1) {
        state.map.setView(coords[0], 14);
      }
      setTimeout(() => state.map.invalidateSize(), 150);
    }

    // Duraklar
    const stopsEl = document.getElementById('route-stops-list');
    stopsEl.innerHTML = `<h3 class="section-heading">Sıralı Gezi Durakları (${route.stops.length})</h3>` + route.stops.map((stop, idx) => `
      <article class="card">
        <div style="display:flex; gap:10px; align-items:flex-start;">
          <div class="step-num">${stop.orderIndex}</div>
          <div style="flex:1">
            <div style="display:flex; justify-content:space-between; gap:8px;">
              <strong style="font-size:15px;">${escHtml(stop.name)}</strong>
              <span class="small-muted" style="color:var(--primary); font-weight:600;">${escHtml(stop.recommendedTimeSlot)}</span>
            </div>
            <div class="small-muted">${escHtml(stop.localName)} • ${escHtml(stop.category)} • ~${stop.visitDurationMinutes} dk</div>
          </div>
        </div>
        <p class="muted" style="margin:8px 0;">${escHtml(stop.shortDescription)}</p>
        <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">
          <span class="small-muted" style="color:var(--primary); font-weight:600;">Ulaşım: ${escHtml(stop.transitTipFromPrevious)}</span>
          <a href="${appleMapsLink(stop.latitude, stop.longitude, stop.name)}" target="_blank" rel="noopener" class="btn-secondary">Apple Haritalar Tarifi ↗</a>
        </div>
        ${stop.ticketGuide ? `
          <button type="button" class="ticket-teaser" data-stop-ticket="${idx}">
            <div style="display:flex; justify-content:space-between; width:100%;">
              <span style="font-size:12px; font-weight:700; color:var(--accent);">Bilet Satın Alma Rehberi</span>
              <span style="font-size:12px; color:var(--accent);">Detay ›</span>
            </div>
            <strong style="font-size:14px;">${escHtml(stop.ticketGuide.title)}</strong>
            <span class="small-muted">${escHtml(stop.ticketGuide.priceSummary)}</span>
          </button>
        ` : ''}
      </article>
    `).join('');

    stopsEl.querySelectorAll('[data-stop-ticket]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const stop = route.stops[Number(btn.dataset.stopTicket)];
        if (stop?.ticketGuide) openTicketModal(stop.ticketGuide);
      });
    });

    renderFilteredRestaurants();
  }

  function renderFilteredRestaurants() {
    const route = state.activeDisplayRoute || state.currentRoute;
    const container = document.getElementById('route-restaurants-list');
    if (!route) return;

    const list = (route.restaurants || []).filter((r) => {
      const okBudget = state.budgetFilter === 'all' || r.budgetTier === state.budgetFilter;
      const okTaste = state.tasteFilter === 'all' || (r.tasteTags || []).includes(state.tasteFilter);
      return okBudget && okTaste;
    });

    if (!list.length) {
      container.innerHTML = '<div class="card muted">Bu filtre kombinasyonuna uygun mekan bulunamadı. Filtreyi genişletebilirsiniz.</div>';
      return;
    }

    container.innerHTML = list.map((r) => `
      <article class="card">
        <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:8px;">
          <div>
            <div style="display:flex; gap:6px; flex-wrap:wrap; margin-bottom:6px;">
              <span class="pill success">${escHtml(r.budgetTier)}</span>
              <span class="pill">Yakın: ${escHtml(r.nearStopName)}</span>
            </div>
            <h4 class="card-title">${escHtml(r.name)}</h4>
            <div class="small-muted">${escHtml(r.cuisineType)}</div>
          </div>
          <a href="${appleMapsLink(r.latitude, r.longitude, r.name)}" target="_blank" rel="noopener" class="btn-secondary">Yol Tarifi</a>
        </div>
        <div style="display:flex; justify-content:space-between; margin:10px 0 6px; font-size:12.5px;">
          <span class="muted">Saatler: ${escHtml(r.openingHours)}</span>
          <strong style="color:var(--success)">${escHtml(r.priceRangeText)}</strong>
        </div>
        <div class="small-muted" style="font-weight:700;">Öne Çıkan Yemekler:</div>
        <div class="dish-list">
          ${(r.signatureDishes || []).map((d) => `<span class="pill accent">${escHtml(d)}</span>`).join('')}
        </div>
        ${r.reservationTip ? `<div class="small-muted" style="margin-top:8px;">İpucu: ${escHtml(r.reservationTip)}</div>` : ''}
      </article>
    `).join('');
  }

  document.getElementById('quick-city-chips').addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-city]');
    if (!btn) return;
    document.querySelectorAll('#quick-city-chips .chip').forEach((c) => c.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById('route-city-input').value = btn.dataset.city;
    if (btn.dataset.country && state.countryStays.length) {
      state.countryStays[0].country = btn.dataset.country;
      renderCountryStaysEditor();
    }
  });

  document.getElementById('budget-filter-chips').addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-budget]');
    if (!btn) return;
    state.budgetFilter = btn.dataset.budget;
    document.querySelectorAll('#budget-filter-chips .chip').forEach((c) => c.classList.toggle('accent-active', c === btn));
    renderFilteredRestaurants();
  });

  document.getElementById('taste-filter-chips').addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-taste]');
    if (!btn) return;
    state.tasteFilter = btn.dataset.taste;
    document.querySelectorAll('#taste-filter-chips .chip').forEach((c) => c.classList.toggle('active', c === btn));
    renderFilteredRestaurants();
  });

  document.getElementById('use-location-btn').addEventListener('click', () => {
    if (!navigator.geolocation) {
      showToast('Konum servisi desteklenmiyor.');
      return;
    }
    showToast('Konumunuz alınıyor...');
    navigator.geolocation.getCurrentPosition(async (pos) => {
      try {
        const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${pos.coords.latitude}&lon=${pos.coords.longitude}&accept-language=tr`);
        const data = await res.json();
        const city = data.address?.city || data.address?.town || data.address?.state || 'Roma';
        document.getElementById('route-city-input').value = city;
        if (data.address?.country) {
          document.getElementById('assistant-country-input').value = data.address.country;
          if (state.countryStays.length) {
            state.countryStays[0].country = data.address.country;
            renderCountryStaysEditor();
          }
        }
        showToast(`Konum algılandı: ${city}`);
      } catch {
        showToast('Şehir adı çözümlenemedi.');
      }
    }, () => showToast('Konum izni reddedildi.'));
  });

  renderCountryStaysEditor();
  document.getElementById('generate-route-btn').addEventListener('click', generateRoutePlan);

  // =========================================================================
  // MODÜL 4: ÜLKE ARAŞTIRMA VE SORU-CEVAP ASİSTANI
  // =========================================================================
  const TOPIC_PROMPTS = {
    priz: (c) => `${c} için hangi priz tipi ve adaptör gerekiyor?`,
    bahsis: (c) => `${c} restoran ve taksilerde bahşiş kültürü nasıldır?`,
    kurallar: (c) => `${c} seyahatinde bilinmesi gereken önemli yerel kurallar neler?`,
    guvenlik: (c) => `${c} güvenlik uyarıları ve acil numaralar neler?`,
    vize: (c) => `Türk vatandaşları için ${c} güncel vize ve giriş kuralları nelerdir?`,
    sim: (c) => `${c} için en pratik yerel SIM veya eSIM seçenekleri nelerdir?`,
    odeme: (c) => `${c} içinde kredi kartı yaygın mı, nakit gerekir mi?`,
    etkinlik: (c) => `${c} için güncel etkinlikler ve önemli seyahat duyuruları neler?`
  };

  function renderChat() {
    const stream = document.getElementById('chat-stream');
    if (!store.messages.length) {
      stream.innerHTML = `
        <div class="card empty-state">
          <strong>Ülke Araştırma Asistanı Hazır</strong>
          Yukarıdaki hızlı konulardan birine dokunun veya bulunduğunuz / gideceğiniz ülke hakkında dilediğiniz soruyu Türkçe yazın.
        </div>
      `;
      return;
    }

    stream.innerHTML = store.messages.map((m, idx) => `
      <div class="chat-bubble ${m.isUser ? 'user' : 'assistant'}">
        ${!m.isUser ? `
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">
            <span class="pill">${escHtml(m.country)}</span>
            <button type="button" class="btn-link" data-bookmark-msg="${idx}">${m.bookmarked ? 'Kaydedildi ★' : 'Kaydet ☆'}</button>
          </div>
        ` : ''}
        <div>${escHtml(m.content)}</div>
        ${(m.citations || []).map((c) => `<a href="${escHtml(c.url)}" target="_blank" rel="noopener" class="citation-link">${escHtml(c.title)} ↗</a>`).join('')}
      </div>
    `).join('');

    stream.querySelectorAll('[data-bookmark-msg]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const msg = store.messages[Number(btn.dataset.bookmarkMsg)];
        msg.bookmarked = !msg.bookmarked;
        saveStore(store);
        renderChat();
        showToast(msg.bookmarked ? 'Yanıt çevrimdışı notlara eklendi!' : 'Yer imi kaldırıldı.');
      });
    });
  }

  async function askAssistant(question, topicKey = null) {
    const country = document.getElementById('assistant-country-input').value.trim() || 'İtalya';
    const q = question.trim();
    if (!q) return;

    store.messages.push({ id: 'm_' + Date.now(), isUser: true, country, content: q });
    saveStore(store);
    renderChat();

    const cfg = loadConfig();
    let answer = '';
    let citations = [];

    if (cfg.llmKey && navigator.onLine) {
      try {
        let webContext = '';
        if (cfg.tavilyKey) {
          const tRes = await fetch('https://api.tavily.com/search', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              api_key: cfg.tavilyKey,
              query: `${country} ${q} travel guide`,
              max_results: 4
            })
          });
          if (tRes.ok) {
            const tData = await tRes.json();
            citations = (tData.results || []).map((r) => ({ title: r.title, url: r.url }));
            webContext = (tData.results || []).map((r) => `- ${r.title}: ${r.content.slice(0, 220)}`).join('\n');
          }
        }

        const lRes = await fetch(`${cfg.llmBaseUrl.replace(/\/$/, '')}/chat/completions`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${cfg.llmKey}`
          },
          body: JSON.stringify({
            model: cfg.llmModel,
            temperature: 0.25,
            messages: [
              { role: 'system', content: `Sen yurt dışı seyahat araştırma asistanısın. ${country} hakkında sorulan soruyu kısa, doğrulanmış, pratik ve tamamen Türkçe yanıtla.` },
              { role: 'user', content: webContext ? `Soru: ${q}\n\nGüncel Web Kaynakları:\n${webContext}` : q }
            ]
          })
        });
        if (lRes.ok) {
          const lData = await lRes.json();
          answer = lData.choices?.[0]?.message?.content?.trim() || '';
        }
      } catch (e) {
        console.warn('Asistan API hatası:', e);
      }
    }

    if (!answer) {
      const normalizedCountry = country.toLowerCase()
        .replace(/ı/g, 'i').replace(/İ/g, 'i').replace(/ş/g, 's')
        .replace(/ğ/g, 'g').replace(/ü/g, 'u').replace(/ö/g, 'o').replace(/ç/g, 'c');
      const kb = window.TRAVEL_DB.countryKnowledge[normalizedCountry];

      const detectedTopic = topicKey || (
        q.toLowerCase().includes('priz') ? 'priz' :
        q.toLowerCase().includes('bahşiş') || q.toLowerCase().includes('bahsis') ? 'bahsis' :
        q.toLowerCase().includes('vize') ? 'vize' :
        q.toLowerCase().includes('sim') ? 'sim' :
        q.toLowerCase().includes('güven') || q.toLowerCase().includes('acil') ? 'guvenlik' :
        q.toLowerCase().includes('kart') || q.toLowerCase().includes('nakit') || q.toLowerCase().includes('ödeme') ? 'odeme' : 'kurallar'
      );

      if (kb && kb[detectedTopic]) {
        answer = `${country} — ${kb[detectedTopic]}`;
      } else {
        answer = `${country} hakkında pratik özet:\n• Prizler: Avrupa'da çoğunlukla Tip C/F (Türkiye ile uyumlu), İngiltere Tip G, ABD/Japonya Tip A/B'dir.\n• Acil Numara: Tüm AB'de 112.\n• Güncel etkinlik ve canlı web doğrulaması için Ayarlar (⚙) menüsünden LLM ve Tavily API anahtarı ekleyebilirsiniz.`;
      }
      citations = [{ title: 'T.C. Dışişleri Bakanlığı — Ülke Seyahat Uyarıları', url: 'https://www.mfa.gov.tr' }];
    }

    store.messages.push({
      id: 'a_' + Date.now(),
      isUser: false,
      country,
      content: answer,
      citations,
      bookmarked: false
    });
    saveStore(store);
    renderChat();
  }

  document.getElementById('assistant-quick-topics').addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-topic]');
    if (!btn) return;
    const country = document.getElementById('assistant-country-input').value.trim() || 'İtalya';
    const prompt = TOPIC_PROMPTS[btn.dataset.topic](country);
    askAssistant(prompt, btn.dataset.topic);
  });

  document.getElementById('chat-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const input = document.getElementById('chat-input');
    const q = input.value;
    input.value = '';
    askAssistant(q);
  });

  // =========================================================================
  // MODÜL 5: KAYDEDİLENLER (ÇEVRİMDIŞI KASA) & AYARLAR
  // =========================================================================
  function renderSavedItems() {
    const container = document.getElementById('saved-items-container');
    const cat = state.savedCategory;

    if (cat === 'arrivals') {
      if (!store.arrivals.length) {
        container.innerHTML = '<div class="card empty-state"><strong>Kayıtlı Varış Rehberi Yok</strong>Varış ve Ulaşım sekmesinden oluşturduğunuz rehberler burada çevrimdışı saklanır.</div>';
        return;
      }
      container.innerHTML = store.arrivals.map((a, idx) => `
        <div class="card">
          <div style="display:flex; justify-content:space-between; align-items:center;">
            <span class="pill">${escHtml(a.airportCode)} → ${escHtml(a.city)}</span>
            <button class="btn-link" type="button" data-open-arrival="${idx}">Aç ›</button>
          </div>
          <strong style="display:block; margin-top:6px;">${escHtml(a.destinationAddress)}</strong>
          <div class="small-muted" style="margin-top:4px;">${a.steps?.length || 0} adım • ${a.transportOptions?.length || 0} ulaşım seçeneği</div>
        </div>
      `).join('');
      container.querySelectorAll('[data-open-arrival]').forEach((b) => {
        b.addEventListener('click', () => {
          state.currentArrival = store.arrivals[Number(b.dataset.openArrival)];
          renderArrivalPlan(state.currentArrival);
          switchTab('arrival');
        });
      });
    } else if (cat === 'hotels') {
      if (!store.hotels.length) {
        container.innerHTML = '<div class="card empty-state"><strong>Kayıtlı Otel veya Konaklama Yok</strong>Otel önerilerinden “Çevrimdışı Kaydet” dediğiniz tesisler, oda fotoğrafları ve özellikleriyle burada internetsiz açılır.</div>';
        return;
      }
      container.innerHTML = store.hotels.map((h, idx) => `
        <div class="card" style="padding:12px;">
          <div style="display:flex; gap:10px; align-items:center;">
            <img src="${escHtml(h.coverImage || './images/hotels/hotel_boutique.jpg')}" alt="${escHtml(h.name)}" style="width:78px; height:62px; object-fit:cover; border-radius:10px; flex-shrink:0;" />
            <div style="flex:1; min-width:0;">
              <div style="display:flex; gap:5px; flex-wrap:wrap;">
                <span class="pill accent">${escHtml(h.propertyType || 'Otel')}</span>
                <span class="pill">${escHtml(h.city || '')}</span>
                <span class="pill success">${Number(h.rating || 9).toFixed(1)}</span>
              </div>
              <strong style="display:block; margin-top:4px; font-size:14px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${escHtml(h.name)}</strong>
              <div class="small-muted">${(h.rooms || []).length} oda seçeneği • ${escHtml(h.neighborhood || '')}</div>
            </div>
          </div>
          <div style="display:flex; justify-content:space-between; align-items:center; margin-top:10px; padding-top:8px; border-top:1px solid var(--border-subtle);">
            <button class="btn-link" type="button" style="color:var(--danger); font-size:12px;" data-remove-saved-hotel="${idx}">Kaldır</button>
            <button class="btn-link" type="button" data-open-saved-hotel="${idx}">Oda Fotoğrafları &amp; Detay ›</button>
          </div>
        </div>
      `).join('');
      container.querySelectorAll('[data-open-saved-hotel]').forEach((b) => {
        b.addEventListener('click', () => openHotelDetailModal(store.hotels[Number(b.dataset.openSavedHotel)]));
      });
      container.querySelectorAll('[data-remove-saved-hotel]').forEach((b) => {
        b.addEventListener('click', () => {
          store.hotels.splice(Number(b.dataset.removeSavedHotel), 1);
          saveStore(store);
          renderSavedItems();
          showToast('Tesis kaydedilenlerden kaldırıldı.');
        });
      });
    } else if (cat === 'tickets') {
      if (!store.tickets.length) {
        container.innerHTML = '<div class="card empty-state"><strong>Kayıtlı Bilet Rehberi Yok</strong>Bilet kartlarına tıklayıp “Çevrimdışı Kaydet” dediğiniz rehberler burada görünür.</div>';
        return;
      }
      container.innerHTML = store.tickets.map((t, idx) => `
        <div class="card">
          <div style="display:flex; justify-content:space-between;">
            <span class="pill accent">${escHtml(t.city || '')}</span>
            <button class="btn-link" type="button" data-open-ticket="${idx}">Görüntüle ›</button>
          </div>
          <strong style="display:block; margin-top:6px;">${escHtml(t.title)}</strong>
          <div class="small-muted" style="margin-top:4px;">${escHtml(t.priceSummary)}</div>
        </div>
      `).join('');
      container.querySelectorAll('[data-open-ticket]').forEach((b) => {
        b.addEventListener('click', () => openTicketModal(store.tickets[Number(b.dataset.openTicket)]));
      });
    } else if (cat === 'routes') {
      if (!store.routes.length) {
        container.innerHTML = '<div class="card empty-state"><strong>Kayıtlı Gezi Rotası Yok</strong>Rota ve Keşfet sekmesinden oluşturduğunuz günlük rotalar burada çevrimdışı saklanır.</div>';
        return;
      }
      container.innerHTML = store.routes.map((r, idx) => `
        <div class="card">
          <div style="display:flex; justify-content:space-between;">
            <span class="pill">${r.tripDays ? r.tripDays.length + ' Günlük Plan' : r.dayNumber + '. Gün'} • ${escHtml(r.city)}</span>
            <button class="btn-link" type="button" data-open-route="${idx}">Haritada Aç ›</button>
          </div>
          <strong style="display:block; margin-top:6px;">${escHtml(r.title)}</strong>
          <div class="small-muted" style="margin-top:4px;">${r.stops?.length || 0} durak • ${r.restaurants?.length || 0} yerel mekan</div>
        </div>
      `).join('');
      container.querySelectorAll('[data-open-route]').forEach((b) => {
        b.addEventListener('click', () => {
          const saved = store.routes[Number(b.dataset.openRoute)];
          state.currentRoute = saved;
          state.tripDays = saved.tripDays || [saved];
          state.selectedTripDayIdx = 0;
          renderTripDayTabs();
          renderRoutePlan(state.tripDays[0]);
          switchTab('routes');
        });
      });
    } else {
      const bookmarkedMsgs = store.messages.filter((m) => m.bookmarked);
      if (!store.translations.length && !bookmarkedMsgs.length) {
        container.innerHTML = '<div class="card empty-state"><strong>Kayıtlı Çeviri veya Asistan Notu Yok</strong>Çevirilerinizi ve önemli ülke yanıtlarını kaydederek internet yokken okuyabilirsiniz.</div>';
        return;
      }
      container.innerHTML = [
        ...store.translations.map((t) => `
          <div class="card">
            <span class="pill">${escHtml(t.mode)}</span>
            <div class="small-muted" style="margin-top:6px;">${escHtml(t.original)}</div>
            <strong style="display:block; margin-top:4px;">${escHtml(t.translated)}</strong>
          </div>
        `),
        ...bookmarkedMsgs.map((m) => `
          <div class="card">
            <span class="pill success">${escHtml(m.country)} Notu</span>
            <div style="margin-top:6px; font-size:13.5px; white-space:pre-wrap;">${escHtml(m.content)}</div>
          </div>
        `)
      ].join('');
    }
  }

  document.getElementById('saved-category-tabs').addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-saved-cat]');
    if (!btn) return;
    state.savedCategory = btn.dataset.savedCat;
    document.querySelectorAll('#saved-category-tabs button').forEach((b) => b.classList.toggle('active', b === btn));
    renderSavedItems();
  });

  // Ayarlar Modalı
  const settingsModal = document.getElementById('settings-modal');
  document.getElementById('open-settings-btn').addEventListener('click', () => {
    const cfg = loadConfig();
    document.getElementById('cfg-llm-url').value = cfg.llmBaseUrl;
    document.getElementById('cfg-llm-model').value = cfg.llmModel;
    document.getElementById('cfg-llm-key').value = cfg.llmKey;
    document.getElementById('cfg-tavily-key').value = cfg.tavilyKey;
    settingsModal.classList.add('open');
  });
  document.getElementById('close-settings-btn').addEventListener('click', () => settingsModal.classList.remove('open'));
  settingsModal.addEventListener('click', (e) => {
    if (e.target.id === 'settings-modal') settingsModal.classList.remove('open');
  });

  document.getElementById('save-settings-btn').addEventListener('click', () => {
    const cfg = {
      llmBaseUrl: document.getElementById('cfg-llm-url').value.trim() || 'https://api.openai.com/v1',
      llmModel: document.getElementById('cfg-llm-model').value.trim() || 'gpt-4o-mini',
      llmKey: document.getElementById('cfg-llm-key').value.trim(),
      tavilyKey: document.getElementById('cfg-tavily-key').value.trim()
    };
    localStorage.setItem(CONFIG_KEY, JSON.stringify(cfg));
    settingsModal.classList.remove('open');
    showToast('API ayarları cihazınıza kaydedildi!');
  });

  async function requestLLMJson(cfg, prompt) {
    const res = await fetch(`${cfg.llmBaseUrl.replace(/\/$/, '')}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${cfg.llmKey}`
      },
      body: JSON.stringify({
        model: cfg.llmModel,
        temperature: 0.2,
        response_format: { type: 'json_object' },
        messages: [
          { role: 'system', content: 'Sadece geçerli JSON döndür, ek açıklama ekleme.' },
          { role: 'user', content: prompt }
        ]
      })
    });
    if (!res.ok) throw new Error('LLM API HTTP ' + res.status);
    const data = await res.json();
    const raw = data.choices?.[0]?.message?.content || '{}';
    return JSON.parse(raw.replace(/^```json\s*|\s*```$/g, ''));
  }

  // --- İlk Açılışta Örnek Verileri Hazırla & Service Worker Kaydet ---
  if (store.arrivals.length) {
    state.currentArrival = store.arrivals[0];
    renderArrivalPlan(state.currentArrival);
  }
  if (store.routes.length) {
    state.currentRoute = store.routes[0];
    state.tripDays = store.routes[0].tripDays || [store.routes[0]];
    state.selectedTripDayIdx = 0;
    renderTripDayTabs();
    renderRoutePlan(state.tripDays[0]);
  }
  renderChat();

  if ('serviceWorker' in navigator) {
    let pendingWorker = null;
    let refreshing = false;
    const updateBanner = document.getElementById('update-banner');
    const applyUpdateBtn = document.getElementById('apply-update-btn');

    const promptUpdate = (worker) => {
      pendingWorker = worker;
      if (updateBanner) updateBanner.classList.add('visible');
    };

    if (applyUpdateBtn) {
      applyUpdateBtn.addEventListener('click', () => {
        if (pendingWorker) {
          pendingWorker.postMessage({ type: 'SKIP_WAITING' });
        } else {
          window.location.reload();
        }
      });
    }

    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (refreshing) return;
      refreshing = true;
      window.location.reload();
    });

    navigator.serviceWorker.register('./sw.js')
      .then((reg) => {
        if (reg.waiting && navigator.serviceWorker.controller) {
          promptUpdate(reg.waiting);
        }

        reg.addEventListener('updatefound', () => {
          const installing = reg.installing;
          if (!installing) return;
          installing.addEventListener('statechange', () => {
            if (installing.state === 'installed' && navigator.serviceWorker.controller) {
              promptUpdate(installing);
            }
          });
        });

        // Uygulama her öne geldiğinde, internet geri geldiğinde ve 15 dk'da bir yeni güncelleme kontrolü
        const checkUpdates = () => {
          if (navigator.onLine) reg.update().catch(() => {});
        };
        document.addEventListener('visibilitychange', () => {
          if (document.visibilityState === 'visible') checkUpdates();
        });
        window.addEventListener('online', checkUpdates);
        setInterval(checkUpdates, 15 * 60 * 1000);

        return navigator.serviceWorker.ready;
      })
      .then(() => {
        const lbl = document.getElementById('connection-status-label');
        if (lbl && navigator.onLine) {
          lbl.textContent = 'İnternetsiz Açılışa Hazır ✓ — Otomatik Güncel';
        }
      })
      .catch(() => {});
  }
})();
