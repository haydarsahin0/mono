/**
 * MONO // GÖTTINGEN — Minimal High-Impact Controller
 * Pure, distraction-free flow: Living WebGL Rave Hero -> Single Upcoming Event -> Ticket Purchase.
 * Natural, fluent, native-level EN / DE / TR localization with zero untranslated leaks.
 */

(function () {
  'use strict';

  /* ========================================================================
     1. NATURAL, IDIOMATIC TRILINGUAL DICTIONARY (EN / DE / TR)
     ======================================================================== */
  const I18N = {
    en: {
      page_title: 'MONO // Göttingen',
      fx_prefix: 'BG //',
      fx_modes: ['SILK', 'PULSE', 'HEAT', 'ENERGY'],
      sound_off: 'SOUND',
      hero_hold: 'HOLD LOGO FOR BASS DROP',
      hero_charging: 'BUILDING BASS...',
      hero_dropped: 'BASS DROPPED',
      hero_tag: 'Student nights in Göttingen. Our first party is coming very soon.',
      hero_cta: 'Tickets & Event',
      hero_foot_left: 'MONO 01 // GÖTTINGEN',
      hero_foot_right: 'Upcoming Event ↓',
      marquee: [
        'MONO GÖTTINGEN',
        'FIRST PARTY COMING SOON',
        'STUDENT NIGHTS',
        'PURE MUSIC · NO FLASH',
        'GÖTTINGEN AFTER DARK',
        'LIMITED TICKETS'
      ],
      ev_eyebrow: 'UPCOMING EVENT',
      ev_heading: 'Our First Party Is Coming Soon.',
      ev: {
        vol: 'MONO 01',
        status: 'COMING SOON',
        dateBadge: 'DATE SOON',
        bpm: '130 — 140 BPM',
        kicker: 'FIRST EDITION · GÖTTINGEN',
        title: 'OPENING NIGHT',
        desc: 'Our very first student party in Göttingen. Heavy club sound, immersive lights, and an unforgettable night.',
        when_k: 'DATE',
        when_v: 'Coming very soon',
        where_k: 'LOCATION',
        where_v: 'Göttingen',
        entry_k: 'ENTRY',
        entry_v: '18+ · Student ID',
        music_k: 'MUSIC',
        music_v: 'Techno · House · Groove',
        price_from: 'TICKETS FROM',
        price_val: '€8',
        buy_btn: 'Buy Ticket'
      },
      sheet_eyebrow: 'MONO 01 · GÖTTINGEN',
      sheet_title: 'Buy Tickets',
      sheet_done_title: 'Ticket Ready',
      tiers: [
        { id: 'early', name: 'Early Bird', sub: 'Limited first release · 18+ Student ID', price: 8 },
        { id: 'student', name: 'Student Ticket', sub: 'Standard student entry · 18+ Student ID', price: 10 },
        { id: 'regular', name: 'Regular Ticket', sub: 'General entry · 18+', price: 14 }
      ],
      qty_label: 'Quantity',
      buyer_name: 'Full Name',
      buyer_name_ph: 'Alex Müller',
      buyer_email: 'Email',
      buyer_email_ph: 'name@stud.uni-goettingen.de',
      total_label: 'Total',
      buy_confirm: 'Get Ticket',
      success_msg: 'Your ticket is ready! Save it to your phone — we will also email you as soon as the exact date and doors open.',
      rcpt_name: 'NAME',
      rcpt_qty: 'TICKETS',
      rcpt_date: 'DATE',
      rcpt_date_val: 'Coming soon',
      rcpt_code: 'TICKET CODE',
      rcpt_note: '18+ · GÖTTINGEN · MONO 01',
      btn_save_ticket: 'Download Ticket (PNG)',
      toast_fx: 'BACKGROUND:',
      toast_sound_on: 'SOUND ON',
      toast_sound_off: 'SOUND OFF',
      toast_ticket_saved: 'TICKET DOWNLOADED'
    },

    de: {
      page_title: 'MONO // Göttingen',
      fx_prefix: 'OPTIK //',
      fx_modes: ['SEIDE', 'PULS', 'GLÜHEN', 'ENERGIE'],
      sound_off: 'TON',
      hero_hold: 'LOGO FÜR BASS-EFFEKT HALTEN',
      hero_charging: 'BASS BAUT SICH AUF...',
      hero_dropped: 'BASS AUSGELÖST',
      hero_tag: 'Studierenden-Partys in Göttingen. Unsere erste Party kommt sehr bald.',
      hero_cta: 'Event & Tickets',
      hero_foot_left: 'MONO 01 // GÖTTINGEN',
      hero_foot_right: 'Nächstes Event ↓',
      marquee: [
        'MONO GÖTTINGEN',
        'ERSTE PARTY KOMMT BALD',
        'STUDIERENDEN-NÄCHTE',
        'PURE MUSIK · KEIN BLITZLICHT',
        'GÖTTINGEN BEI NACHT',
        'LIMITIERTE TICKETS'
      ],
      ev_eyebrow: 'NÄCHSTES EVENT',
      ev_heading: 'Unsere erste Party kommt bald.',
      ev: {
        vol: 'MONO 01',
        status: 'SEHR BALD',
        dateBadge: 'DATUM BALD',
        bpm: '130 — 140 BPM',
        kicker: 'ERSTE AUSGABE · GÖTTINGEN',
        title: 'ERÖFFNUNGSNACHT',
        desc: 'Unsere allererste Studierenden-Party in Göttingen. Druckvoller Club-Sound, starkes Licht und eine unvergessliche Nacht.',
        when_k: 'DATUM',
        when_v: 'Sehr bald',
        where_k: 'ORT',
        where_v: 'Göttingen',
        entry_k: 'EINLASS',
        entry_v: 'Ab 18 · Studi-Ausweis',
        music_k: 'MUSIK',
        music_v: 'Techno · House · Groove',
        price_from: 'TICKETS AB',
        price_val: '8 €',
        buy_btn: 'Ticket kaufen'
      },
      sheet_eyebrow: 'MONO 01 · GÖTTINGEN',
      sheet_title: 'Tickets kaufen',
      sheet_done_title: 'Ticket bereit',
      tiers: [
        { id: 'early', name: 'Frühbucher', sub: 'Begrenztes erstes Kontingent · Ab 18 mit Studi-Ausweis', price: 8 },
        { id: 'student', name: 'Studierenden-Ticket', sub: 'Regulärer Studi-Eintritt · Ab 18 mit Studi-Ausweis', price: 10 },
        { id: 'regular', name: 'Reguläres Ticket', sub: 'Allgemeiner Eintritt · Ab 18', price: 14 }
      ],
      qty_label: 'Anzahl',
      buyer_name: 'Vollständiger Name',
      buyer_name_ph: 'Lena Weber',
      buyer_email: 'E-Mail-Adresse',
      buyer_email_ph: 'name@stud.uni-goettingen.de',
      total_label: 'Gesamt',
      buy_confirm: 'Ticket sichern',
      success_msg: 'Dein Ticket ist fertig! Speichere es direkt auf deinem Handy – wir informieren dich per E-Mail, sobald Datum und Ort feststehen.',
      rcpt_name: 'NAME',
      rcpt_qty: 'TICKETS',
      rcpt_date: 'DATUM',
      rcpt_date_val: 'Sehr bald',
      rcpt_code: 'TICKET-CODE',
      rcpt_note: 'AB 18 · GÖTTINGEN · MONO 01',
      btn_save_ticket: 'Ticket speichern (PNG)',
      toast_fx: 'HINTERGRUND:',
      toast_sound_on: 'TON AN',
      toast_sound_off: 'TON AUS',
      toast_ticket_saved: 'TICKET GESPEICHERT'
    },

    tr: {
      page_title: 'MONO // Göttingen',
      fx_prefix: 'EFEKT //',
      fx_modes: ['İPEK', 'NABIZ', 'KOR', 'ENERJİ'],
      sound_off: 'SES',
      hero_hold: 'BAS EFEKTİ İÇİN LOGOYA BASILI TUT',
      hero_charging: 'BAS YÜKLENİYOR...',
      hero_dropped: 'BAS PATLADI',
      hero_tag: 'Göttingen’de öğrenci geceleri. İlk partimiz çok yakında.',
      hero_cta: 'Etkinlik ve Bilet',
      hero_foot_left: 'MONO 01 // GÖTTİNGEN',
      hero_foot_right: 'Yaklaşan Etkinlik ↓',
      marquee: [
        'MONO GÖTTİNGEN',
        'İLK PARTİMİZ ÇOK YAKINDA',
        'ÖĞRENCİ GECELERİ',
        'SAF MÜZİK · FLAŞSIZ ALAN',
        'GECE YARISI GÖTTİNGEN',
        'SINIRLI BİLET'
      ],
      ev_eyebrow: 'YAKLAŞAN ETKİNLİK',
      ev_heading: 'İlk Partimiz Çok Yakında.',
      ev: {
        vol: 'MONO 01',
        status: 'ÇOK YAKINDA',
        dateBadge: 'TARİH YAKINDA',
        bpm: '130 — 140 BPM',
        kicker: 'İLK GECE · GÖTTİNGEN',
        title: 'AÇILIŞ GECESİ',
        desc: 'Göttingen’deki ilk öğrenci partimiz. Güçlü ses sistemi, etkileyici ışık atmosferi ve sabaha kadar kesintisiz müzik.',
        when_k: 'TARİH',
        when_v: 'Çok yakında',
        where_k: 'KONUM',
        where_v: 'Göttingen',
        entry_k: 'GİRİŞ',
        entry_v: '18+ · Öğrenci Kimliği',
        music_k: 'MÜZİK',
        music_v: 'Techno · House · Groove',
        price_from: 'BİLETLER',
        price_val: '8 €’dan',
        buy_btn: 'Bilet Al'
      },
      sheet_eyebrow: 'MONO 01 · GÖTTİNGEN',
      sheet_title: 'Bilet Al',
      sheet_done_title: 'Biletin Hazır',
      tiers: [
        { id: 'early', name: 'Erken Dönem', sub: 'Sınırlı ilk dönem · 18+ Öğrenci Kimliği', price: 8 },
        { id: 'student', name: 'Öğrenci Bileti', sub: 'Standart öğrenci girişi · 18+ Öğrenci Kimliği', price: 10 },
        { id: 'regular', name: 'Genel Giriş', sub: 'Genel katılım · 18+', price: 14 }
      ],
      qty_label: 'Adet',
      buyer_name: 'Ad Soyad',
      buyer_name_ph: 'Haydar Şahin',
      buyer_email: 'E-posta',
      buyer_email_ph: 'isim@stud.uni-goettingen.de',
      total_label: 'Toplam',
      buy_confirm: 'Bileti Al',
      success_msg: 'Biletin hazır! Telefonuna kaydedebilirsin — kesin tarih ve mekan açıklandığında e-posta ile de haber vereceğiz.',
      rcpt_name: 'AD SOYAD',
      rcpt_qty: 'BİLET',
      rcpt_date: 'TARİH',
      rcpt_date_val: 'Çok yakında',
      rcpt_code: 'BİLET KODU',
      rcpt_note: '18+ · GÖTTİNGEN · MONO 01',
      btn_save_ticket: 'Bileti İndir (PNG)',
      toast_fx: 'ARKA PLAN:',
      toast_sound_on: 'SES AÇIK',
      toast_sound_off: 'SES KAPALI',
      toast_ticket_saved: 'BİLET İNDİRİLDİ'
    }
  };

  /* ========================================================================
     2. STATE & ENGINES
     ======================================================================== */
  let currentLang = 'en';
  let currentFxMode = 0;

  const checkout = {
    tierIdx: 0,
    qty: 1,
    lastTicket: null
  };

  const canvas = document.getElementById('rave-canvas');
  const shader = new window.MonoShaderEngine(canvas);
  const audio = new window.MonoAudioEngine();

  /* ========================================================================
     3. HELPERS
     ======================================================================== */
  const toastEl = document.getElementById('toast');
  let toastTimer = null;
  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('is-show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('is-show'), 2100);
  }

  function formatPrice(amount) {
    return currentLang === 'en' ? `€${amount}` : `${amount} €`;
  }

  function hashCode(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function buildQrSvg(seedStr) {
    const size = 9;
    let h = hashCode(seedStr);
    const cells = [];
    const isFinder = (r, c) =>
      (r < 3 && c < 3) || (r < 3 && c >= size - 3) || (r >= size - 3 && c < 3);

    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        let on = false;
        if (isFinder(r, c)) {
          const lr = r < 3 ? r : r - (size - 3);
          const lc = c < 3 ? c : c - (size - 3);
          on = !(lr === 1 && lc === 1);
        } else {
          h = (Math.imul(h, 1664525) + 1013904223) >>> 0;
          on = (h & 3) !== 0;
        }
        if (on) {
          cells.push(`<rect x="${c * 10}" y="${r * 10}" width="8.6" height="8.6" rx="1.2" fill="#03060e"/>`);
        }
      }
    }
    return `<svg viewBox="0 0 ${size * 10} ${size * 10}" xmlns="http://www.w3.org/2000/svg">${cells.join('')}</svg>`;
  }

  /* ========================================================================
     4. PRELOADER & AUDIO-SHADER LOOP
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

  function startAudioVisualLoop() {
    const loop = () => {
      shader.setBass(audio.tickBass());
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }

  /* ========================================================================
     5. INTERACTIVE TRANSPARENT MONO LOGO PORTAL
     ======================================================================== */
  function initHeroPortal() {
    const portal = document.getElementById('hero-portal');
    const card = document.getElementById('hero-portal-card');
    const chargeCircle = document.getElementById('portal-charge');
    const hintEl = document.getElementById('portal-hint');
    const flashEl = document.getElementById('drop-flash');
    if (!portal || !card) return;

    const circumference = 640;
    let holding = false;
    let holdStart = 0;
    let holdRaf = null;

    portal.addEventListener('pointermove', (e) => {
      const r = portal.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      if (!holding) {
        card.style.transform = `rotateY(${x * 20}deg) rotateX(${-y * 20}deg) scale(1.02)`;
      }
    });

    portal.addEventListener('pointerleave', () => {
      if (!holding) card.style.transform = '';
    });

    const triggerDrop = (autoAudio) => {
      const rect = portal.getBoundingClientRect();
      const nx = (rect.left + rect.width / 2) / window.innerWidth;
      const ny = 1 - (rect.top + rect.height / 2) / window.innerHeight;
      shader.triggerShockwave(nx, ny);

      if (flashEl) {
        flashEl.classList.add('is-active');
        setTimeout(() => flashEl.classList.remove('is-active'), 110);
      }
      if (navigator.vibrate) navigator.vibrate([30, 40, 80]);
      if (hintEl) hintEl.textContent = I18N[currentLang].hero_dropped;
      setTimeout(() => {
        if (hintEl) hintEl.textContent = I18N[currentLang].hero_hold;
      }, 1500);

      if (autoAudio && !audio.isPlaying) {
        audio.start();
        syncSoundButton();
      }
    };

    const updateHold = () => {
      if (!holding) return;
      const progress = Math.min(1, (performance.now() - holdStart) / 1100);
      shader.setHold(progress);
      if (chargeCircle) {
        chargeCircle.style.strokeDashoffset = String(circumference * (1 - progress));
      }
      if (progress >= 1) {
        releaseHold(true);
        return;
      }
      holdRaf = requestAnimationFrame(updateHold);
    };

    const startHold = (e) => {
      e.preventDefault();
      holding = true;
      holdStart = performance.now();
      portal.classList.add('is-holding');
      if (hintEl) hintEl.textContent = I18N[currentLang].hero_charging;
      audio.startRiser();
      holdRaf = requestAnimationFrame(updateHold);
    };

    const releaseHold = (autoDropped = false) => {
      if (!holding) return;
      holding = false;
      cancelAnimationFrame(holdRaf);
      const elapsed = performance.now() - holdStart;
      const triggered = autoDropped || elapsed > 360;

      portal.classList.remove('is-holding');
      card.style.transform = '';
      shader.setHold(0);
      if (chargeCircle) chargeCircle.style.strokeDashoffset = String(circumference);
      audio.stopRiser(triggered);

      if (triggered) {
        triggerDrop(autoDropped);
      } else {
        if (hintEl) hintEl.textContent = I18N[currentLang].hero_hold;
      }
    };

    portal.addEventListener('pointerdown', startHold);
    portal.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        audio.init();
        audio.stopRiser(true);
        triggerDrop(false);
      }
    });
    window.addEventListener('pointerup', () => releaseHold(false));
    window.addEventListener('pointercancel', () => releaseHold(false));
  }

  /* ========================================================================
     6. MARQUEE & SCROLL CHOREOGRAPHY
     ======================================================================== */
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
     7. SINGLE UPCOMING EVENT CARD + TICKET CHECKOUT MODAL
     ======================================================================== */
  function renderEventCard() {
    const wrap = document.getElementById('featured-event-wrap');
    if (!wrap) return;
    const ev = I18N[currentLang].ev;

    wrap.innerHTML = `
      <article class="featured-event">
        <div class="featured-event__media">
          <img class="featured-event__img" src="assets/event-thermal.jpg" alt="MONO 01 — ${ev.title}" />
          <div class="featured-event__scrim"></div>
          <div class="featured-event__top">
            <span class="event-vol">${ev.vol}</span>
            <span class="event-status">${ev.status}</span>
          </div>
          <div class="featured-event__overlay-foot">
            <span class="event-date">${ev.dateBadge}</span>
            <span class="event-bpm">${ev.bpm}</span>
          </div>
        </div>

        <div class="featured-event__body">
          <div class="featured-event__heading">
            <span class="featured-event__kicker">${ev.kicker}</span>
            <h3 class="featured-event__title">${ev.title}</h3>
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
              <span class="spec-cell__k">${ev.music_k}</span>
              <span class="spec-cell__v">${ev.music_v}</span>
            </div>
          </div>

          <div class="featured-event__cta-row">
            <div class="featured-event__price-block">
              <span class="featured-event__price-label">${ev.price_from}</span>
              <span class="featured-event__price">${ev.price_val}</span>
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
    const tiers = I18N[currentLang].tiers;

    wrap.innerHTML = tiers.map((t, idx) => `
      <button type="button" class="ticket-option ${checkout.tierIdx === idx ? 'is-selected' : ''}" data-tier-idx="${idx}">
        <div>
          <div class="ticket-option__name">${t.name}</div>
          <div class="ticket-option__sub">${t.sub}</div>
        </div>
        <span class="ticket-option__price">${formatPrice(t.price)}</span>
      </button>
    `).join('');

    wrap.querySelectorAll('.ticket-option').forEach((btn) => {
      btn.addEventListener('click', () => {
        checkout.tierIdx = Number(btn.getAttribute('data-tier-idx'));
        renderTicketOptions();
        updateCheckoutTotal();
      });
    });

    updateCheckoutTotal();
  }

  function updateCheckoutTotal() {
    const tier = I18N[currentLang].tiers[checkout.tierIdx] || I18N[currentLang].tiers[0];
    document.getElementById('qty-val').textContent = String(checkout.qty);
    document.getElementById('checkout-total').textContent = formatPrice(tier.price * checkout.qty);
  }

  function openTicketSheet() {
    const dict = I18N[currentLang];
    document.getElementById('sheet-eyebrow').textContent = dict.sheet_eyebrow;
    document.getElementById('sheet-title').textContent = dict.sheet_title;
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

  function exportTicketPng() {
    const t = checkout.lastTicket;
    if (!t) return;
    const dict = I18N[currentLang];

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
      ctx.fillText('GÖTTINGEN // 51.5413° N', 238, 206);

      ctx.fillStyle = 'rgba(234, 54, 79, 0.9)';
      ctx.beginPath();
      ctx.roundRect(96, 290, 340, 52, 26);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.font = '700 22px monospace';
      const locale = currentLang === 'tr' ? 'tr-TR' : (currentLang === 'de' ? 'de-DE' : 'en-US');
      ctx.fillText(t.tierName.toLocaleUpperCase(locale), 124, 324);

      ctx.fillStyle = '#f5f7fb';
      ctx.font = '800 62px sans-serif';
      ctx.fillText(dict.ev.vol, 96, 445);
      ctx.fillText(dict.ev.title, 96, 520);

      ctx.strokeStyle = 'rgba(255,255,255,0.22)';
      ctx.setLineDash([10, 10]);
      ctx.beginPath();
      ctx.moveTo(96, 585);
      ctx.lineTo(804, 585);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = 'rgba(215, 228, 246, 0.6)';
      ctx.font = '600 20px monospace';
      ctx.fillText(dict.rcpt_name, 96, 650);
      ctx.fillText(dict.rcpt_qty, 96, 780);
      ctx.fillText(dict.rcpt_date, 96, 910);

      ctx.fillStyle = '#ffffff';
      ctx.font = '700 38px monospace';
      ctx.fillText(t.holder.toLocaleUpperCase(locale), 96, 704);
      ctx.fillText(`${t.qty} × ${formatPrice(t.unitPrice)} (${formatPrice(t.total)})`, 96, 834);
      ctx.fillText(dict.rcpt_date_val.toLocaleUpperCase(locale), 96, 964);

      ctx.fillStyle = '#a4ecfc';
      ctx.font = '700 28px monospace';
      ctx.fillText(t.code, 96, 1130);
      ctx.fillStyle = 'rgba(215, 228, 246, 0.65)';
      ctx.font = '600 19px monospace';
      ctx.fillText(dict.rcpt_note, 96, 1178);

      ctx.fillStyle = '#f5f7fb';
      ctx.beginPath();
      ctx.roundRect(654, 1044, 150, 150, 16);
      ctx.fill();

      let h = hashCode(t.code);
      const cell = 14;
      for (let r = 0; r < 9; r++) {
        for (let col = 0; col < 9; col++) {
          const isF = (r < 3 && col < 3) || (r < 3 && col >= 6) || (r >= 6 && col < 3);
          let on = false;
          if (isF) {
            const lr = r < 3 ? r : r - 6;
            const lc = col < 3 ? col : col - 6;
            on = !(lr === 1 && lc === 1);
          } else {
            h = (Math.imul(h, 1664525) + 1013904223) >>> 0;
            on = (h & 3) !== 0;
          }
          if (on) {
            ctx.fillStyle = '#03060e';
            ctx.fillRect(666 + col * cell, 1056 + r * cell, 12, 12);
          }
        }
      }

      const link = document.createElement('a');
      link.download = `MONO-01-TICKET-${t.code}.png`;
      link.href = c.toDataURL('image/png');
      link.click();
      showToast(dict.toast_ticket_saved);
      shader.triggerShockwave(0.5, 0.5);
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
  function syncSoundButton() {
    const btn = document.getElementById('sound-toggle');
    const lbl = document.getElementById('sound-label');
    if (!btn) return;
    btn.classList.toggle('is-playing', audio.isPlaying);
    if (lbl) lbl.textContent = audio.isPlaying ? `${audio.bpm} BPM` : I18N[currentLang].sound_off;
  }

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

    const fxLabel = document.getElementById('fx-mode-label');
    if (fxLabel) fxLabel.textContent = dict.fx_modes[currentFxMode];

    syncSoundButton();
    renderMarquee();
    renderEventCard();
    renderTicketOptions();
  }

  function initControls() {
    document.querySelectorAll('.lang-switch button').forEach((btn) => {
      btn.addEventListener('click', () => applyLanguage(btn.getAttribute('data-lang')));
    });

    document.getElementById('sound-toggle').addEventListener('click', () => {
      const playing = audio.toggle();
      syncSoundButton();
      showToast(playing ? I18N[currentLang].toast_sound_on : I18N[currentLang].toast_sound_off);
    });

    document.getElementById('fx-toggle').addEventListener('click', () => {
      currentFxMode = (currentFxMode + 1) % 4;
      shader.setMode(currentFxMode);
      shader.triggerShockwave(0.5, 0.3);
      const name = I18N[currentLang].fx_modes[currentFxMode];
      document.getElementById('fx-mode-label').textContent = name;
      showToast(`${I18N[currentLang].toast_fx} ${name}`);
    });

    // Ticket modal controls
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

    document.getElementById('ticket-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('buyer-name').value.trim();
      const email = document.getElementById('buyer-email').value.trim();
      if (!name || !email) return;

      const dict = I18N[currentLang];
      const tier = dict.tiers[checkout.tierIdx] || dict.tiers[0];
      const total = tier.price * checkout.qty;
      const hex = hashCode(`${name}-${email}-${Date.now()}`).toString(16).toUpperCase().slice(0, 4).padStart(4, '0');
      const code = `MNO-01-${hex}`;

      checkout.lastTicket = {
        holder: name,
        email,
        tierName: tier.name,
        qty: checkout.qty,
        unitPrice: tier.price,
        total,
        code
      };

      const locale = currentLang === 'tr' ? 'tr-TR' : (currentLang === 'de' ? 'de-DE' : 'en-US');
      document.getElementById('sheet-title').textContent = dict.sheet_done_title;
      document.getElementById('success-msg').textContent = dict.success_msg;
      document.getElementById('receipt-tier').textContent = tier.name.toLocaleUpperCase(locale);
      document.getElementById('receipt-name').textContent = name;
      document.getElementById('receipt-qty').textContent = `${checkout.qty} × ${formatPrice(tier.price)}`;
      document.getElementById('receipt-date').textContent = dict.rcpt_date_val;
      document.getElementById('receipt-code').textContent = code;
      document.getElementById('receipt-note').textContent = dict.rcpt_note;
      document.getElementById('receipt-qr').innerHTML = buildQrSvg(code);

      document.getElementById('ticket-form').reset();
      checkout.qty = 1;
      document.getElementById('ticket-form').classList.add('is-hidden');
      document.getElementById('ticket-success').classList.remove('is-hidden');
      shader.triggerShockwave(0.5, 0.5);
    });

    document.getElementById('download-ticket-btn').addEventListener('click', exportTicketPng);
  }

  /* ========================================================================
     9. BOOTSTRAP
     ======================================================================== */
  document.addEventListener('DOMContentLoaded', () => {
    applyLanguage('en');
    initControls();
    initHeroPortal();
    initScrollChoreography();
    startAudioVisualLoop();
    runPreloader();
  });
})();
