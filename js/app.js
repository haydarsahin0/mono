/**
 * MONO // GÖTTINGEN — Live Stripe Checkout + Real Single-Use QR Ticket Frontend
 * Connects to Cloud Run backend (monogoe-tickets-api in europe-west3):
 *  - Live 30 Early Bird (7 €) quota -> automatic switch to Student Ticket (8 €)
 *  - Real Stripe Checkout redirect (Apple Pay, Google Pay, Card, Klarna, SEPA)
 *  - Cryptographically signed ISO/IEC 18004 scannable QR tickets on return
 */

(function () {
  'use strict';

  const API_BASE = 'https://monogoe-tickets-api-279240768921.europe-west3.run.app';

  /* ========================================================================
     1. NATURAL, IDIOMATIC TRILINGUAL DICTIONARY (EN / DE / TR)
     ======================================================================== */
  const I18N = {
    en: {
      page_title: 'MONO // Göttingen',
      hero_tag: 'Student nights in Göttingen. Our first party is coming very soon.',
      hero_cta: 'Tickets & Event',
      hero_foot_left: 'MONO 01 // GÖTTINGEN',
      hero_foot_right: 'Upcoming Event ↓',
      marquee: [
        'MONO 01 · STUDENTENPARTY',
        'GÖTTINGEN · STUDENT NIGHTS',
        'JAN 30 · 21:00 – 03:00',
        '1 FREE SHOT AT ENTRY',
        'EARLY BIRD €7 (30 TICKETS)',
        'STUDENT TICKET €8'
      ],
      ev_eyebrow: 'UPCOMING EVENT',
      ev_heading: 'Our First Party.',
      ev: {
        vol: 'MONO 01',
        status: 'JAN 30',
        dateBadge: '21:00 – 03:00',
        perkBadge: '1 FREE SHOT',
        kicker: 'MONO 01 · GÖTTINGEN',
        title: 'mono01 studentenparty',
        desc: 'Our very first student party in Göttingen. Immersive atmosphere, unforgettable energy, and 1 free shot at entry.',
        when_k: 'DATE & TIME',
        when_v: 'Jan 30 · 21:00 – 03:00',
        where_k: 'LOCATION',
        where_v: 'Göttingen · Announced soon',
        entry_k: 'ENTRY',
        entry_v: '18+ · Student ID',
        perk_k: 'INCLUDED',
        perk_v: '1 free shot at entry',
        price_early: 'EARLY BIRD',
        price_student: 'STUDENT TICKET',
        buy_btn: 'Buy Ticket'
      },
      sheet_eyebrow: 'MONO 01 · JAN 30',
      sheet_title: 'Buy Tickets',
      sheet_done_title: 'Your QR Ticket',
      sheet_verifying: 'Verifying payment...',
      tier_early_name: 'Early Bird',
      tier_early_left: (rem, lim) => `${rem} of ${lim} left · 1 free shot included`,
      tier_early_soldout: 'Sold out (30/30)',
      tier_student_name: 'Student Ticket',
      tier_student_active: '1 free shot at entry · 18+ Student ID',
      tier_student_next: 'Opens automatically after 30 Early Bird tickets',
      split_note: (eQty, sQty) => `${eQty} × Early Bird (€7) + ${sQty} × Student (€8)`,
      qty_label: 'Quantity',
      buyer_name: 'Full Name',
      buyer_name_ph: 'Alex Müller',
      buyer_email: 'Email',
      buyer_email_ph: 'name@stud.uni-goettingen.de',
      total_label: 'Total',
      buy_confirm: 'Pay with Stripe',
      buy_loading: 'Opening Stripe...',
      err_checkout: 'Could not start Stripe checkout. Please try again.',
      err_order: 'Could not verify your ticket yet. Please refresh in a moment.',
      canceled_toast: 'PAYMENT CANCELED',
      success_msg: 'Payment confirmed! Show this single-use QR code at the entrance. Save it to your phone now.',
      success_msg_emailed: (email) => `Payment confirmed! Your QR ticket has also been emailed to ${email}. Show it at the entrance.`,
      rcpt_name: 'NAME',
      rcpt_qty: 'TICKET',
      rcpt_date: 'DATE',
      rcpt_date_val: 'Jan 30 · 21:00 – 03:00',
      rcpt_code: 'TICKET CODE',
      rcpt_note: 'GÖTTINGEN · 1 FREE SHOT · 18+',
      btn_save_ticket: 'Download Ticket (PNG)',
      toast_ticket_saved: 'TICKET DOWNLOADED',
      legal_imprint: 'Legal Notice',
      legal_privacy: 'Privacy',
      legal_disclaimer: 'Disclaimer & Terms'
    },

    de: {
      page_title: 'MONO // Göttingen',
      hero_tag: 'Studierenden-Partys in Göttingen. Unsere erste Party kommt sehr bald.',
      hero_cta: 'Event & Tickets',
      hero_foot_left: 'MONO 01 // GÖTTINGEN',
      hero_foot_right: 'Nächstes Event ↓',
      marquee: [
        'MONO 01 · STUDENTENPARTY',
        'GÖTTINGEN · STUDI-NIGHTS',
        '30. JANUAR · 21:00 – 03:00',
        '1 SHOT AM EINLASS GRATIS',
        'FRÜHBUCHER 7 € (30 TICKETS)',
        'STUDI-TARIF 8 €'
      ],
      ev_eyebrow: 'NÄCHSTES EVENT',
      ev_heading: 'Unsere erste Party.',
      ev: {
        vol: 'MONO 01',
        status: '30. JAN',
        dateBadge: '21:00 – 03:00',
        perkBadge: '1 SHOT GRATIS',
        kicker: 'MONO 01 · GÖTTINGEN',
        title: 'mono01 studentenparty',
        desc: 'Unsere allererste Studierenden-Party in Göttingen. Besondere Atmosphäre, starkes Licht und 1 Gratis-Shot direkt am Einlass.',
        when_k: 'DATUM & ZEIT',
        when_v: '30. Jan · 21:00 – 03:00',
        where_k: 'ORT',
        where_v: 'Göttingen · Folgt bald',
        entry_k: 'EINLASS',
        entry_v: 'Ab 18 · Studi-Ausweis',
        perk_k: 'INKLUSIVE',
        perk_v: '1 Shot am Einlass gratis',
        price_early: 'FRÜHBUCHER',
        price_student: 'STUDI-TARIF',
        buy_btn: 'Ticket kaufen'
      },
      sheet_eyebrow: 'MONO 01 · 30. JANUAR',
      sheet_title: 'Tickets kaufen',
      sheet_done_title: 'Dein QR-Ticket',
      sheet_verifying: 'Zahlung wird geprüft...',
      tier_early_name: 'Frühbucher (Early Bird)',
      tier_early_left: (rem, lim) => `Noch ${rem} von ${lim} verfügbar · 1 Shot gratis`,
      tier_early_soldout: 'Ausverkauft (30/30)',
      tier_student_name: 'Studierenden-Tarif',
      tier_student_active: '1 Shot am Einlass gratis · Ab 18 mit Studi-Ausweis',
      tier_student_next: 'Startet automatisch nach den ersten 30 Frühbucher-Tickets',
      split_note: (eQty, sQty) => `${eQty} × Frühbucher (7 €) + ${sQty} × Studi-Tarif (8 €)`,
      qty_label: 'Anzahl',
      buyer_name: 'Vollständiger Name',
      buyer_name_ph: 'Lena Weber',
      buyer_email: 'E-Mail-Adresse',
      buyer_email_ph: 'name@stud.uni-goettingen.de',
      total_label: 'Gesamt',
      buy_confirm: 'Mit Stripe bezahlen',
      buy_loading: 'Stripe wird geöffnet...',
      err_checkout: 'Stripe-Checkout konnte nicht gestartet werden. Bitte versuche es erneut.',
      err_order: 'Ticket wird noch geprüft. Bitte lade die Seite kurz neu.',
      canceled_toast: 'ZAHLUNG ABGEBROCHEN',
      success_msg: 'Zahlung bestätigt! Zeige diesen einmaligen QR-Code am Einlass und speichere ihn direkt auf deinem Handy.',
      success_msg_emailed: (email) => `Zahlung bestätigt! Dein QR-Ticket wurde auch per E-Mail an ${email} gesendet. Zeige es einfach am Einlass vor.`,
      rcpt_name: 'NAME',
      rcpt_qty: 'TICKET',
      rcpt_date: 'DATUM',
      rcpt_date_val: '30. Jan · 21:00 – 03:00',
      rcpt_code: 'TICKET-CODE',
      rcpt_note: 'GÖTTINGEN · 1 SHOT GRATIS · AB 18',
      btn_save_ticket: 'Ticket speichern (PNG)',
      toast_ticket_saved: 'TICKET GESPEICHERT',
      legal_imprint: 'Impressum',
      legal_privacy: 'Datenschutz',
      legal_disclaimer: 'Haftungsausschluss & AGB'
    },

    tr: {
      page_title: 'MONO // Göttingen',
      hero_tag: 'Göttingen’de öğrenci geceleri. İlk partimiz çok yakında.',
      hero_cta: 'Etkinlik ve Bilet',
      hero_foot_left: 'MONO 01 // GÖTTİNGEN',
      hero_foot_right: 'Yaklaşan Etkinlik ↓',
      marquee: [
        'MONO 01 · STUDENTENPARTY',
        'GÖTTİNGEN · ÖĞRENCİ GECELERİ',
        '30 OCAK · 21:00 – 03:00',
        'GİRİŞTE 1 SHOT ÜCRETSİZ',
        'EARLY BIRD 7 € (30 BİLET)',
        'ÖĞRENCİ TARİFESİ 8 €'
      ],
      ev_eyebrow: 'YAKLAŞAN ETKİNLİK',
      ev_heading: 'İlk Partimiz.',
      ev: {
        vol: 'MONO 01',
        status: '30 OCAK',
        dateBadge: '21:00 – 03:00',
        perkBadge: '1 SHOT ÜCRETSİZ',
        kicker: 'MONO 01 · GÖTTİNGEN',
        title: 'mono01 studentenparty',
        desc: 'Göttingen’deki ilk öğrenci partimiz. Etkileyici ışık atmosferi, unutulmaz bir gece ve girişte 1 shot ücretsiz.',
        when_k: 'TARİH VE SAAT',
        when_v: '30 Ocak · 21:00 – 03:00',
        where_k: 'MEKAN',
        where_v: 'Göttingen · Yakında açıklanacak',
        entry_k: 'GİRİŞ',
        entry_v: '18+ · Öğrenci Kimliği',
        perk_k: 'İKRAM',
        perk_v: 'Girişte 1 shot ücretsiz',
        price_early: 'EARLY BIRD',
        price_student: 'ÖĞRENCİ TARİFESİ',
        buy_btn: 'Bilet Al'
      },
      sheet_eyebrow: 'MONO 01 · 30 OCAK',
      sheet_title: 'Bilet Al',
      sheet_done_title: 'QR Biletin Hazır',
      sheet_verifying: 'Ödeme doğrulanıyor...',
      tier_early_name: 'Early Bird (Erken Alım)',
      tier_early_left: (rem, lim) => `${lim} biletten ${rem} adet kaldı · 1 shot ücretsiz`,
      tier_early_soldout: 'Tükendi (30/30)',
      tier_student_name: 'Öğrenci Tarifesi',
      tier_student_active: 'Girişte 1 shot ücretsiz · 18+ Öğrenci Kimliği',
      tier_student_next: 'İlk 30 Early Bird bileti bitince otomatik açılır',
      split_note: (eQty, sQty) => `${eQty} × Early Bird (7 €) + ${sQty} × Öğrenci (8 €)`,
      qty_label: 'Adet',
      buyer_name: 'Ad Soyad',
      buyer_name_ph: 'Haydar Şahin',
      buyer_email: 'E-posta',
      buyer_email_ph: 'isim@stud.uni-goettingen.de',
      total_label: 'Toplam',
      buy_confirm: 'STRIPE İLE ÖDE',
      buy_loading: 'STRIPE AÇILIYOR...',
      err_checkout: 'Stripe ödeme ekranı açılamadı. Lütfen tekrar dene.',
      err_order: 'Biletin henüz doğrulanamadı. Lütfen birkaç saniye sonra yenile.',
      canceled_toast: 'ÖDEME İPTAL EDİLDİ',
      success_msg: 'Ödemen onaylandı! Bu tek kullanımlık QR kodu girişte göster ve hemen telefonuna kaydet.',
      success_msg_emailed: (email) => `Ödemen onaylandı! QR biletin ${email} adresine de gönderildi. Girişte göstermen yeterli.`,
      rcpt_name: 'AD SOYAD',
      rcpt_qty: 'BİLET',
      rcpt_date: 'TARİH',
      rcpt_date_val: '30 Ocak · 21:00 – 03:00',
      rcpt_code: 'BİLET KODU',
      rcpt_note: 'GÖTTİNGEN · 1 SHOT ÜCRETSİZ · 18+',
      btn_save_ticket: 'Bileti İndir (PNG)',
      toast_ticket_saved: 'BİLET İNDİRİLDİ',
      legal_imprint: 'Künye (Impressum)',
      legal_privacy: 'Gizlilik (DSGVO)',
      legal_disclaimer: 'Sorumluluk Reddi & Şartlar'
    }
  };

  /* ========================================================================
     2. LIVE STATE & SHADER ENGINE
     ======================================================================== */
  let currentLang = 'en';

  const liveEvent = {
    earlyBirdLimit: 30,
    earlyBirdSold: 0,
    earlyBirdRemaining: 30,
    earlyBirdPriceEur: 7,
    studentPriceEur: 8,
    activeTier: 'early_bird',
    activePriceEur: 7,
    loaded: false
  };

  const checkout = {
    qty: 1,
    submitting: false,
    issuedTickets: [],
    activeTicketIdx: 0
  };

  const canvas = document.getElementById('rave-canvas');
  const shader = new window.MonoShaderEngine(canvas);

  /* ========================================================================
     3. HELPERS & REAL ISO/IEC 18004 QR CODE GENERATOR
     ======================================================================== */
  const toastEl = document.getElementById('toast');
  let toastTimer = null;
  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('is-show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('is-show'), 2600);
  }

  function formatPrice(amount) {
    return currentLang === 'en' ? `€${amount}` : `${amount} €`;
  }

  function buildRealQrSvg(payload) {
    if (typeof window.qrcode === 'function') {
      const qr = window.qrcode(0, 'M');
      qr.addData(String(payload));
      qr.make();
      const count = qr.getModuleCount();
      const cells = [];
      for (let r = 0; r < count; r++) {
        for (let c = 0; c < count; c++) {
          if (qr.isDark(r, c)) {
            cells.push(`<rect x="${c}" y="${r}" width="1" height="1" fill="#03060e"/>`);
          }
        }
      }
      return `<svg viewBox="0 0 ${count} ${count}" shape-rendering="crispEdges" xmlns="http://www.w3.org/2000/svg"><rect width="${count}" height="${count}" fill="#f5f7fb"/>${cells.join('')}</svg>`;
    }
    return `<div style="font-family:monospace;font-size:10px;color:#03060e;padding:6px;word-break:break-all;">${payload}</div>`;
  }

  function drawRealQrOnCanvas(ctx, payload, x, y, boxSize) {
    ctx.fillStyle = '#f5f7fb';
    ctx.beginPath();
    ctx.roundRect(x, y, boxSize, boxSize, 16);
    ctx.fill();

    if (typeof window.qrcode !== 'function') return;
    const qr = window.qrcode(0, 'M');
    qr.addData(String(payload));
    qr.make();
    const count = qr.getModuleCount();
    const pad = 14;
    const cell = (boxSize - pad * 2) / count;
    ctx.fillStyle = '#03060e';
    for (let r = 0; r < count; r++) {
      for (let c = 0; c < count; c++) {
        if (qr.isDark(r, c)) {
          ctx.fillRect(x + pad + c * cell, y + pad + r * cell, Math.ceil(cell), Math.ceil(cell));
        }
      }
    }
  }

  /* ========================================================================
     4. LIVE BACKEND SYNC (30 EARLY BIRD @ 7€ -> STUDENT @ 8€)
     ======================================================================== */
  async function fetchLiveEvent() {
    try {
      const res = await fetch(`${API_BASE}/api/event`, { cache: 'no-store' });
      if (!res.ok) return;
      const data = await res.json();
      liveEvent.earlyBirdLimit = Number(data.earlyBirdLimit || 30);
      liveEvent.earlyBirdSold = Number(data.earlyBirdSold || 0);
      liveEvent.earlyBirdRemaining = Number(data.earlyBirdRemaining ?? Math.max(0, liveEvent.earlyBirdLimit - liveEvent.earlyBirdSold));
      liveEvent.earlyBirdPriceEur = Number(data.earlyBirdPriceEur || 7);
      liveEvent.studentPriceEur = Number(data.studentPriceEur || 8);
      liveEvent.activeTier = data.activeTier || (liveEvent.earlyBirdRemaining > 0 ? 'early_bird' : 'student');
      liveEvent.activePriceEur = Number(data.activePriceEur || (liveEvent.activeTier === 'early_bird' ? 7 : 8));
      liveEvent.loaded = true;
      renderEventCard();
      renderTicketOptions();
    } catch (err) {
      // Keep default 7 € Early Bird (30) fallback if offline
    }
  }

  function computeOrderSplit(qty) {
    const earlyQty = Math.min(qty, liveEvent.earlyBirdRemaining);
    const studentQty = qty - earlyQty;
    const total = earlyQty * liveEvent.earlyBirdPriceEur + studentQty * liveEvent.studentPriceEur;
    return { earlyQty, studentQty, total };
  }

  /* ========================================================================
     5. CINEMATIC PRELOADER & SCROLL CHOREOGRAPHY
     ======================================================================== */
  function runPreloader() {
    const preloader = document.getElementById('preloader');
    const pctEl = document.getElementById('preloader-pct');
    const barEl = document.getElementById('preloader-bar');
    const heroEl = document.getElementById('hero');
    if (!preloader) return;

    let pct = 0;
    let dismissed = false;

    const finish = () => {
      if (dismissed) return;
      dismissed = true;
      pctEl.textContent = '100%';
      barEl.style.width = '100%';
      preloader.classList.add('is-done');
      setTimeout(() => {
        heroEl.classList.add('is-entered');
        shader.triggerShockwave(0.5, 0.52);
      }, 200);
      setTimeout(() => preloader.remove(), 1100);
    };

    preloader.addEventListener('click', finish);

    const step = () => {
      if (dismissed) return;
      pct = Math.min(100, pct + Math.floor(Math.random() * 18 + 10));
      pctEl.textContent = String(pct).padStart(2, '0') + '%';
      barEl.style.width = pct + '%';
      if (pct >= 100) {
        setTimeout(finish, 120);
      } else {
        setTimeout(step, 65);
      }
    };
    setTimeout(step, 70);
  }

  function renderMarquee() {
    const track = document.getElementById('marquee-track');
    if (!track) return;
    const items = I18N[currentLang].marquee;
    const build = () => items.map((txt, idx) =>
      `<span class="marquee-item ${idx % 2 === 1 ? 'marquee-item--dim' : ''}">${txt} <span class="marquee-dot"></span></span>`
    ).join('');
    track.innerHTML = build() + build();
  }

  function initScrollChoreography() {
    const rail = document.getElementById('scroll-rail-fill');
    const topbar = document.getElementById('topbar');
    const heroTitle = document.getElementById('hero-title');
    const marqueeTrack = document.getElementById('marquee-track');

    let marqueeX = 0;
    let lastScrollY = window.scrollY;
    let smoothVel = 0;

    const animate = () => {
      const currY = window.scrollY;
      const delta = currY - lastScrollY;
      lastScrollY = currY;
      smoothVel += (delta - smoothVel) * 0.1;

      if (marqueeTrack) {
        marqueeX -= 0.85 + Math.abs(smoothVel) * 0.16;
        const half = marqueeTrack.scrollWidth / 2;
        if (half > 0 && Math.abs(marqueeX) >= half) marqueeX += half;
        const skew = Math.max(-6, Math.min(6, smoothVel * 0.14));
        marqueeTrack.style.transform = `translate3d(${marqueeX}px, 0, 0) skewX(${skew}deg)`;
      }

      if (heroTitle && currY < window.innerHeight) {
        const ratio = currY / window.innerHeight;
        heroTitle.style.transform = `translateY(${ratio * 24}px) scale(${1 - ratio * 0.08})`;
      }

      requestAnimationFrame(animate);
    };
    requestAnimationFrame(animate);

    const onScroll = () => {
      const docH = document.documentElement.scrollHeight - window.innerHeight;
      const prog = docH > 0 ? Math.min(100, (window.scrollY / docH) * 100) : 0;
      if (rail) rail.style.width = prog + '%';
      if (topbar) topbar.classList.toggle('is-scrolled', window.scrollY > 36);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    const revealObs = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          revealObs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });

    document.querySelectorAll('.reveal').forEach((el) => revealObs.observe(el));
  }

  /* ========================================================================
     6. EVENT CARD & REAL STRIPE CHECKOUT SHEET
     ======================================================================== */
  function renderEventCard() {
    const wrap = document.getElementById('featured-event-wrap');
    if (!wrap) return;
    const ev = I18N[currentLang].ev;
    const isEarly = liveEvent.earlyBirdRemaining > 0;
    const priceLabel = isEarly
      ? `${ev.price_early} · ${liveEvent.earlyBirdRemaining}/${liveEvent.earlyBirdLimit}`
      : ev.price_student;
    const priceVal = formatPrice(liveEvent.activePriceEur);

    wrap.innerHTML = `
      <article class="featured-event">
        <div class="featured-event__media">
          <img class="featured-event__img" src="assets/mono01-poster.jpg?v=2" alt="mono01 studentenparty — MONO Göttingen" />
          <div class="featured-event__scrim"></div>
          <div class="featured-event__overlay-foot">
            <span class="event-date">${ev.status}</span>
            <span class="event-perk">${ev.perkBadge}</span>
          </div>
        </div>

        <div class="featured-event__body">
          <div class="featured-event__heading">
            <span class="featured-event__kicker">${ev.kicker}</span>
            <h3 class="featured-event__title">${ev.title.replace(/mono01/i, 'mono<span class="event-title__num">01</span>')}</h3>
            <p class="featured-event__desc">${ev.desc}</p>
          </div>

          <div class="featured-event__specs">
            <div class="spec-cell">
              <span class="spec-cell__k">${ev.when_k}</span>
              <span class="spec-cell__v">${ev.when_v}</span>
            </div>
            <div class="spec-cell">
              <span class="spec-cell__k">${ev.where_k}</span>
              <span class="spec-cell__v">${ev.where_v}</span>
            </div>
            <div class="spec-cell">
              <span class="spec-cell__k">${ev.entry_k}</span>
              <span class="spec-cell__v">${ev.entry_v}</span>
            </div>
            <div class="spec-cell">
              <span class="spec-cell__k">${ev.perk_k}</span>
              <span class="spec-cell__v" style="color: var(--cyan-ice);">${ev.perk_v}</span>
            </div>
          </div>

          <div class="featured-event__cta-row">
            <div class="featured-event__price-block">
              <span class="featured-event__price-label">${priceLabel}</span>
              <span class="featured-event__price">${priceVal}</span>
            </div>
            <button type="button" class="btn btn--crimson" id="open-ticket-btn">
              ${ev.buy_btn}
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M5 12h14M13 5l7 7-7 7"/></svg>
            </button>
          </div>
        </div>
      </article>
    `;

    document.getElementById('open-ticket-btn').addEventListener('click', openTicketSheet);
  }

  function renderTicketOptions() {
    const wrap = document.getElementById('ticket-options');
    if (!wrap) return;
    const dict = I18N[currentLang];
    const hasEarly = liveEvent.earlyBirdRemaining > 0;

    wrap.innerHTML = `
      <div class="ticket-option ${hasEarly ? 'is-selected' : ''}" style="${hasEarly ? '' : 'opacity: 0.48;'}">
        <div>
          <div class="ticket-option__name">${dict.tier_early_name}</div>
          <div class="ticket-option__sub">${hasEarly ? dict.tier_early_left(liveEvent.earlyBirdRemaining, liveEvent.earlyBirdLimit) : dict.tier_early_soldout}</div>
        </div>
        <span class="ticket-option__price" style="${hasEarly ? '' : 'text-decoration: line-through; color: var(--ink-muted);'}">${formatPrice(liveEvent.earlyBirdPriceEur)}</span>
      </div>
      <div class="ticket-option ${!hasEarly ? 'is-selected' : ''}" style="${!hasEarly ? '' : 'opacity: 0.65;'}">
        <div>
          <div class="ticket-option__name">${dict.tier_student_name}</div>
          <div class="ticket-option__sub">${!hasEarly ? dict.tier_student_active : dict.tier_student_next}</div>
        </div>
        <span class="ticket-option__price">${formatPrice(liveEvent.studentPriceEur)}</span>
      </div>
    `;

    updateCheckoutTotal();
  }

  function updateCheckoutTotal() {
    const dict = I18N[currentLang];
    const { earlyQty, studentQty, total } = computeOrderSplit(checkout.qty);
    document.getElementById('qty-val').textContent = String(checkout.qty);
    const totalEl = document.getElementById('checkout-total');
    totalEl.textContent = formatPrice(total);

    const lblEl = document.querySelector('[data-i18n="total_label"]');
    if (lblEl) {
      lblEl.textContent = (earlyQty > 0 && studentQty > 0)
        ? dict.split_note(earlyQty, studentQty)
        : dict.total_label;
    }
  }

  function openTicketSheet() {
    fetchLiveEvent();
    const dict = I18N[currentLang];
    document.getElementById('sheet-eyebrow').textContent = dict.sheet_eyebrow;
    document.getElementById('sheet-title').textContent = dict.sheet_title;
    document.getElementById('checkout-error').classList.add('is-hidden');
    document.getElementById('ticket-form').classList.remove('is-hidden');
    document.getElementById('ticket-success').classList.add('is-hidden');
    renderTicketOptions();

    document.getElementById('sheet-backdrop').classList.add('is-open');
    document.body.classList.add('no-scroll');
  }

  function closeTicketSheet() {
    document.getElementById('sheet-backdrop').classList.remove('is-open');
    document.body.classList.remove('no-scroll');
  }

  /* ========================================================================
     7. REAL PAID QR TICKET DISPLAY & PNG EXPORT
     ======================================================================== */
  function renderActiveIssuedTicket() {
    const tickets = checkout.issuedTickets;
    if (!tickets.length) return;
    const dict = I18N[currentLang];
    const locale = currentLang === 'tr' ? 'tr-TR' : (currentLang === 'de' ? 'de-DE' : 'en-US');
    const t = tickets[checkout.activeTicketIdx] || tickets[0];
    const tierName = t.tier === 'early_bird' ? dict.tier_early_name : dict.tier_student_name;

    document.getElementById('sheet-eyebrow').textContent = dict.sheet_eyebrow;
    document.getElementById('sheet-title').textContent = dict.sheet_done_title;
    document.getElementById('success-msg').textContent = (checkout.emailSent && checkout.holderEmail)
      ? dict.success_msg_emailed(checkout.holderEmail)
      : dict.success_msg;
    document.getElementById('receipt-tier').textContent = tierName.toLocaleUpperCase(locale);
    document.getElementById('receipt-name').textContent = t.holderName;
    document.getElementById('receipt-qty').textContent = `${t.ticketIndex}/${t.ticketTotal} · ${formatPrice(t.priceEur)}`;
    document.getElementById('receipt-date').textContent = dict.rcpt_date_val;
    document.getElementById('receipt-code').textContent = t.code;
    document.getElementById('receipt-note').textContent = dict.rcpt_note;
    document.getElementById('receipt-qr').innerHTML = buildRealQrSvg(t.qrPayload);

    const pager = document.getElementById('ticket-pager');
    if (tickets.length > 1) {
      pager.classList.remove('is-hidden');
      document.getElementById('ticket-pager-label').textContent = `${checkout.activeTicketIdx + 1} / ${tickets.length}`;
    } else {
      pager.classList.add('is-hidden');
    }
  }

  async function handleReturnFromStripe() {
    const params = new URLSearchParams(window.location.search);
    const sessionId = params.get('session_id');
    const canceled = params.get('canceled');

    if (canceled) {
      showToast(I18N[currentLang].canceled_toast);
      window.history.replaceState({}, '', window.location.pathname + '#event');
      return;
    }

    if (!sessionId || !sessionId.startsWith('cs_')) return;

    const dict = I18N[currentLang];
    document.getElementById('sheet-eyebrow').textContent = dict.sheet_eyebrow;
    document.getElementById('sheet-title').textContent = dict.sheet_verifying;
    document.getElementById('ticket-form').classList.add('is-hidden');
    document.getElementById('ticket-success').classList.remove('is-hidden');
    document.getElementById('success-msg').textContent = dict.sheet_verifying;
    document.getElementById('sheet-backdrop').classList.add('is-open');
    document.body.classList.add('no-scroll');

    try {
      const res = await fetch(`${API_BASE}/api/order?session_id=${encodeURIComponent(sessionId)}`, { cache: 'no-store' });
      const data = await res.json();
      if (!res.ok || !data.paid || !Array.isArray(data.tickets) || !data.tickets.length) {
        throw new Error(data.error || 'ORDER_PENDING');
      }
      checkout.issuedTickets = data.tickets;
      checkout.activeTicketIdx = 0;
      checkout.emailSent = Boolean(data.emailSent);
      checkout.holderEmail = data.holderEmail || '';
      renderActiveIssuedTicket();
      fetchLiveEvent();
      // Keep session_id in URL so user can reload their ticket safely!
    } catch (err) {
      document.getElementById('sheet-title').textContent = dict.sheet_title;
      document.getElementById('success-msg').textContent = dict.err_order;
    }
  }

  function exportTicketPng() {
    const t = checkout.issuedTickets[checkout.activeTicketIdx];
    if (!t) return;
    const dict = I18N[currentLang];
    const locale = currentLang === 'tr' ? 'tr-TR' : (currentLang === 'de' ? 'de-DE' : 'en-US');
    const tierName = t.tier === 'early_bird' ? dict.tier_early_name : dict.tier_student_name;

    const c = document.createElement('canvas');
    c.width = 900;
    c.height = 1320;
    const ctx = c.getContext('2d');

    const bg = ctx.createLinearGradient(0, 0, 900, 1320);
    bg.addColorStop(0, '#040917');
    bg.addColorStop(0.5, '#07223d');
    bg.addColorStop(1, '#02050c');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 900, 1320);

    const g1 = ctx.createRadialGradient(200, 220, 20, 200, 220, 480);
    g1.addColorStop(0, 'rgba(66, 200, 232, 0.5)');
    g1.addColorStop(1, 'transparent');
    ctx.fillStyle = g1;
    ctx.fillRect(0, 0, 900, 1320);

    const g2 = ctx.createRadialGradient(740, 960, 20, 740, 960, 520);
    g2.addColorStop(0, 'rgba(234, 54, 79, 0.52)');
    g2.addColorStop(1, 'transparent');
    ctx.fillStyle = g2;
    ctx.fillRect(0, 0, 900, 1320);

    ctx.strokeStyle = 'rgba(244, 247, 252, 0.28)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(44, 44, 812, 1232, 46);
    ctx.stroke();

    const drawRest = (logoImg) => {
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(150, 165, 58, 72, 0, 0, Math.PI * 2);
      const aura = ctx.createRadialGradient(150, 155, 8, 150, 165, 76);
      aura.addColorStop(0, 'rgba(220, 245, 255, 0.54)');
      aura.addColorStop(0.65, 'rgba(66, 200, 232, 0.2)');
      aura.addColorStop(1, 'rgba(6, 13, 27, 0.35)');
      ctx.fillStyle = aura;
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.28)';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.clip();
      if (logoImg) ctx.drawImage(logoImg, 96, 94, 108, 146);
      ctx.restore();

      ctx.fillStyle = '#f5f7fb';
      ctx.font = '800 58px sans-serif';
      ctx.fillText('MONO', 236, 168);

      ctx.fillStyle = '#a4ecfc';
      ctx.font = '600 22px monospace';
      ctx.fillText('MONO 01 · GÖTTINGEN', 238, 206);

      ctx.fillStyle = 'rgba(234, 54, 79, 0.9)';
      ctx.beginPath();
      ctx.roundRect(96, 286, 400, 52, 26);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.font = '700 21px monospace';
      ctx.fillText(tierName.toLocaleUpperCase(locale), 124, 320);

      ctx.fillStyle = '#f5f7fb';
      ctx.font = '800 52px sans-serif';
      ctx.fillText('mono01 studentenparty', 96, 445);

      ctx.strokeStyle = 'rgba(255,255,255,0.22)';
      ctx.setLineDash([10, 10]);
      ctx.beginPath();
      ctx.moveTo(96, 515);
      ctx.lineTo(804, 515);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = 'rgba(215, 228, 246, 0.6)';
      ctx.font = '600 20px monospace';
      ctx.fillText(dict.rcpt_name, 96, 580);
      ctx.fillText(dict.rcpt_qty, 96, 700);
      ctx.fillText(dict.rcpt_date, 96, 820);

      ctx.fillStyle = '#ffffff';
      ctx.font = '700 36px monospace';
      ctx.fillText(t.holderName.toLocaleUpperCase(locale), 96, 632);
      ctx.fillText(`${t.ticketIndex}/${t.ticketTotal} · ${formatPrice(t.priceEur)}`, 96, 752);
      ctx.fillText(dict.rcpt_date_val.toLocaleUpperCase(locale), 96, 872);

      ctx.fillStyle = '#a4ecfc';
      ctx.font = '700 28px monospace';
      ctx.fillText(t.code, 96, 1110);
      ctx.fillStyle = 'rgba(215, 228, 246, 0.78)';
      ctx.font = '600 18px monospace';
      ctx.fillText(dict.rcpt_note, 96, 1158);

      // Draw REAL scannable ISO/IEC 18004 QR code (260x260px for instant club door scanning!)
      drawRealQrOnCanvas(ctx, t.qrPayload, 550, 945, 260);

      const link = document.createElement('a');
      link.download = `MONO01-${t.code}.png`;
      link.href = c.toDataURL('image/png');
      link.click();
      showToast(dict.toast_ticket_saved);
    };

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => drawRest(img);
    img.onerror = () => drawRest(null);
    img.src = 'assets/mono-logo.png';
  }

  /* ========================================================================
     8. CONTROLS & LANGUAGE SWITCHER
     ======================================================================== */
  function applyLanguage(lang) {
    currentLang = lang;
    const dict = I18N[lang];
    document.documentElement.lang = lang;
    document.title = dict.page_title;

    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.getAttribute('data-i18n');
      if (dict[key]) el.textContent = dict[key];
    });

    document.querySelectorAll('[data-i18n-ph]').forEach((el) => {
      const key = el.getAttribute('data-i18n-ph');
      if (dict[key]) el.setAttribute('placeholder', dict[key]);
    });

    document.querySelectorAll('.lang-switch button').forEach((b) => {
      b.classList.toggle('is-active', b.getAttribute('data-lang') === lang);
    });

    renderMarquee();
    renderEventCard();
    renderTicketOptions();
    if (checkout.issuedTickets.length) renderActiveIssuedTicket();
  }

  function initControls() {
    document.querySelectorAll('.lang-switch button').forEach((btn) => {
      btn.addEventListener('click', () => applyLanguage(btn.getAttribute('data-lang')));
    });

    const backdrop = document.getElementById('sheet-backdrop');
    document.getElementById('sheet-close').addEventListener('click', closeTicketSheet);
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) closeTicketSheet();
    });
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeTicketSheet();
    });

    document.getElementById('qty-minus').addEventListener('click', () => {
      checkout.qty = Math.max(1, checkout.qty - 1);
      updateCheckoutTotal();
    });

    document.getElementById('qty-plus').addEventListener('click', () => {
      checkout.qty = Math.min(6, checkout.qty + 1);
      updateCheckoutTotal();
    });

    document.getElementById('ticket-prev').addEventListener('click', () => {
      if (!checkout.issuedTickets.length) return;
      checkout.activeTicketIdx = (checkout.activeTicketIdx - 1 + checkout.issuedTickets.length) % checkout.issuedTickets.length;
      renderActiveIssuedTicket();
    });

    document.getElementById('ticket-next').addEventListener('click', () => {
      if (!checkout.issuedTickets.length) return;
      checkout.activeTicketIdx = (checkout.activeTicketIdx + 1) % checkout.issuedTickets.length;
      renderActiveIssuedTicket();
    });

    // Real Stripe Checkout Submit
    document.getElementById('ticket-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      if (checkout.submitting) return;
      const name = document.getElementById('buyer-name').value.trim();
      const email = document.getElementById('buyer-email').value.trim();
      if (!name || !email) return;

      const dict = I18N[currentLang];
      const submitBtn = document.getElementById('buy-submit-btn');
      const errBox = document.getElementById('checkout-error');
      errBox.classList.add('is-hidden');

      checkout.submitting = true;
      submitBtn.disabled = true;
      submitBtn.textContent = dict.buy_loading;

      try {
        const res = await fetch(`${API_BASE}/api/checkout`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name,
            email,
            qty: checkout.qty,
            lang: currentLang
          })
        });
        const data = await res.json();
        if (!res.ok || !data.url) {
          throw new Error(data.detail || data.error || 'CHECKOUT_FAILED');
        }
        window.location.href = data.url;
      } catch (err) {
        errBox.textContent = `${dict.err_checkout} (${err.message})`;
        errBox.classList.remove('is-hidden');
        checkout.submitting = false;
        submitBtn.disabled = false;
        submitBtn.textContent = dict.buy_confirm;
      }
    });

    document.getElementById('download-ticket-btn').addEventListener('click', exportTicketPng);

    // Legal / Impressum / Privacy / Disclaimer Modal
    document.querySelectorAll('[data-legal-tab]').forEach((btn) => {
      btn.addEventListener('click', () => openLegalModal(btn.getAttribute('data-legal-tab')));
    });
    document.querySelectorAll('[data-legal-switch]').forEach((btn) => {
      btn.addEventListener('click', () => renderLegalTab(btn.getAttribute('data-legal-switch')));
    });
    document.getElementById('legal-close').addEventListener('click', closeLegalModal);
    document.getElementById('legal-backdrop').addEventListener('click', (e) => {
      if (e.target.id === 'legal-backdrop') closeLegalModal();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeTicketSheet();
        closeLegalModal();
      }
    });
  }

  /* ========================================================================
     8b. LEGAL / IMPRESSUM / PRIVACY / DISCLAIMER MODAL (EN / DE / TR)
     ======================================================================== */
  let activeLegalTab = 'imprint';

  const LEGAL_DOCS = {
    en: {
      imprint: {
        title: 'Legal Notice (Impressum)',
        html: `
          <h4>Organizer &amp; Operator (§ 5 DDG)</h4>
          <p>MONO Göttingen — Student Event &amp; Party Collective<br/>Göttingen, Germany</p>
          <h4>Contact</h4>
          <p>Email: tickets@monogoe.com<br/>Instagram: @monogoettingen<br/>Website: https://monogoe.com</p>
          <h4>Venue</h4>
          <p>The event venue in Göttingen for mono01 studentenparty will be announced shortly. Venue operations, bar service, and on-site house rules are carried out by the respective venue operator.</p>
          <h4>Dispute Resolution</h4>
          <p>We are neither willing nor obliged to participate in dispute resolution proceedings before a consumer arbitration board.</p>
        `
      },
      privacy: {
        title: 'Privacy Policy (GDPR)',
        html: `
          <h4>Data We Process</h4>
          <p>When you buy a ticket, we process only the name, email address, ticket quantity, and check-in status required to issue your single-use QR ticket and verify admission at the door (Art. 6(1)(b) GDPR).</p>
          <h4>Payment &amp; Delivery Providers</h4>
          <p>Payments are processed securely by Stripe Payments Europe Ltd. (Ireland). We never see or store your card or bank details. Ticket emails are sent via Resend Inc. Ticket records are stored on Google Cloud Firestore in Frankfurt, Germany (europe-west3, EU).</p>
          <h4>Retention &amp; Your Rights</h4>
          <p>Ticket records are deleted once statutory retention periods expire. You have the right to access, rectify, or erase your personal data at any time by emailing tickets@monogoe.com.</p>
        `
      },
      disclaimer: {
        title: 'Disclaimer & Ticket Terms',
        html: `
          <h4>Liability Disclaimer</h4>
          <p>Attendance at MONO events is at the guest's own risk and responsibility. MONO assumes no liability for lost, stolen, or damaged personal items (such as coats, bags, or phones) or for slight negligence. Statutory liability for intent, gross negligence, or injury to life, body, or health remains unaffected under German law.</p>
          <h4>Admission &amp; House Rules</h4>
          <p>Entry is strictly 18+ with valid photo ID (and student ID where applicable). The respective venue and security staff retain full house rights (Hausrecht) and may deny entry to visibly intoxicated or disruptive guests without refund.</p>
          <h4>Tickets &amp; Cancellation</h4>
          <p>Each QR code is valid for a single entry and must not be shared publicly. Under § 312g Abs. 2 Nr. 9 BGB, there is no statutory 14-day right of withdrawal for dated event tickets. If an event is canceled by the organizer, the ticket price will be refunded via Stripe.</p>
          <h4>External Links &amp; Content</h4>
          <p>Despite careful review, we assume no liability for the content of external links (such as Instagram or payment providers). Lineup, schedule, or venue adjustments may occur for organizational reasons.</p>
        `
      }
    },
    de: {
      imprint: {
        title: 'Impressum',
        html: `
          <h4>Angaben gemäß § 5 DDG</h4>
          <p>MONO Göttingen — Studierenden-Party- &amp; Event-Kollektiv<br/>Göttingen, Deutschland</p>
          <h4>Kontakt</h4>
          <p>E-Mail: tickets@monogoe.com<br/>Instagram: @monogoettingen<br/>Website: https://monogoe.com</p>
          <h4>Veranstaltungsort</h4>
          <p>Die Location in Göttingen für mono01 studentenparty wird in Kürze bekannt gegeben. Der Club- und Barbetrieb sowie das Hausrecht vor Ort liegen beim jeweiligen Veranstaltungsbetrieb.</p>
          <h4>Verbraucherstreitbeilegung</h4>
          <p>Wir sind nicht bereit oder verpflichtet, an Streitbeilegungsverfahren vor einer Verbraucherschlichtungsstelle teilzunehmen.</p>
        `
      },
      privacy: {
        title: 'Datenschutzerklärung (DSGVO)',
        html: `
          <h4>Erhobene Daten</h4>
          <p>Beim Ticketkauf verarbeiten wir ausschließlich Name, E-Mail-Adresse, Ticketanzahl und Einlassstatus zur Erstellung deines einmaligen QR-Tickets und zur Einlasskontrolle (Art. 6 Abs. 1 lit. b DSGVO).</p>
          <h4>Zahlung, E-Mail &amp; Hosting</h4>
          <p>Die Zahlungsabwicklung erfolgt über Stripe Payments Europe Ltd. (Irland); Zahlungsdaten werden von uns nicht gespeichert. Der Ticketversand erfolgt per Resend Inc. Ticketdaten werden in Google Cloud Firestore in Frankfurt am Main (europe-west3, EU) gespeichert.</p>
          <h4>Speicherdauer &amp; Rechte</h4>
          <p>Daten werden nach Ablauf gesetzlicher Aufbewahrungsfristen gelöscht. Auskunft, Berichtigung oder Löschung kannst du jederzeit per E-Mail an tickets@monogoe.com anfordern.</p>
        `
      },
      disclaimer: {
        title: 'Haftungsausschluss & Ticketbedingungen',
        html: `
          <h4>Haftungsausschluss</h4>
          <p>Die Teilnahme an MONO-Veranstaltungen erfolgt auf eigene Verantwortung. Für verlorene, gestohlene oder beschädigte persönliche Gegenstände sowie für einfache Fahrlässigkeit wird keine Haftung übernommen. Die gesetzliche Haftung bei Vorsatz, grober Fahrlässigkeit sowie bei Verletzung von Leben, Körper oder Gesundheit bleibt unberührt.</p>
          <h4>Einlass &amp; Hausrecht</h4>
          <p>Einlass ausschließlich ab 18 Jahren mit gültigem Lichtbildausweis (sowie ggf. Studierendenausweis). Das Hausrecht liegt beim jeweiligen Veranstaltungsort und dem Sicherheitspersonal; stark alkoholisierten oder störenden Personen kann der Einlass ohne Erstattungsanspruch verweigert werden.</p>
          <h4>Tickets &amp; Ausschluss des Widerrufsrechts</h4>
          <p>Jeder QR-Code gilt nur für einen einmaligen Einlass und darf nicht öffentlich geteilt werden. Gemäß § 312g Abs. 2 Nr. 9 BGB besteht bei termingebundenen Veranstaltungstickets kein 14-tägiges Widerrufsrecht. Bei Absage der Veranstaltung durch den Veranstalter wird der Ticketpreis über Stripe erstattet.</p>
          <h4>Haftung für Inhalte &amp; externe Links</h4>
          <p>Für Inhalte verlinkter externer Websites (z. B. Instagram oder Zahlungsdienstleister) übernehmen wir keine Haftung. Kurzfristige organisatorische Änderungen bleiben vorbehalten.</p>
        `
      }
    },
    tr: {
      imprint: {
        title: 'Künye (Impressum)',
        html: `
          <h4>Organizatör (§ 5 DDG)</h4>
          <p>MONO Göttingen — Öğrenci Parti ve Etkinlik Kolektifi<br/>Göttingen, Almanya</p>
          <h4>İletişim</h4>
          <p>E-posta: tickets@monogoe.com<br/>Instagram: @monogoettingen<br/>Web: https://monogoe.com</p>
          <h4>Etkinlik Mekanı</h4>
          <p>mono01 studentenparty mekanı Göttingen içinde yakında duyurulacaktır. Mekan işletmesi, bar servisi ve kapı/mekan kuralları (Hausrecht) ilgili mekan işletmesi tarafından yürütülür.</p>
        `
      },
      privacy: {
        title: 'Gizlilik Politikası (DSGVO)',
        html: `
          <h4>İşlenen Veriler</h4>
          <p>Bilet alımında yalnızca tek kullanımlık QR biletini oluşturmak ve kapıda doğrulamak için gereken ad-soyad, e-posta, bilet adedi ve giriş durumu işlenir (DSGVO Mad. 6/1-b).</p>
          <h4>Ödeme ve Altyapı Sağlayıcıları</h4>
          <p>Ödemeler Stripe Payments Europe Ltd. (İrlanda) üzerinden güvenle alınır; kart bilgilerin tarafımızca görülmez ve saklanmaz. Bilet e-postaları Resend üzerinden gönderilir, bilet kayıtları Google Cloud Firestore Frankfurt (europe-west3, AB) sunucularında tutulur.</p>
          <h4>Hakların</h4>
          <p>Kişisel verilerine erişim veya silinmesi talebin için dilediğin zaman tickets@monogoe.com adresine yazabilirsin.</p>
        `
      },
      disclaimer: {
        title: 'Sorumluluk Reddi & Bilet Şartları',
        html: `
          <h4>Sorumluluk Reddi (Haftungsausschluss)</h4>
          <p>MONO etkinliklerine katılım misafirin kendi sorumluluğundadır. Etkinlik sırasında kaybolan, çalınan veya hasar gören kişisel eşyalardan (mont, çanta, telefon vb.) ve hafif ihmal kaynaklı durumlardan organizatör sorumlu tutulamaz. Alman yasaları gereği kasıt, ağır ihmal ve can/sağlık zararına ilişkin yasal sorumluluklar saklıdır.</p>
          <h4>Giriş ve Mekan Kuralları (18+)</h4>
          <p>Giriş yalnızca 18 yaş ve üzeri için geçerli kimlik (ve öğrenci tarifesinde öğrenci kimliği) ile yapılır. Mekan kuralları (Hausrecht) etkinlik mekanı ve güvenlik ekibine aittir; aşırı alkollü veya düzeni bozan kişilerin girişi ücret iadesiz reddedilebilir.</p>
          <h4>Bilet ve İptal Koşulları</h4>
          <p>Her QR kod yalnızca tek giriş için geçerlidir, başkasıyla paylaşılmamalıdır. Alman Medeni Kanunu (§ 312g Abs. 2 Nr. 9 BGB) gereği belirli tarihli etkinlik biletlerinde 14 günlük cayma hakkı bulunmaz. Etkinlik organizatör tarafından iptal edilirse bilet bedeli Stripe üzerinden iade edilir.</p>
          <h4>Dış Bağlantılar</h4>
          <p>Instagram ve ödeme sağlayıcıları gibi dış bağlantıların içeriğinden sorumluluk kabul edilmez; programda zorunlu organizasyonel değişiklik yapılabilir.</p>
        `
      }
    }
  };

  function renderLegalTab(tab) {
    activeLegalTab = LEGAL_DOCS[currentLang][tab] ? tab : 'imprint';
    const doc = LEGAL_DOCS[currentLang][activeLegalTab];
    document.getElementById('legal-title').textContent = doc.title;
    document.getElementById('legal-body').innerHTML = doc.html;
    document.querySelectorAll('[data-legal-switch]').forEach((btn) => {
      btn.classList.toggle('is-active', btn.getAttribute('data-legal-switch') === activeLegalTab);
    });
  }

  function openLegalModal(tab) {
    renderLegalTab(tab || 'imprint');
    document.getElementById('legal-backdrop').classList.add('is-open');
    document.body.classList.add('no-scroll');
  }

  function closeLegalModal() {
    document.getElementById('legal-backdrop').classList.remove('is-open');
    if (!document.getElementById('sheet-backdrop').classList.contains('is-open')) {
      document.body.classList.remove('no-scroll');
    }
  }

  /* ========================================================================
     9. BOOTSTRAP
     ======================================================================== */
  document.addEventListener('DOMContentLoaded', () => {
    applyLanguage('en');
    initControls();
    initScrollChoreography();
    runPreloader();
    fetchLiveEvent();
    handleReturnFromStripe();
  });
})();
