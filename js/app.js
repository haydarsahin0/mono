/**
 * MONO // GÖTTINGEN — Interactive Kinetic Controller
 * Handles preloader shutters, trilingual EN/DE/TR switching, Hold-to-Drop portal,
 * velocity-reactive marquee, scroll-lit manifesto, swipeable event deck + bottom sheet,
 * live audio-synced resident lineup, and Holographic MONO Pass PNG generator.
 */

(function () {
  'use strict';

  /* ========================================================================
     1. TRILINGUAL DICTIONARY (EN / DE / TR)
     ======================================================================== */
  const I18N = {
    en: {
      nav_nights: 'Nights',
      nav_code: 'Code',
      nav_sound: 'Sound',
      nav_pass: 'Pass',
      nav_signal: 'Signal',
      dock_pulse: 'Pulse',
      dock_nights: 'Nights',
      dock_sound: 'Sound',
      dock_pass: 'Pass',
      hero_tag: 'Göttingen student rave collective. Industrial sound architecture, secret spaces, zero compromise.',
      hero_hold: 'HOLD EMBLEM FOR DROP',
      hero_charging: 'CHARGING DROP...',
      hero_dropped: 'FREQUENCY UNLOCKED',
      cta_pass: 'Get Rave Pass',
      cta_nights: 'Next Nights',
      next_ritual: 'NEXT RITUAL // GÖTTINGEN',
      cd_days: 'DAYS',
      cd_hrs: 'HRS',
      cd_min: 'MIN',
      cd_sec: 'SEC',
      nights_eyebrow: 'UPCOMING NIGHTS',
      nights_title: 'Göttingen After Dark.',
      nights_sub: 'Curated student nights across hidden industrial halls and raw club rooms. Tap any night for timetable & location drop.',
      status_selling: 'FINAL TIER',
      status_open: 'TICKETS LIVE',
      status_soon: 'SECRET DROP',
      event_cta: 'Inspect Night',
      code_eyebrow: 'THE MONO CODE',
      manifesto: [
        ['No', ''], ['flash.', 'accent'], ['No', ''], ['VIP', ''], ['velvet', ''], ['ropes.', ''],
        ['Built', 'cyan'], ['by', ''], ['Göttingen', 'cyan'], ['students,', ''],
        ['for', ''], ['those', ''], ['who', ''], ['lose', ''], ['track', ''], ['of', ''],
        ['time', 'accent'], ['between', ''], ['130', 'cyan'], ['and', ''], ['142', 'cyan'], ['BPM.', 'accent']
      ],
      stat_students: 'Göttingen Students',
      stat_bpm: 'Avg BPM Range',
      stat_nights: 'Sold-Out Editions',
      stat_local: 'Independent & Raw',
      sound_eyebrow: 'RESIDENT FREQUENCY',
      sound_title: 'Sound Architecture.',
      sound_sub: 'Tap any resident to unlock their live synthesized BPM groove and feel the background react in real time.',
      pass_eyebrow: 'DIGITAL RAVE PASS',
      pass_title: 'Mint Your MONO Pass.',
      pass_sub: 'Generate your serialized holographic student pass for fast-lane entry or share directly on Instagram Stories.',
      lbl_name: 'Your Name / Instagram Handle',
      ph_name: 'e.g. @alex.goe',
      lbl_event: 'Select Night',
      lbl_tier: 'Access Tier',
      btn_download: 'Download Story Pass (PNG)',
      signal_eyebrow: 'SECRET LOCATION DROP',
      signal_title: 'Lock Into The Signal.',
      signal_sub: 'Venue coordinates drop 3 hours before doors open. Join the Göttingen student list for secret warehouse pins & early bird drops.',
      lbl_email: 'Uni Email or Instagram',
      ph_email: 'name@stud.uni-goettingen.de',
      lbl_vibe: 'Preferred Frequency',
      btn_signal: 'Join Secret Drop',
      signal_ok: 'SIGNAL LOCKED // You are on the Göttingen drop list. Coordinates will arrive 3h before doors open.',
      sheet_timetable: 'TIMETABLE',
      sheet_mint: 'Create Pass For This Night',
      toast_fx: 'VISUAL MODE:',
      toast_sound_on: 'LIVE 132 BPM AUDIO ON',
      toast_sound_off: 'AUDIO MUTED',
      toast_pass_saved: 'MONO PASS DOWNLOADED'
    },
    de: {
      nav_nights: 'Nächte',
      nav_code: 'Kodex',
      nav_sound: 'Sound',
      nav_pass: 'Pass',
      nav_signal: 'Signal',
      dock_pulse: 'Pulse',
      dock_nights: 'Nächte',
      dock_sound: 'Sound',
      dock_pass: 'Pass',
      hero_tag: 'Göttinger Studierenden-Rave-Kollektiv. Roher Sound, geheime Off-Locations, null Kompromisse.',
      hero_hold: 'LOGO HALTEN FÜR DROP',
      hero_charging: 'DROP LÄDT...',
      hero_dropped: 'FREQUENZ FREIGESCHALTET',
      cta_pass: 'Rave Pass holen',
      cta_nights: 'Nächste Nächte',
      next_ritual: 'NÄCHSTES RITUAL // GÖTTINGEN',
      cd_days: 'TAGE',
      cd_hrs: 'STD',
      cd_min: 'MIN',
      cd_sec: 'SEK',
      nights_eyebrow: 'KOMMENDE NÄCHTE',
      nights_title: 'Göttingen Bei Nacht.',
      nights_sub: 'Kuratierte Studi-Nächte in versteckten Industriehallen & rohen Clubräumen. Tippe für Timetable & Location-Drop.',
      status_selling: 'LETZTE TICKETS',
      status_open: 'TICKETS LIVE',
      status_soon: 'SECRET DROP',
      event_cta: 'Details ansehen',
      code_eyebrow: 'DER MONO KODEX',
      manifesto: [
        ['Kein', ''], ['Blitzlicht.', 'accent'], ['Keine', ''], ['VIP-Bereiche.', ''],
        ['Gemacht', 'cyan'], ['von', ''], ['Göttinger', 'cyan'], ['Studierenden,', ''],
        ['für', ''], ['alle,', ''], ['die', ''], ['zwischen', ''], ['130', 'cyan'],
        ['und', ''], ['142', 'cyan'], ['BPM', 'accent'], ['die', ''], ['Zeit', 'accent'], ['vergessen.', '']
      ],
      stat_students: 'Göttinger Studis',
      stat_bpm: 'BPM Bereich',
      stat_nights: 'Ausverkaufte Nächte',
      stat_local: 'Unabhängig & Roh',
      sound_eyebrow: 'RESIDENT FREQUENZ',
      sound_title: 'Sound-Architektur.',
      sound_sub: 'Tippe auf einen Resident, um seinen Live-BPM-Groove zu starten und den Hintergrund im Takt pulsieren zu lassen.',
      pass_eyebrow: 'DIGITALER RAVE PASS',
      pass_title: 'Dein MONO Pass.',
      pass_sub: 'Erstelle deinen holografischen Studi-Pass für den schnellen Einlass oder teile ihn direkt in deiner Instagram Story.',
      lbl_name: 'Dein Name / Instagram Handle',
      ph_name: 'z.B. @lena.goe',
      lbl_event: 'Nacht wählen',
      lbl_tier: 'Ticket-Stufe',
      btn_download: 'Story Pass laden (PNG)',
      signal_eyebrow: 'GEHEIMER LOCATION DROP',
      signal_title: 'Verbinde Dich Mit Dem Signal.',
      signal_sub: 'Die Koordinaten droppen 3 Stunden vor Einlass. Trag dich in die Göttinger Studi-Liste für Secret-Pins & Early Birds ein.',
      lbl_email: 'Uni-Mail oder Instagram',
      ph_email: 'name@stud.uni-goettingen.de',
      lbl_vibe: 'Dein Sound',
      btn_signal: 'Auf Die Liste',
      signal_ok: 'SIGNAL AKTIV // Du stehst auf der Göttinger Drop-Liste. Koordinaten kommen 3h vor Doors.',
      sheet_timetable: 'TIMETABLE',
      sheet_mint: 'Pass für diese Nacht erstellen',
      toast_fx: 'VISUELLER MODUS:',
      toast_sound_on: 'LIVE 132 BPM AUDIO AN',
      toast_sound_off: 'AUDIO STUMM',
      toast_pass_saved: 'MONO PASS GESPEICHERT'
    },
    tr: {
      nav_nights: 'Geceler',
      nav_code: 'Manifesto',
      nav_sound: 'Ses',
      nav_pass: 'Pass',
      nav_signal: 'Sinyal',
      dock_pulse: 'Nabız',
      dock_nights: 'Geceler',
      dock_sound: 'Ses',
      dock_pass: 'Pass',
      hero_tag: 'Göttingen öğrenci rave kolektifi. Endüstriyel ses mimarisi, gizli mekanlar, sıfır taviz.',
      hero_hold: 'DROP İÇİN LOGOYA BASILI TUT',
      hero_charging: 'BAS YÜKLENİYOR...',
      hero_dropped: 'FREKANS AÇILDI',
      cta_pass: 'Rave Pass Oluştur',
      cta_nights: 'Yaklaşan Geceler',
      next_ritual: 'SIRADAKİ RİTÜEL // GÖTTİNGEN',
      cd_days: 'GÜN',
      cd_hrs: 'SAAT',
      cd_min: 'DAK',
      cd_sec: 'SAN',
      nights_eyebrow: 'YAKLAŞAN GECELER',
      nights_title: 'Gece Yarısı Göttingen.',
      nights_sub: 'Gizli endüstriyel depolarda ve ham kulüp odalarında öğrenci geceleri. Timetable ve mekan detayı için dokun.',
      status_selling: 'SON BİLETLER',
      status_open: 'SATIŞTA',
      status_soon: 'GİZLİ KONUM',
      event_cta: 'Geceyi İncele',
      code_eyebrow: 'MONO MANİFESTOSU',
      manifesto: [
        ['Flaş', ''], ['yok.', 'accent'], ['VIP', ''], ['ayrımı', ''], ['yok.', ''],
        ['Göttingen', 'cyan'], ['öğrencileri', 'cyan'], ['tarafından,', ''],
        ['130', 'cyan'], ['ve', ''], ['142', 'cyan'], ['BPM', 'accent'],
        ['arasında', ''], ['zamanı', 'accent'], ['unutanlar', ''], ['için', ''], ['kuruldu.', '']
      ],
      stat_students: 'Göttingen Öğrencisi',
      stat_bpm: 'Ortalama BPM',
      stat_nights: 'Sold-Out Gece',
      stat_local: 'Bağımsız & Yeraltı',
      sound_eyebrow: 'RESİDENT FREKANS',
      sound_title: 'Ses Mimarisi.',
      sound_sub: 'Canlı sentezlenen BPM ritmini başlatmak ve arka planı basla senkronize etmek için herhangi bir DJ’e dokun.',
      pass_eyebrow: 'DİJİTAL RAVE PASS',
      pass_title: 'MONO Pass’ini Yarat.',
      pass_sub: 'Hızlı giriş için kişiselleştirilmiş holografik öğrenci kartını oluştur veya tek dokunuşla Instagram Story’de paylaş.',
      lbl_name: 'İsmin / Instagram Kullanıcı Adın',
      ph_name: 'örn. @haydar.goe',
      lbl_event: 'Gece Seç',
      lbl_tier: 'Giriş Tipi',
      btn_download: 'Story Pass İndir (PNG)',
      signal_eyebrow: 'GİZLİ KONUM SİNYALİ',
      signal_title: 'Sinyale Bağlan.',
      signal_sub: 'Mekan koordinatları kapılar açılmadan 3 saat önce düşer. Gizli depo pinleri ve erken biletler için Göttingen listesine katıl.',
      lbl_email: 'Üni Maili veya Instagram',
      ph_email: 'isim@stud.uni-goettingen.de',
      lbl_vibe: 'Favori Frekansın',
      btn_signal: 'Gizli Listeye Katıl',
      signal_ok: 'SİNYAL KİLİTLENDİ // Göttingen gizli konum listesindesin. Koordinatlar kapıdan 3 saat önce gelecek.',
      sheet_timetable: 'SAHNE PROGRAMI',
      sheet_mint: 'Bu Gece İçin Pass Oluştur',
      toast_fx: 'GÖRSEL MOD:',
      toast_sound_on: 'CANLI 132 BPM SES AÇIK',
      toast_sound_off: 'SES KAPATILDI',
      toast_pass_saved: 'MONO PASS İNDİRİLDİ'
    }
  };

  /* ========================================================================
     2. EVENTS & RESIDENTS DATA
     ======================================================================== */
  const EVENTS = [
    {
      id: 'vol04',
      vol: 'VOL. 04',
      title: 'THERMAL SHIFT',
      date: 'SAT 16 JAN · 23:00',
      bpm: '134 — 142 BPM',
      venue: 'Secret Warehouse · Weststadt, Göttingen',
      price: '€10 Student',
      img: 'assets/event-thermal.jpg',
      statusKey: 'status_selling',
      statusClass: 'event-status--hot',
      desc: {
        en: 'Raw concrete acoustics, 360° boiler-style booth, custom cyan/crimson strobe array until sunrise.',
        de: 'Rohe Beton-Akustik, 360°-Booth in der Raummitte, maßgeschneiderte Cyan/Crimson-Lichtshow bis morgens.',
        tr: 'Ham beton akustik, 360° merkez kabin ve gün doğumuna kadar özel cyan/kızıl ışık mimarisi.'
      },
      timetable: [
        ['23:00 — 01:00', 'NORA K. (Deep Warmup)'],
        ['01:00 — 03:00', 'KARA [GÖ] (Hypnotic Groove)'],
        ['03:00 — 05:00', 'VEXL (Peak Hard Groove)'],
        ['05:00 — END', 'SØNDE (Closing Acid)']
      ],
      rules: ['NO FLASH', '18+ STUDENT ID', '360° BOOTH', 'AWARENESS TEAM']
    },
    {
      id: 'vol05',
      vol: 'VOL. 05',
      title: 'CAMPUS AFTERHOURS',
      date: 'FRI 06 FEB · 22:30',
      bpm: '126 — 134 BPM',
      venue: 'Zentralcampus District · Göttingen',
      price: '€8 Early Bird',
      img: 'assets/event-dj.jpg',
      statusKey: 'status_open',
      statusClass: 'event-status--open',
      desc: {
        en: 'Post-exam release ritual. Vinyl-heavy house, indie dance and rolling warehouse groove in an intimate basement.',
        de: 'Klausurenphase vorbei. Vinyl-lastiger House, Indie Dance und treibender Groove im intimen Keller-Floor.',
        tr: 'Sınav haftası sonrası deşarj gecesi. Plak ağırlıklı house, indie dance ve kesintisiz yeraltı groove.'
      },
      timetable: [
        ['22:30 — 00:30', 'MONO COLLECTIVE (Vinyl B2B)'],
        ['00:30 — 02:30', 'NORA K. (Indie Dance / House)'],
        ['02:30 — 05:00', 'KARA [GÖ] (Rolling Groove)']
      ],
      rules: ['VINYL SET', 'STUDENT DISCOUNT', 'SAFE SPACE', 'LIMITED 350']
    },
    {
      id: 'vol06',
      vol: 'VOL. 06',
      title: 'SUBTERRANEAN',
      date: 'SAT 28 FEB · 23:59',
      bpm: '138 — 145 BPM',
      venue: 'Coordinates Drop 3h Prior · Göttingen',
      price: 'TBA · Signal Only',
      img: 'assets/event-lights.jpg',
      statusKey: 'status_soon',
      statusClass: 'event-status--soon',
      desc: {
        en: 'Our darkest winter chapter. High-velocity techno, heavy haze, minimal light—strictly for signal list members.',
        de: 'Unser dunkelstes Winterkapitel. Schneller Techno, dichter Nebel, minimales Licht – nur über die Signal-Liste.',
        tr: 'Kışın en karanlık bölümü. Yüksek tempolu techno, yoğun sis ve minimal ışık—yalnızca sinyal listesine açık.'
      },
      timetable: [
        ['23:59 — 02:00', 'SECRET GUEST (Berlin)'],
        ['02:00 — 04:30', 'VEXL × SØNDE (Live Hybrid)'],
        ['04:30 — 07:00', 'MONO RESIDENTS (All Night)']
      ],
      rules: ['SIGNAL ONLY', 'DARK ROOM', 'NO CAMERAS', 'FUNCTION-ONE']
    }
  ];

  const ARTISTS = [
    {
      key: 'kara',
      name: 'KARA [GÖ]',
      genre: 'Hypnotic Techno · Hard Groove',
      bpm: '134 BPM',
      bio: {
        en: 'Göttingen resident & MONO co-founder. Known for relentless 4-deck percussion loops and icy warehouse tension.',
        de: 'Göttinger Resident & MONO Mitgründerin. Bekannt für kompromisslose 4-Deck-Percussion und kühle Warehouse-Spannung.',
        tr: 'Göttingen resident DJ ve MONO kurucu ortağı. 4-deck perküsyon döngüleri ve buz gibi depo gerilimiyle tanınır.'
      }
    },
    {
      key: 'vexl',
      name: 'VEXL',
      genre: 'Peak-Time Techno · Industrial',
      bpm: '138 BPM',
      bio: {
        en: 'Relentless sub-bass pressure shaped in basement studios near Weender Straße. Pure 3AM warehouse velocity.',
        de: 'Druckvoller Subbass aus Kellerstudios nahe der Weender Straße. Pure 3-Uhr-Nachts-Energie.',
        tr: 'Weender Straße yakınlarındaki stüdyolardan doğan amansız sub-bas basıncı. Saf gece 03:00 hızı.'
      }
    },
    {
      key: 'nora',
      name: 'NORA K.',
      genre: 'Dark Disco · Indie Dance · House',
      bpm: '128 BPM',
      bio: {
        en: 'Bridging analog synth nostalgia with modern club drive. Turns warmups into full-floor euphoria.',
        de: 'Verbindet analoge Synth-Nostalgie mit modernem Club-Drive. Macht jedes Warmup zum Peak-Moment.',
        tr: 'Analog synth nostaljisini modern kulüp enerjisiyle birleştirir. Açılış setlerini zirve anlara dönüştürür.'
      }
    },
    {
      key: 'sonde',
      name: 'SØNDE',
      genre: 'Acid · Fast Modular Rave',
      bpm: '142 BPM',
      bio: {
        en: 'Hardware-driven acid squelches and hypnotic closing rituals engineered to push the sound system to its edge.',
        de: 'Hardware-getriebene Acid-Lines und hypnotische Closing-Rituale bis an die Grenzen der Anlage.',
        tr: 'Ses sistemini sınırlarına zorlayan donanım tabanlı acid dokuları ve hipnotik kapanış ritüelleri.'
      }
    }
  ];

  const FX_MODES = ['SILK', 'PULSE', 'THERMAL', 'OVERDRIVE'];

  /* ========================================================================
     3. GLOBAL STATE & ENGINE BOOT
     ======================================================================== */
  let currentLang = 'en';
  let currentFxMode = 0;
  let activeArtistKey = null;
  let activeEventSheet = EVENTS[0];

  const passState = {
    name: '@student.goe',
    eventId: 'vol04',
    tier: 'STUDENT PASS'
  };

  const canvas = document.getElementById('rave-canvas');
  const shader = new window.MonoShaderEngine(canvas);
  const audio = new window.MonoAudioEngine();

  /* ========================================================================
     4. TOAST HELPER
     ======================================================================== */
  const toastEl = document.getElementById('toast');
  let toastTimer = null;
  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('is-show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('is-show'), 2200);
  }

  /* ========================================================================
     5. CINEMATIC SHUTTER PRELOADER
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
      }, 220);
      setTimeout(() => preloader.remove(), 1150);
    };

    preloader.addEventListener('click', finish);

    const step = () => {
      if (dismissed) return;
      pct = Math.min(100, pct + Math.floor(Math.random() * 16 + 9));
      pctEl.textContent = String(pct).padStart(2, '0') + '%';
      barEl.style.width = pct + '%';
      if (pct >= 100) {
        setTimeout(finish, 140);
      } else {
        setTimeout(step, 70);
      }
    };
    setTimeout(step, 80);
  }

  /* ========================================================================
     6. AUDIO <-> SHADER SYNC LOOP + LIVE SPECTRUM BARS
     ======================================================================== */
  function startAudioVisualLoop() {
    const loop = () => {
      const bass = audio.tickBass();
      shader.setBass(bass);

      if (activeArtistKey && audio.isPlaying) {
        const bars = document.querySelectorAll(`.artist-row[data-key="${activeArtistKey}"] .spectrum-bars span`);
        if (bars.length) {
          const spec = audio.getSpectrum(bars.length);
          bars.forEach((bar, i) => {
            const h = Math.round(Math.max(14, spec[i] * 100));
            bar.style.height = h + '%';
          });
        }
      }
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }

  /* ========================================================================
     7. HERO INTERACTIVE PORTAL ("HOLD FOR DROP" + 3D TILT)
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

    // 3D pointer tilt on desktop / touch drag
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

    const updateHold = () => {
      if (!holding) return;
      const progress = Math.min(1, (performance.now() - holdStart) / 1150);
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
      const triggered = autoDropped || elapsed > 380;

      portal.classList.remove('is-holding');
      card.style.transform = '';
      shader.setHold(0);
      if (chargeCircle) chargeCircle.style.strokeDashoffset = String(circumference);

      audio.stopRiser(triggered);

      if (triggered) {
        const rect = portal.getBoundingClientRect();
        const nx = (rect.left + rect.width / 2) / window.innerWidth;
        const ny = 1 - (rect.top + rect.height / 2) / window.innerHeight;
        shader.triggerShockwave(nx, ny);

        // Flash & switch to high-energy pulse briefly
        if (flashEl) {
          flashEl.classList.add('is-active');
          setTimeout(() => flashEl.classList.remove('is-active'), 110);
        }
        if (navigator.vibrate) navigator.vibrate([30, 40, 80]);
        if (hintEl) hintEl.textContent = I18N[currentLang].hero_dropped;
        setTimeout(() => {
          if (hintEl) hintEl.textContent = I18N[currentLang].hero_hold;
        }, 1600);

        // Auto-start club audio if user held for full drop!
        if (autoDropped && !audio.isPlaying) {
          audio.start();
          syncSoundButton();
        }
      } else {
        if (hintEl) hintEl.textContent = I18N[currentLang].hero_hold;
      }
    };

    portal.addEventListener('pointerdown', startHold);
    window.addEventListener('pointerup', () => releaseHold(false));
    window.addEventListener('pointercancel', () => releaseHold(false));
  }

  /* ========================================================================
     8. LIVE COUNTDOWN TIMER (NEXT GÖTTINGEN RITUAL)
     ======================================================================== */
  function initCountdown() {
    // Always set target ~26 days ahead from visit so countdown stays vividly alive
    const target = Date.now() + (26 * 24 * 60 * 60 + 11 * 3600 + 42 * 60) * 1000;
    const dEl = document.getElementById('cd-d');
    const hEl = document.getElementById('cd-h');
    const mEl = document.getElementById('cd-m');
    const sEl = document.getElementById('cd-s');

    const pad = (n) => String(Math.max(0, Math.floor(n))).padStart(2, '0');

    const tick = () => {
      const diff = Math.max(0, target - Date.now()) / 1000;
      const d = Math.floor(diff / 86400);
      const h = Math.floor((diff % 86400) / 3600);
      const m = Math.floor((diff % 3600) / 60);
      const s = Math.floor(diff % 60);
      if (dEl) dEl.textContent = pad(d);
      if (hEl) hEl.textContent = pad(h);
      if (mEl) mEl.textContent = pad(m);
      if (sEl) sEl.textContent = pad(s);
    };
    tick();
    setInterval(tick, 1000);
  }

  /* ========================================================================
     9. VELOCITY-REACTIVE INFINITE MARQUEE + SCROLL CHOREOGRAPHY
     ======================================================================== */
  function initScrollChoreography() {
    const rail = document.getElementById('scroll-rail-fill');
    const topbar = document.getElementById('topbar');
    const heroTitle = document.getElementById('hero-title');
    const marqueeTrack = document.getElementById('marquee-track');

    let marqueeX = 0;
    let lastScrollY = window.scrollY;
    let smoothVel = 0;

    // Velocity-driven marquee animation
    const animateMarquee = () => {
      const currY = window.scrollY;
      const delta = currY - lastScrollY;
      lastScrollY = currY;
      smoothVel += (delta - smoothVel) * 0.1;

      if (marqueeTrack) {
        const baseSpeed = 0.85;
        marqueeX -= baseSpeed + Math.abs(smoothVel) * 0.18;
        const halfWidth = marqueeTrack.scrollWidth / 2;
        if (halfWidth > 0 && Math.abs(marqueeX) >= halfWidth) {
          marqueeX += halfWidth;
        }
        const skew = Math.max(-7, Math.min(7, smoothVel * 0.16));
        marqueeTrack.style.transform = `translate3d(${marqueeX}px, 0, 0) skewX(${skew}deg)`;
      }

      // Subtle hero display scale on scroll
      if (heroTitle && currY < window.innerHeight) {
        const ratio = currY / window.innerHeight;
        heroTitle.style.transform = `translateY(${ratio * 28}px) scale(${1 - ratio * 0.08})`;
      }

      requestAnimationFrame(animateMarquee);
    };
    requestAnimationFrame(animateMarquee);

    // Scroll progress bar, topbar glass, manifesto word-by-word lighting
    const onScroll = () => {
      const docH = document.documentElement.scrollHeight - window.innerHeight;
      const prog = docH > 0 ? Math.min(100, (window.scrollY / docH) * 100) : 0;
      if (rail) rail.style.width = prog + '%';
      if (topbar) topbar.classList.toggle('is-scrolled', window.scrollY > 36);

      // Keep PULSE highlighted whenever near top of viewport
      if (window.scrollY < 180) {
        document.querySelectorAll('[data-nav-link]').forEach((link) => {
          link.classList.toggle('is-active', link.getAttribute('data-nav-link') === 'hero');
        });
      }

      // Word-by-word illumination in Manifesto
      const mBox = document.getElementById('manifesto-box');
      if (mBox) {
        const rect = mBox.getBoundingClientRect();
        const vh = window.innerHeight;
        const p = Math.max(0, Math.min(1, (vh * 0.92 - rect.top) / (rect.height + vh * 0.18)));
        const words = mBox.querySelectorAll('.m-word');
        const litCount = Math.ceil(p * words.length);
        words.forEach((w, idx) => {
          w.classList.toggle('is-lit', idx < litCount);
        });
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    // Intersection Observer for reveals & animated stat counters
    const revealObs = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          if (entry.target.classList.contains('stats-row')) {
            animateStats();
          }
          revealObs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.14 });

    document.querySelectorAll('.reveal').forEach((el) => revealObs.observe(el));

    // Active section highlight for Desktop Nav + Mobile Bottom Dock
    const sections = document.querySelectorAll('section[data-nav]');
    const navObs = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const id = entry.target.getAttribute('data-nav');
          document.querySelectorAll('[data-nav-link]').forEach((link) => {
            link.classList.toggle('is-active', link.getAttribute('data-nav-link') === id);
          });
        }
      });
    }, { rootMargin: '-38% 0px -48% 0px' });

    sections.forEach((s) => navObs.observe(s));
  }

  let statsAnimated = false;
  function animateStats() {
    if (statsAnimated) return;
    statsAnimated = true;
    document.querySelectorAll('[data-count]').forEach((el) => {
      const target = Number(el.getAttribute('data-count'));
      const suffix = el.getAttribute('data-suffix') || '';
      const prefix = el.getAttribute('data-prefix') || '';
      const start = performance.now();
      const dur = 1200;

      const step = (now) => {
        const t = Math.min(1, (now - start) / dur);
        const eased = 1 - Math.pow(1 - t, 3);
        const val = Math.round(target * eased);
        el.textContent = prefix + val.toLocaleString('en-US') + suffix;
        if (t < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
  }

  /* ========================================================================
     10. RENDER EVENTS DECK + BOTTOM SHEET DRAWER
     ======================================================================== */
  function renderEvents() {
    const deck = document.getElementById('events-deck');
    const dotsWrap = document.getElementById('deck-dots');
    if (!deck) return;

    const dict = I18N[currentLang];
    deck.innerHTML = EVENTS.map((ev, idx) => `
      <article class="event-card" data-event-id="${ev.id}" tabindex="0" role="button" aria-label="${ev.title}">
        <div class="event-card__media">
          <img class="event-card__img" src="${ev.img}" alt="${ev.title} — MONO Göttingen" loading="${idx === 0 ? 'eager' : 'lazy'}" />
          <div class="event-card__scrim"></div>
          <div class="event-card__top">
            <span class="event-vol">${ev.vol}</span>
            <span class="event-status ${ev.statusClass}">${dict[ev.statusKey]}</span>
          </div>
          <div class="event-card__date-overlay">
            <span class="event-date">${ev.date}</span>
            <span class="event-bpm">${ev.bpm}</span>
          </div>
        </div>
        <div class="event-card__body">
          <h3 class="event-card__title">${ev.title}</h3>
          <p class="event-card__venue">${ev.venue}</p>
          <p class="event-card__desc">${ev.desc[currentLang]}</p>
          <div class="event-card__foot">
            <span class="event-price">${ev.price}</span>
            <span class="event-cta-link">
              ${dict.event_cta}
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M7 17L17 7M17 7H8M17 7V16"/></svg>
            </span>
          </div>
        </div>
      </article>
    `).join('');

    if (dotsWrap) {
      dotsWrap.innerHTML = EVENTS.map((_, i) =>
        `<span class="deck-dot ${i === 0 ? 'is-active' : ''}" data-dot="${i}"></span>`
      ).join('');
    }

    deck.querySelectorAll('.event-card').forEach((card) => {
      const open = () => {
        const id = card.getAttribute('data-event-id');
        const found = EVENTS.find((e) => e.id === id);
        if (found) openEventSheet(found);
      };
      card.addEventListener('click', open);
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          open();
        }
      });
    });

    // Update mobile carousel dots on swipe
    deck.onscroll = () => {
      const cards = deck.querySelectorAll('.event-card');
      const center = deck.scrollLeft + deck.clientWidth / 2;
      let closest = 0;
      let minDist = Infinity;
      cards.forEach((c, idx) => {
        const cCenter = c.offsetLeft + c.offsetWidth / 2;
        const d = Math.abs(center - cCenter);
        if (d < minDist) {
          minDist = d;
          closest = idx;
        }
      });
      document.querySelectorAll('.deck-dot').forEach((dot, idx) => {
        dot.classList.toggle('is-active', idx === closest);
      });
    };
  }

  function openEventSheet(ev) {
    activeEventSheet = ev;
    const backdrop = document.getElementById('sheet-backdrop');
    const dict = I18N[currentLang];

    document.getElementById('sheet-vol').textContent = `${ev.vol} · ${ev.date}`;
    document.getElementById('sheet-title').textContent = ev.title;
    document.getElementById('sheet-venue').textContent = ev.venue;
    document.getElementById('sheet-img').src = ev.img;
    document.getElementById('sheet-img').alt = ev.title;
    document.getElementById('sheet-desc').textContent = ev.desc[currentLang];
    document.getElementById('sheet-tt-label').textContent = dict.sheet_timetable;

    document.getElementById('sheet-timetable').innerHTML = ev.timetable.map(([t, act]) => `
      <div class="tt-row"><span>${t}</span><span>${act}</span></div>
    `).join('');

    document.getElementById('sheet-rules').innerHTML = ev.rules.map((r) => `
      <span class="rule-tag">${r}</span>
    `).join('');

    document.getElementById('sheet-mint-btn').textContent = dict.sheet_mint;

    backdrop.classList.add('is-open');
    document.body.classList.add('no-scroll');
  }

  function closeEventSheet() {
    const backdrop = document.getElementById('sheet-backdrop');
    backdrop.classList.remove('is-open');
    document.body.classList.remove('no-scroll');
  }

  /* ========================================================================
     11. RENDER MANIFESTO WORDS
     ======================================================================== */
  function renderManifesto() {
    const el = document.getElementById('manifesto-text');
    if (!el) return;
    const words = I18N[currentLang].manifesto;
    el.innerHTML = words.map(([text, cls]) => {
      const mod = cls === 'accent' ? ' m-word--accent' : (cls === 'cyan' ? ' m-word--cyan' : '');
      return `<span class="m-word${mod}">${text}</span>`;
    }).join('');

    // Re-evaluate illumination immediately
    window.dispatchEvent(new Event('scroll'));
  }

  /* ========================================================================
     12. RENDER INTERACTIVE AUDIO-SYNCED LINEUP
     ======================================================================== */
  function renderLineup() {
    const wrap = document.getElementById('lineup-list');
    if (!wrap) return;

    wrap.innerHTML = ARTISTS.map((a, idx) => {
      const isOpen = activeArtistKey === a.key;
      const bars = new Array(16).fill('<span></span>').join('');
      return `
        <div class="artist-row ${isOpen ? 'is-active' : ''}" data-key="${a.key}">
          <button class="artist-row__trigger" type="button" aria-expanded="${isOpen}">
            <span class="artist-row__idx">0${idx + 1}</span>
            <span class="artist-row__main">
              <span class="artist-row__name">${a.name}</span>
              <span class="artist-row__genre">${a.genre}</span>
            </span>
            <span class="artist-row__right">
              <span class="artist-bpm-tag">${a.bpm}</span>
              <span class="artist-play-icon" aria-hidden="true">
                ${isOpen
                  ? '<svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor"><rect x="5" y="4" width="5" height="16"/><rect x="14" y="4" width="5" height="16"/></svg>'
                  : '<svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor"><polygon points="6,4 20,12 6,20"/></svg>'
                }
              </span>
            </span>
          </button>
          <div class="artist-row__panel">
            <div class="artist-row__inner">
              <div class="artist-row__content">
                <p class="artist-bio">${a.bio[currentLang]}</p>
                <div class="spectrum-bars" aria-hidden="true">${bars}</div>
              </div>
            </div>
          </div>
        </div>
      `;
    }).join('');

    wrap.querySelectorAll('.artist-row__trigger').forEach((btn) => {
      btn.addEventListener('click', () => {
        const row = btn.closest('.artist-row');
        const key = row.getAttribute('data-key');
        if (activeArtistKey === key && audio.isPlaying) {
          activeArtistKey = null;
          audio.stop();
        } else {
          activeArtistKey = key;
          audio.setPreset(key);
          shader.triggerShockwave(0.5, 0.5);
        }
        syncSoundButton();
        renderLineup();
      });
    });
  }

  /* ========================================================================
     13. HOLOGRAPHIC MONO PASS STUDIO + QR + PNG STORY DOWNLOAD
     ======================================================================== */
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

    // Finder squares in 3 corners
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

  function updatePassPreview() {
    const ev = EVENTS.find((e) => e.id === passState.eventId) || EVENTS[0];
    const cleanName = (passState.name || '@student.goe').trim().toUpperCase().slice(0, 22);
    const seed = `${cleanName}-${ev.id}-${passState.tier}`;
    const serialHex = hashCode(seed).toString(16).toUpperCase().slice(0, 4).padStart(4, '0');
    const serial = `MNO-GÖ-${ev.vol.replace('VOL. ', '')}-${serialHex}`;

    document.getElementById('pass-ev-title').textContent = `${ev.vol} // ${ev.title}`;
    document.getElementById('pass-holder').textContent = cleanName || 'GUEST';
    document.getElementById('pass-date').textContent = ev.date;
    document.getElementById('pass-tier-badge').textContent = passState.tier;
    document.getElementById('pass-serial').textContent = serial;
    document.getElementById('pass-qr').innerHTML = buildQrSvg(serial);
  }

  function initPassStudio() {
    const nameInput = document.getElementById('pass-name-input');
    const evChips = document.getElementById('pass-event-chips');
    const tierChips = document.getElementById('pass-tier-chips');
    const card = document.getElementById('holo-pass');
    const foil = document.getElementById('holo-foil');
    const dlBtn = document.getElementById('pass-download-btn');

    if (nameInput) {
      nameInput.addEventListener('input', (e) => {
        passState.name = e.target.value || '@student.goe';
        updatePassPreview();
      });
    }

    if (evChips) {
      evChips.querySelectorAll('.chip').forEach((chip) => {
        chip.addEventListener('click', () => {
          evChips.querySelectorAll('.chip').forEach((c) => c.classList.remove('is-selected'));
          chip.classList.add('is-selected');
          passState.eventId = chip.getAttribute('data-ev');
          updatePassPreview();
        });
      });
    }

    if (tierChips) {
      tierChips.querySelectorAll('.chip').forEach((chip) => {
        chip.addEventListener('click', () => {
          tierChips.querySelectorAll('.chip').forEach((c) => c.classList.remove('is-selected'));
          chip.classList.add('is-selected');
          passState.tier = chip.getAttribute('data-tier');
          updatePassPreview();
        });
      });
    }

    // 3D holographic foil tilt
    if (card) {
      card.addEventListener('pointermove', (e) => {
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        card.style.transform = `rotateY(${x * 16}deg) rotateX(${-y * 16}deg)`;
        if (foil) {
          foil.style.transform = `translate(${x * 35}px, ${y * 35}px) rotate(${x * 35}deg)`;
        }
      });
      card.addEventListener('pointerleave', () => {
        card.style.transform = '';
        if (foil) foil.style.transform = '';
      });
    }

    // Export high-res PNG Pass for Instagram Stories!
    if (dlBtn) {
      dlBtn.addEventListener('click', exportPassPng);
    }

    updatePassPreview();
  }

  function exportPassPng() {
    const ev = EVENTS.find((e) => e.id === passState.eventId) || EVENTS[0];
    const holder = (passState.name || '@student.goe').trim().toUpperCase().slice(0, 22);
    const serial = document.getElementById('pass-serial').textContent;

    const c = document.createElement('canvas');
    c.width = 900;
    c.height = 1320;
    const ctx = c.getContext('2d');

    // Deep obsidian thermal-silk gradient backdrop
    const bg = ctx.createLinearGradient(0, 0, 900, 1320);
    bg.addColorStop(0, '#040917');
    bg.addColorStop(0.45, '#07223d');
    bg.addColorStop(0.75, '#0d1429');
    bg.addColorStop(1, '#02050c');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 900, 1320);

    // Electric cyan & thermal crimson glows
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

    // Border frame
    ctx.strokeStyle = 'rgba(244, 247, 252, 0.28)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(44, 44, 812, 1232, 46);
    ctx.stroke();

    const finishRender = (logoImg) => {
      // Draw circular MONO logo
      if (logoImg) {
        ctx.save();
        ctx.beginPath();
        ctx.ellipse(150, 165, 58, 70, 0, 0, Math.PI * 2);
        ctx.fillStyle = '#f5f5f7';
        ctx.fill();
        ctx.clip();
        ctx.drawImage(logoImg, 86, 85, 128, 165);
        ctx.restore();
      }

      // Header text
      ctx.fillStyle = '#f5f7fb';
      ctx.font = '800 58px sans-serif';
      ctx.fillText('MONO', 236, 168);

      ctx.fillStyle = '#a4ecfc';
      ctx.font = '600 22px monospace';
      ctx.fillText('GÖTTINGEN // 51.5413° N', 238, 206);

      // Tier pill
      ctx.fillStyle = 'rgba(234, 54, 79, 0.85)';
      ctx.beginPath();
      ctx.roundRect(96, 290, 270, 52, 26);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.font = '700 22px monospace';
      ctx.fillText(passState.tier, 124, 324);

      // Event Title
      ctx.fillStyle = '#f5f7fb';
      ctx.font = '800 66px sans-serif';
      ctx.fillText(ev.vol, 96, 445);
      ctx.fillText(ev.title, 96, 522);

      // Divider
      ctx.strokeStyle = 'rgba(255,255,255,0.22)';
      ctx.setLineDash([10, 10]);
      ctx.beginPath();
      ctx.moveTo(96, 585);
      ctx.lineTo(804, 585);
      ctx.stroke();
      ctx.setLineDash([]);

      // Metadata fields
      ctx.fillStyle = 'rgba(215, 228, 246, 0.6)';
      ctx.font = '600 20px monospace';
      ctx.fillText('PASS HOLDER', 96, 650);
      ctx.fillText('DATE & DOORS', 96, 780);
      ctx.fillText('LOCATION', 96, 910);

      ctx.fillStyle = '#ffffff';
      ctx.font = '700 38px monospace';
      ctx.fillText(holder, 96, 704);
      ctx.fillText(ev.date, 96, 834);
      ctx.font = '600 26px monospace';
      ctx.fillText(ev.venue, 96, 956);

      // Bottom serial & QR box
      ctx.fillStyle = '#a4ecfc';
      ctx.font = '700 28px monospace';
      ctx.fillText(serial, 96, 1130);
      ctx.fillStyle = 'rgba(215, 228, 246, 0.6)';
      ctx.font = '600 20px monospace';
      ctx.fillText('NO FLASH · 18+ STUDENT ID · @MONO.GOETTINGEN', 96, 1178);

      // Procedural QR block on bottom right
      ctx.fillStyle = '#f5f7fb';
      ctx.beginPath();
      ctx.roundRect(654, 1044, 150, 150, 16);
      ctx.fill();

      let h = hashCode(serial);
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
      link.download = `MONO-${ev.id.toUpperCase()}-PASS.png`;
      link.href = c.toDataURL('image/png');
      link.click();
      showToast(I18N[currentLang].toast_pass_saved);
      shader.triggerShockwave(0.5, 0.5);
    };

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => finishRender(img);
    img.onerror = () => finishRender(null);
    img.src = 'assets/mono-logo.jpg';
  }

  /* ========================================================================
     14. CONTROLS, SIGNAL FORM & LANGUAGE SWITCHER
     ======================================================================== */
  function syncSoundButton() {
    const btn = document.getElementById('sound-toggle');
    const lbl = document.getElementById('sound-label');
    if (!btn) return;
    btn.classList.toggle('is-playing', audio.isPlaying);
    if (lbl) lbl.textContent = audio.isPlaying ? `${audio.bpm} BPM` : 'SOUND';
  }

  function applyLanguage(lang) {
    currentLang = lang;
    const dict = I18N[lang];
    document.documentElement.lang = lang;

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

    renderEvents();
    renderManifesto();
    renderLineup();
  }

  function initControls() {
    // Language switcher
    document.querySelectorAll('.lang-switch button').forEach((btn) => {
      btn.addEventListener('click', () => {
        applyLanguage(btn.getAttribute('data-lang'));
      });
    });

    // Live Audio toggle
    const soundBtn = document.getElementById('sound-toggle');
    if (soundBtn) {
      soundBtn.addEventListener('click', () => {
        const playing = audio.toggle();
        if (!playing) {
          activeArtistKey = null;
          renderLineup();
        }
        syncSoundButton();
        showToast(playing ? I18N[currentLang].toast_sound_on : I18N[currentLang].toast_sound_off);
      });
    }

    // Visual FX mode switcher
    const fxBtn = document.getElementById('fx-toggle');
    const fxLabel = document.getElementById('fx-mode-label');
    if (fxBtn) {
      fxBtn.addEventListener('click', () => {
        currentFxMode = (currentFxMode + 1) % FX_MODES.length;
        shader.setMode(currentFxMode);
        shader.triggerShockwave(0.5, 0.3);
        if (fxLabel) fxLabel.textContent = FX_MODES[currentFxMode];
        showToast(`${I18N[currentLang].toast_fx} ${FX_MODES[currentFxMode]}`);
      });
    }

    // Bottom sheet controls
    const backdrop = document.getElementById('sheet-backdrop');
    document.getElementById('sheet-close').addEventListener('click', closeEventSheet);
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) closeEventSheet();
    });
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeEventSheet();
    });

    document.getElementById('sheet-mint-btn').addEventListener('click', () => {
      if (activeEventSheet) {
        passState.eventId = activeEventSheet.id;
        document.querySelectorAll('#pass-event-chips .chip').forEach((c) => {
          c.classList.toggle('is-selected', c.getAttribute('data-ev') === activeEventSheet.id);
        });
        updatePassPreview();
      }
      closeEventSheet();
      document.getElementById('pass').scrollIntoView({ behavior: 'smooth' });
    });

    // Signal / Secret Location Drop Form
    const signalForm = document.getElementById('signal-form');
    const signalConfirm = document.getElementById('signal-confirm');
    const vibeChips = document.querySelectorAll('#vibe-chips .chip');

    vibeChips.forEach((chip) => {
      chip.addEventListener('click', () => {
        chip.classList.toggle('is-selected');
      });
    });

    if (signalForm) {
      signalForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const contact = document.getElementById('signal-contact').value.trim();
        if (!contact) return;
        signalConfirm.textContent = I18N[currentLang].signal_ok;
        signalConfirm.classList.add('is-visible');
        shader.triggerShockwave(0.5, 0.5);
        signalForm.reset();
      });
    }
  }

  /* ========================================================================
     15. BOOTSTRAP
     ======================================================================== */
  document.addEventListener('DOMContentLoaded', () => {
    applyLanguage('en');
    initControls();
    initHeroPortal();
    initCountdown();
    initPassStudio();
    initScrollChoreography();
    startAudioVisualLoop();
    runPreloader();
  });
})();
