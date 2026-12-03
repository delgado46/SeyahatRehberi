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
        tickets: parsed.tickets || [],
        routes: parsed.routes || [],
        translations: parsed.translations || [],
        messages: parsed.messages || []
      };
    } catch {
      return { arrivals: [], tickets: [], routes: [], translations: [], messages: [] };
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

    let plan = findArrivalTemplate(airportInput, hotelInput, countryInput);
    plan.destinationAddress = hotelInput;
    if (countryInput) plan.country = countryInput;
    plan.id = 'arr_' + Date.now();
    plan.createdAt = new Date().toLocaleDateString('tr-TR');

    const cfg = loadConfig();
    if (cfg.llmKey && navigator.onLine) {
      try {
        const countryContextStr = countryInput ? ` (${countryInput} ülkesinde)` : '';
        const aiPlan = await requestLLMJson(
          cfg,
          `Sen yurt dışı seyahat uzmanısın. "${airportInput}"${countryContextStr} havalimanından "${hotelInput}" adresine uçaktan iniş anından kapıya kadar adım adım Türkçe varış rehberi ve karşılaştırmalı ulaşım seçenekleri (Tren, Metro, Otobüs, Havalimanı Servisi, Taksi, Araç Çağırma) üret.
          ÇOK ÖNEMLİ: Her ulaşım seçeneği için kullanıcının tam olarak HANGİ NUMARALI OTOBÜSE, METRO HATTINA, TRAMVAYA veya TRENE bineceğini, biniş durağını, iniş durağını ve aracın önündeki yön tabelasını 'transitLegs' dizisinde eksiksiz yaz!
          Tam olarak şu JSON yapısını döndür: {"airportName":"","airportCode":"","city":"","country":"","currencyCode":"","summary":"","steps":[{"stepNumber":1,"title":"","detail":"","estimatedMinutes":15,"tip":""}],"touristPasses":[{"name":"","durationText":"","priceText":"","savingsNote":"","whereToBuy":""}],"transportOptions":[{"mode":"Tren","providerName":"","routeLineName":"","estimatedMinutes":30,"estimatedCostLocal":12,"currencyCode":"EUR","estimatedCostTRY":450,"transfersCount":0,"operatingHours":"","luggageFriendliness":"","boardingPoint":"","notes":"","transitLegs":[{"vehicleType":"bus","lineCode":"Otobüs 40","fromStop":"Biniş Durağı (Peron)","toStop":"İniş Durağı","direction":"Ön Tabela / Yön Adı","durationMin":15}],"ticketGuide":{"title":"","category":"Havalimanı Ulaşımı","city":"","priceSummary":"","channels":[{"type":"Bilet Otomatı","name":"","instructions":"","url":""}],"touristPasses":[],"validationRules":"","insiderTips":[""]}}]}`
        );
        if (aiPlan && Array.isArray(aiPlan.transportOptions) && aiPlan.transportOptions.length > 0) {
          plan = { ...aiPlan, destinationAddress: hotelInput, id: plan.id, createdAt: plan.createdAt };
        }
      } catch (e) {
        console.warn('LLM varış planı hatası, çevrimdışı şablon kullanıldı:', e);
      }
    }

    state.currentArrival = plan;
    store.arrivals.unshift(plan);
    store.arrivals = store.arrivals.slice(0, 12);
    saveStore(store);

    renderArrivalPlan(plan);
    document.getElementById('arrival-form-body').style.display = 'none';
    document.getElementById('toggle-arrival-form-btn').textContent = 'Düzenle';
    showToast('Varış rehberi çevrimdışı kaydedildi!');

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

    container.innerHTML = `
      <section class="card">
        <div style="display:flex; gap:6px; flex-wrap:wrap; margin-bottom:8px;">
          <span class="pill">${escHtml(plan.airportCode)}</span>
          <span class="pill success">Çevrimdışı Hazır</span>
        </div>
        <h2 class="card-title">${escHtml(plan.airportName)} → ${escHtml(plan.destinationAddress)}</h2>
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

  // --- İsteğe Bağlı Ülke + Havalimanı Yazarken Otomatik Tespit ve Tamamlama ---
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

  state.selectedCountry = '';
  state.detectedAirport = (window.AIRPORTS_CATALOG || [])[0] || null;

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
  }

  function searchLocalAirports(rawQuery) {
    const q = normalizeTR(rawQuery).trim();
    const countryFilter = normalizeTR(state.selectedCountry || countryInputEl.value).trim();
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
  // MODÜL 1B: OTEL ÖNERİSİ, PUAN/YORUM ANALİZİ VE TARİH MÜSAİTLİK KONTROLÜ
  // =========================================================================
  const checkinInput = document.getElementById('hotel-checkin');
  const checkoutInput = document.getElementById('hotel-checkout');
  const nightsPill = document.getElementById('hotel-nights-pill');
  const dateErrorEl = document.getElementById('hotel-date-error');
  const onlyAvailCheckbox = document.getElementById('only-available-hotels');
  const hotelSortSelect = document.getElementById('hotel-sort-select');
  const searchHotelsBtn = document.getElementById('search-hotels-btn');
  const hotelResultsList = document.getElementById('hotel-results-list');

  state.currentHotels = [];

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
  });

  checkoutInput.addEventListener('change', validateHotelDates);

  function evaluateDateAvailability(hotel, dateInfo, guests) {
    // Tarihin yakınlığı, hafta sonu yoğunluğu ve otelin popülerliğine göre müsaitlik ve sezon katsayısı
    const today = new Date();
    const daysAhead = Math.max(0, Math.round((dateInfo.dIn - today) / 86400000));
    const month = dateInfo.dIn.getMonth() + 1;
    const isPeakSeason = (month >= 5 && month <= 9) || month === 12;
    const dayOfWeek = dateInfo.dIn.getDay();
    const includesWeekend = dayOfWeek === 5 || dayOfWeek === 6 || dateInfo.nights >= 5;

    // Deterministik hash (aynı tarih+otel için tutarlı sonuç verir)
    const seedStr = `${hotel.name}|${dateInfo.checkIn}|${dateInfo.checkOut}`;
    let hash = 0;
    for (let i = 0; i < seedStr.length; i++) {
      hash = ((hash << 5) - hash + seedStr.charCodeAt(i)) | 0;
    }
    const bucket = Math.abs(hash) % 10;

    // Sezon fiyat çarpanı
    let multiplier = 1.0;
    if (isPeakSeason) multiplier += 0.16;
    if (includesWeekend) multiplier += 0.08;
    if (daysAhead <= 5) multiplier += 0.12;
    if (guests >= 3) multiplier += 0.22;

    const nightlyLocal = Math.round(hotel.nightlyPriceLocal * multiplier);
    const nightlyTRY = Math.round(hotel.nightlyPriceTRY * multiplier);

    // Çok yakın tarih + yüksek sezonda bazı popüler oteller dolu görünebilir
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

  function bookingLiveUrl(hotelName, city, checkIn, checkOut, guests) {
    const q = encodeURIComponent(`${hotelName}, ${city}`);
    return `https://www.booking.com/searchresults.tr.html?ss=${q}&checkin=${checkIn}&checkout=${checkOut}&group_adults=${guests}&no_rooms=1`;
  }

  function googleHotelsUrl(hotelName, city, checkIn, checkOut) {
    const q = encodeURIComponent(`${hotelName} ${city} ${checkIn} ${checkOut}`);
    return `https://www.google.com/travel/hotels?q=${q}`;
  }

  function getCatalogHotelsForCity(city, country) {
    const norm = normalizeTR(city);
    const catalog = window.HOTELS_CATALOG || {};
    if (norm.includes('roma') || norm.includes('rome')) return structuredClone(catalog.roma);
    if (norm.includes('paris')) return structuredClone(catalog.paris);
    if (norm.includes('tokyo')) return structuredClone(catalog.tokyo);
    if (norm.includes('londra') || norm.includes('london')) return structuredClone(catalog.londra);

    // Diğer şehirler için şehir merkezli akıllı öneri şablonu
    return [
      {
        name: `${city} Grand Central Hotel`,
        neighborhood: `${city} Tarihi Merkez`,
        address: `Merkez Meydanı, ${city}${country ? ', ' + country : ''}`,
        stars: 4,
        rating: 9.1,
        reviewCount: 2450,
        budgetTier: 'Orta (₺₺)',
        nightlyPriceLocal: 145,
        currencyCode: 'EUR',
        nightlyPriceTRY: 5510,
        reviewSummary: `Misafir yorumlarında ${city} merkezine yürüme mesafesi, sessiz odaları ve yüksek temizlik puanı öne çıkıyor.`,
        pros: ['Şehir merkezinde yürüme mesafesi', 'Havalimanı toplu taşımasına yakın', 'Ücretsiz iptal seçeneği'],
        cons: ['Hafta sonu erken rezervasyon önerilir'],
        airportTransitNote: 'Havalimanı ekspres hattı ile merkeze inip kısa yürüyüşle ulaşılır.',
        freeCancellation: true
      },
      {
        name: `${city} Boutique & Suites`,
        neighborhood: `${city} Eski Şehir`,
        address: `Ana Cadde No:18, ${city}${country ? ', ' + country : ''}`,
        stars: 4,
        rating: 9.3,
        reviewCount: 1620,
        budgetTier: 'Üst Segment (₺₺₺)',
        nightlyPriceLocal: 215,
        currencyCode: 'EUR',
        nightlyPriceTRY: 8170,
        reviewSummary: 'Teras kahvaltısı, geniş süit odaları ve güler yüzlü personeliyle en yüksek misafir puanına sahip tesis.',
        pros: ['Zengin açık büfe kahvaltı', 'Çok yüksek konfor ve temizlik', 'Gezilecek yerlere 5 dk'],
        cons: ['Sezonda fiyatlar artış gösterebilir'],
        airportTransitNote: 'Havalimanından direkt servis veya taksi ile 30-40 dk.',
        freeCancellation: true
      },
      {
        name: `${city} Smart Budget Inn`,
        neighborhood: `${city} İstasyon Çevresi`,
        address: `İstasyon Bulvarı, ${city}${country ? ', ' + country : ''}`,
        stars: 3,
        rating: 8.6,
        reviewCount: 3180,
        budgetTier: 'Ekonomik (₺)',
        nightlyPriceLocal: 88,
        currencyCode: 'EUR',
        nightlyPriceTRY: 3345,
        reviewSummary: 'Ekonomik bütçeyle temiz, güvenli ve ulaşım ağının tam ortasında konaklamak isteyen gezginlerin favorisi.',
        pros: ['Uygun gecelik fiyat', 'Tren ve metro durağına 2 dk', 'Hızlı giriş/çıkış'],
        cons: ['Odalar sade ve kompakt tasarımlı'],
        airportTransitNote: 'Havalimanı tren/otobüs durağının hemen yanında.',
        freeCancellation: true
      }
    ];
  }

  async function searchAndRecommendHotels() {
    const dateInfo = validateHotelDates();
    if (!dateInfo.valid) {
      showToast('Lütfen geçerli giriş ve çıkış tarihleri seçin.');
      return;
    }

    const city = state.detectedAirport?.city
      || document.getElementById('route-city-input')?.value?.trim()
      || document.getElementById('airport-input').value.split('(')[0].trim()
      || 'Roma';
    const country = (document.getElementById('country-input')?.value || state.detectedAirport?.country || '').trim();
    const guests = Number(document.getElementById('passenger-count').value) || 2;

    searchHotelsBtn.disabled = true;
    searchHotelsBtn.textContent = `${city} otelleri ve tarihler kontrol ediliyor...`;

    let hotels = getCatalogHotelsForCity(city, country);
    let isLiveAISource = false;

    const cfg = loadConfig();
    if (cfg.llmKey && navigator.onLine) {
      try {
        let webSnippets = '';
        if (cfg.tavilyKey) {
          const tRes = await fetch('https://api.tavily.com/search', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              api_key: cfg.tavilyKey,
              query: `best rated hotels in ${city} ${country} prices reviews ${dateInfo.checkIn}`,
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
          `"${city}${country ? ', ' + country : ''}" için ${dateInfo.checkIn} - ${dateInfo.checkOut} (${dateInfo.nights} gece, ${guests} misafir) tarihlerinde puanı ve misafir yorumları en yüksek 4 gerçek otel öner (ekonomik, orta ve üst segment karışık). Her otelin gerçekçi gecelik fiyatını yerel para ve TRY cinsinden ver.
          ${webSnippets ? '\nWeb kaynakları:\n' + webSnippets : ''}
          Tam JSON formatı: {"hotels":[{"name":"","neighborhood":"","address":"","stars":4,"rating":9.1,"reviewCount":2400,"budgetTier":"Orta (₺₺)","nightlyPriceLocal":150,"currencyCode":"EUR","nightlyPriceTRY":5700,"reviewSummary":"","pros":["Artı 1","Artı 2"],"cons":["Eksi 1"],"airportTransitNote":"","freeCancellation":true}]}`
        );
        if (aiHotels && Array.isArray(aiHotels.hotels) && aiHotels.hotels.length > 0) {
          hotels = aiHotels.hotels;
          isLiveAISource = true;
        }
      } catch (e) {
        console.warn('LLM otel öneri hatası, yerel katalog kullanıldı:', e);
      }
    }

    state.currentHotels = hotels.map((h) => ({
      ...h,
      city,
      country,
      guests,
      dateInfo,
      isLiveAISource,
      availability: evaluateDateAvailability(h, dateInfo, guests)
    }));

    renderHotelResults();
    searchHotelsBtn.disabled = false;
    searchHotelsBtn.textContent = 'Tarihleri Kontrol Et ve Otel Öner';
    showToast(`${city} için ${state.currentHotels.length} otel değerlendirildi.`);
  }

  function renderHotelResults() {
    if (!state.currentHotels.length) {
      hotelResultsList.innerHTML = '';
      return;
    }

    const onlyAvail = onlyAvailCheckbox.checked;
    const sortBy = hotelSortSelect.value;

    let list = state.currentHotels.filter((h) => !onlyAvail || h.availability.status !== 'full');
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
          ${checkInLabel} – ${checkOutLabel} tarihlerinde tüm önerilen oteller yoğun görünüyor. “Sadece Müsait Otelleri Göster” işaretini kaldırarak alternatif tarihleri görebilirsiniz.
        </div>`;
      return;
    }

    hotelResultsList.innerHTML = `
      <div class="small-muted" style="padding:2px 2px;">
        <strong>${escHtml(sample.city)}</strong> • ${checkInLabel} – ${checkOutLabel} (${sample.dateInfo.nights} gece, ${sample.guests} misafir) •
        ${sample.isLiveAISource ? 'Yapay Zeka + Web Kaynaklı' : 'Tahmini müsaitlik (anlık oda için Booking / Google butonuna dokunun)'}
      </div>
    ` + list.map((h, idx) => {
      const av = h.availability;
      const bUrl = bookingLiveUrl(h.name, h.city, h.dateInfo.checkIn, h.dateInfo.checkOut, h.guests);
      const gUrl = googleHotelsUrl(h.name, h.city, h.dateInfo.checkIn, h.dateInfo.checkOut);
      const ratingDesc = h.rating >= 9.0 ? 'Olağanüstü' : (h.rating >= 8.5 ? 'Çok İyi' : 'İyi');

      return `
        <article class="card" style="padding:14px;">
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

          <p class="muted" style="margin:6px 0 4px;">${escHtml(h.reviewSummary)}</p>

          <ul class="review-points">
            ${(h.pros || []).map((p) => `<li class="pro">+ ${escHtml(p)}</li>`).join('')}
            ${(h.cons || []).map((c) => `<li class="con">• Dikkat: ${escHtml(c)}</li>`).join('')}
          </ul>

          ${h.airportTransitNote ? `<div class="small-muted" style="margin-top:8px;"><strong>Havalimanından Ulaşım:</strong> ${escHtml(h.airportTransitNote)}</div>` : ''}
          ${av.status === 'full' ? `<div class="small-muted" style="color:var(--accent); font-weight:600; margin-top:6px;">Alternatif müsait tarih önerisi: ${escHtml(av.altDateRange)}</div>` : ''}

          <div class="hotel-actions">
            <button type="button" class="btn-primary" style="flex:1; min-width:160px; padding:10px 12px; font-size:13px;" data-pick-hotel="${idx}">
              Bu Oteli Seç (Varış Adresi Yap)
            </button>
            <a href="${bUrl}" target="_blank" rel="noopener" class="btn-secondary" style="font-size:12.5px;">Booking Canlı Kontrol ↗</a>
            <a href="${gUrl}" target="_blank" rel="noopener" class="btn-secondary" style="font-size:12.5px;">Google Oteller ↗</a>
          </div>
        </article>
      `;
    }).join('');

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

  initHotelDates();
  searchHotelsBtn.addEventListener('click', searchAndRecommendHotels);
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
  // MODÜL 3: ROTA, GEZİ VE YEME İÇME PLANLAYICI (LEAFLET HARİTA)
  // =========================================================================
  function findRouteTemplate(cityText, dayNum) {
    const q = cityText.toLowerCase();
    let route = q.includes('paris')
      ? structuredClone(window.TRAVEL_DB.routes.paris)
      : structuredClone(window.TRAVEL_DB.routes.roma);
    route.dayNumber = Number(dayNum) || 1;
    if (!q.includes('roma') && !q.includes('paris')) {
      route.city = cityText;
      route.title = `${cityText} Günlük Keşif Rotası (${route.dayNumber}. Gün)`;
    }
    return route;
  }

  async function generateRoutePlan() {
    const city = document.getElementById('route-city-input').value.trim();
    const day = Number(document.getElementById('route-day-select').value);
    const btn = document.getElementById('generate-route-btn');
    if (!city) {
      showToast('Lütfen bir şehir adı girin.');
      return;
    }

    btn.disabled = true;
    btn.textContent = 'Rota ve Mekanlar Hazırlanıyor...';

    let route = findRouteTemplate(city, day);
    route.id = 'rt_' + Date.now();
    route.createdAt = new Date().toLocaleDateString('tr-TR');

    const cfg = loadConfig();
    if (cfg.llmKey && navigator.onLine) {
      try {
        const aiRoute = await requestLLMJson(
          cfg,
          `"${city}" şehri için ${day}. gün gezilecek 5 duraklı coğrafi olarak mantıklı sırayla Türkçe gezi rotası ve bu duraklara yakın 4 yerel yemek mekanı oluştur. Bilet gerektiren duraklara ticketGuide ekle.
          Tam olarak şu JSON yapısını döndür: {"city":"","country":"","title":"","dayNumber":${day},"overview":"","estimatedWalkingKm":5.5,"stops":[{"orderIndex":1,"name":"","localName":"","category":"","shortDescription":"","visitDurationMinutes":60,"recommendedTimeSlot":"09:00 - 10:00","latitude":41.89,"longitude":12.49,"address":"","transitTipFromPrevious":"","ticketGuide":null}],"restaurants":[{"name":"","nearStopName":"","cuisineType":"","budgetTier":"Orta (₺₺)","tasteTags":["Yerel Klasik"],"openingHours":"12:00 - 22:00","priceRangeText":"15-25 EUR","signatureDishes":["Yemek 1"],"address":"","latitude":41.89,"longitude":12.49,"reservationTip":""}]}`
        );
        if (aiRoute && Array.isArray(aiRoute.stops) && aiRoute.stops.length > 0) {
          route = { ...aiRoute, id: route.id, createdAt: route.createdAt };
        }
      } catch (e) {
        console.warn('LLM rota hatası, yerel şablon kullanıldı:', e);
      }
    }

    state.currentRoute = route;
    store.routes.unshift(route);
    store.routes = store.routes.slice(0, 12);
    saveStore(store);

    renderRoutePlan(route);
    showToast('Günlük rota haritaya çizildi ve çevrimdışı kaydedildi!');

    btn.disabled = false;
    btn.textContent = 'Günlük Rota ve Mekanları Hazırla';
  }

  function renderRoutePlan(route) {
    document.getElementById('route-map-wrapper').style.display = 'flex';

    document.getElementById('route-header-card').innerHTML = `
      <section class="card">
        <div style="display:flex; gap:6px; flex-wrap:wrap; margin-bottom:8px;">
          <span class="pill">${route.dayNumber}. Gün</span>
          <span class="pill accent">${route.estimatedWalkingKm} km yürüyüş</span>
          <span class="pill success">Çevrimdışı Kayıtlı</span>
        </div>
        <h2 class="card-title">${escHtml(route.title)}</h2>
        <p class="muted" style="margin:6px 0 0;">${escHtml(route.overview)}</p>
      </section>
    `;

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
          <span class="small-muted">${escHtml(stop.transitTipFromPrevious)}</span>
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
    const route = state.currentRoute;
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
        }
        showToast(`Konum algılandı: ${city}`);
      } catch {
        showToast('Şehir adı çözümlenemedi.');
      }
    }, () => showToast('Konum izni reddedildi.'));
  });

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
            <span class="pill">${r.dayNumber}. Gün • ${escHtml(r.city)}</span>
            <button class="btn-link" type="button" data-open-route="${idx}">Haritada Aç ›</button>
          </div>
          <strong style="display:block; margin-top:6px;">${escHtml(r.title)}</strong>
          <div class="small-muted" style="margin-top:4px;">${r.stops?.length || 0} durak • ${r.restaurants?.length || 0} yerel mekan</div>
        </div>
      `).join('');
      container.querySelectorAll('[data-open-route]').forEach((b) => {
        b.addEventListener('click', () => {
          state.currentRoute = store.routes[Number(b.dataset.openRoute)];
          renderRoutePlan(state.currentRoute);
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
    renderRoutePlan(state.currentRoute);
  }
  renderChat();

  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }
})();
