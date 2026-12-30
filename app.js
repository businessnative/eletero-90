/* Verdea Életerő — ügyfélalkalmazás + mentori munkatér egy fájlban.
   Függőség nélküli, hash-alapú útválasztás; az állapot a böngésző localStorage-ában él.
   Minden adat szintetikus (data.js). Nem orvosi eszköz. */
(function () {
  'use strict';

  const D = window.AROMA_DATA;
  const M = D.member;
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const esc = (v) => String(v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const num = (n, d = 1) => Number(n).toFixed(d).replace('.', ',');
  const sum = (a) => a.reduce((x, y) => x + y, 0);
  const avg = (a) => (a.length ? sum(a) / a.length : 0);

  /* ---------- állapot ---------- */
  const STORE = 'verdea-eletero-v1';
  const state = Object.assign({
    introSeen: false,
    rituals: {},
    checkin: null,
    swapsDone: D.swapsDone.slice(),
    questions: D.appointment.questions.slice(),
    reorderPlanned: [],
    lessonsDone: [],
    events: [],
    queueDone: [],
    sentToMentor: false,
    swapArea: 'Mind',
    roomsDone: D.roomsDone.slice(),
    homeTab: 'ter',
    homeInterest: false,
    chat: []
  }, read());
  function read() { try { return JSON.parse(localStorage.getItem(STORE)) || {}; } catch (e) { return {}; } }
  function save() { try { localStorage.setItem(STORE, JSON.stringify(state)); } catch (e) { /* privát mód: memóriában marad */ } }

  /* ---------- dátumok ---------- */
  const TODAY = new Date(); TODAY.setHours(0, 0, 0, 0);
  const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
  const dayDate = (n) => addDays(TODAY, n - M.day);
  const fmt = (d, o) => d.toLocaleDateString('hu-HU', o || { month: 'long', day: 'numeric' });
  const todayKey = TODAY.toISOString().slice(0, 10);
  const inDays = (n) => (n === 0 ? 'ma' : n === 1 ? 'holnap' : n + ' nap múlva');
  const REORDER_DAYS = M.reorder.inDays;

  /* ---------- ikonok ---------- */
  const P = {
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2.2M12 19.3v2.2M4.6 4.6l1.6 1.6M17.8 17.8l1.6 1.6M2.5 12h2.2M19.3 12h2.2M4.6 19.4l1.6-1.6M17.8 6.2l1.6-1.6"/>',
    target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
    path: '<circle cx="5" cy="18" r="2"/><circle cx="19" cy="6" r="2"/><path d="M7 18h6a3 3 0 0 0 0-6h-2a3 3 0 0 1 0-6h6"/>',
    drop: '<path d="M12 3s6.5 6.6 6.5 11.2a6.5 6.5 0 0 1-13 0C5.5 9.6 12 3 12 3Z"/><path d="M9 14.5a3 3 0 0 0 3 3"/>',
    home: '<path d="M3.5 11 12 4l8.5 7"/><path d="M5.5 9.5V20h13V9.5"/><path d="M10 20v-5h4v5"/>',
    chart: '<path d="M4 4v16h16"/><path d="m8 14 3-3 3 2 5-6"/>',
    calendar: '<rect x="3.5" y="5" width="17" height="15.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
    users: '<circle cx="9" cy="8.5" r="3.5"/><path d="M2.5 20c.6-3.6 3.2-5.5 6.5-5.5s5.9 1.9 6.5 5.5"/><path d="M16 5.2a3.4 3.4 0 0 1 0 6.6M18 14.8c2 .7 3.2 2.4 3.5 5.2"/>',
    chat: '<path d="M4 5h16v11H10l-5 4v-4H4z"/><path d="M8 9.5h8M8 12.5h5"/>',
    leaf: '<path d="M5 19C5 10.5 10.5 5 19 5c0 8.5-5.5 14-14 14Z"/><path d="m5 19 9-9"/>',
    bell: '<path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>',
    bag: '<path d="M5 8h14l-1 12.5H6z"/><path d="M9 8V6.5a3 3 0 0 1 6 0V8"/>',
    book: '<path d="M4 5.5C6.5 4 9.5 4 12 6c2.5-2 5.5-2 8-.5V19c-2.5-1.5-5.5-1.5-8 .5-2.5-2-5.5-2-8-.5z"/><path d="M12 6v13.5"/>',
    check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    alert: '<path d="M12 3.5 2.8 19.5h18.4z"/><path d="M12 10v4.5M12 17.2v.3"/>',
    heart: '<path d="M12 20s-7.5-4.5-7.5-10A4.3 4.3 0 0 1 12 7.5 4.3 4.3 0 0 1 19.5 10c0 5.5-7.5 10-7.5 10Z"/>',
    layers: '<path d="m12 4 8.5 4.5L12 13 3.5 8.5z"/><path d="m3.5 12.5 8.5 4.5 8.5-4.5"/><path d="m3.5 16.5 8.5 4.5 8.5-4.5"/>',
    loop: '<path d="M4 12a8 8 0 0 1 13.7-5.6L20 8.5"/><path d="M20 4v4.5h-4.5"/><path d="M20 12a8 8 0 0 1-13.7 5.6L4 15.5"/><path d="M4 20v-4.5h4.5"/>',
    moon: '<path d="M19.5 14.5A8 8 0 0 1 9.5 4.5a8 8 0 1 0 10 10Z"/>',
    spark: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6"/>',
    flask: '<path d="M9.5 3.5h5M10 3.5v6L4.8 18.3A1.5 1.5 0 0 0 6.1 20.5h11.8a1.5 1.5 0 0 0 1.3-2.2L14 9.5v-6"/><path d="M7 15h10"/>',
    msg: '<path d="M3.5 6h17v12h-17z"/><path d="m3.5 6 8.5 7 8.5-7"/>',
    star: '<path d="m12 3.5 2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.8l-5.2 2.8 1-5.8-4.3-4.1 5.9-.8z"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    x: '<path d="M6 6l12 12M18 6 6 18"/>',
    shield: '<path d="M12 3.5 19.5 6v6c0 4.5-3.2 7.6-7.5 8.5C7.7 19.6 4.5 16.5 4.5 12V6z"/><path d="m9 12 2 2 4-4"/>'
  };
  const icon = (n, cls) => '<svg class="ico ' + (cls || '') + '" viewBox="0 0 24 24" aria-hidden="true">' + (P[n] || '') + '</svg>';
  const BRAND_MARK = '<svg class="brand-mark" viewBox="0 0 44 44" aria-hidden="true"><circle cx="22" cy="22" r="20"/><path d="M22 35V13"/><path d="M22 23c-5.5-.5-8.5-3.5-9-9 5.5.5 8.5 3.5 9 9Z"/><path d="M22 29c5.5-.5 8.5-3.5 9-9-5.5.5-8.5 3.5-9 9Z"/><path d="M22 13c-1.8-1.8-1.8-4.6 0-6.5 1.8 1.9 1.8 4.7 0 6.5Z"/></svg>';

  /* ---------- származtatott adatok ---------- */
  const oilById = Object.fromEntries(D.oils.map((o) => [o.id, o]));
  const daysLeft = (o) => Math.floor(o.drops / o.perDay);
  const runsOutBeforeReorder = (o) => daysLeft(o) < REORDER_DAYS + 3;
  const lowOils = () => D.oils.filter(runsOutBeforeReorder);
  const pillarIndex = (k) => Math.round(avg(D.pillars.map((p) => p[k])) * 10);

  function allCheckins() {
    const rows = D.checkins.slice();
    if (state.checkin && Object.keys(state.checkin).length === D.metrics.length) rows.push(Object.assign({ day: M.day }, state.checkin));
    return rows;
  }
  function streak() {
    const days = new Set(allCheckins().map((r) => r.day));
    let d = days.has(M.day) ? M.day : M.day - 1, n = 0;
    while (days.has(d)) { n++; d--; }
    return n;
  }
  function changes() {
    const rows = allCheckins();
    const first = rows.slice(0, 7), last = rows.slice(-7);
    return D.metrics.map((m) => {
      const a = avg(first.map((r) => r[m.id])), b = avg(last.map((r) => r[m.id]));
      return { id: m.id, label: m.label, color: m.color, from: a, to: b, delta: b - a };
    });
  }
  const auditItems = () => D.rooms.reduce((a, r) => a.concat(r.items), []);
  const homeIndex = () => Math.round((state.swapsDone.length + state.roomsDone.length) / (D.swaps.length + auditItems().length) * 100);
  const todayRituals = () => state.rituals[todayKey] || [];
  const currentPhase = () => D.phases.find((p) => M.day >= p.from && M.day <= p.to) || D.phases[0];

  /* ---------- útvonalak ---------- */
  const MEMBER = [
    { id: 'ma', label: 'Ma', icon: 'sun', render: viewToday },
    { id: 'felmeres', label: 'Életerő-felmérés', icon: 'target', render: viewAssessment },
    { id: 'ut', label: '90 napos út', icon: 'path', render: viewJourney },
    { id: 'olajtar', label: 'Olajtár', icon: 'drop', render: viewOils, badge: () => lowOils().length },
    { id: 'otthon', label: 'Otthon, ami táplál', icon: 'home', render: viewHome },
    { id: 'naplo', label: 'Napló és változások', icon: 'chart', render: viewJournal },
    { id: 'konzultacio', label: 'Konzultáció', icon: 'calendar', render: viewConsult },
    { id: 'kozosseg', label: 'Közösség és tudás', icon: 'users', render: viewCommunity },
    { id: 'kisero', label: 'Életerő Kísérő', icon: 'chat', render: viewAssistant }
  ];
  const MENTOR = [
    { id: 'attekintes', label: 'Áttekintés', icon: 'sun', render: viewMentorHome, badge: () => queue().filter((q) => !state.queueDone.includes(q.id)).length },
    { id: 'ugyfelek', label: 'Ügyfelek', icon: 'users', render: viewClients },
    { id: 'havi-rendelesek', label: 'Havi rendelések', icon: 'bag', render: viewReorders },
    { id: 'megtartas', label: 'Megtartás', icon: 'loop', render: viewRetention },
    { id: 'programok', label: 'Programok', icon: 'layers', render: viewPrograms }
  ];

  // Az útvonal memóriában él; a címsor hash-e csak tükör. Így a fájl beágyazott,
  // korlátozott előnézetben (srcdoc iframe, file://) is végigkattintható.
  let current = location.hash || '#/ugyfel/ma';
  function route() {
    const [, role, page] = (current.match(/^#\/(ugyfel|mentor)\/?([a-z-]*)/) || []);
    const r = role === 'mentor' ? 'mentor' : 'ugyfel';
    const list = r === 'mentor' ? MENTOR : MEMBER;
    return { role: r, list, page: list.find((x) => x.id === page) || list[0] };
  }
  function go(role, page) {
    current = '#/' + role + '/' + page;
    try { history.replaceState(null, '', current); } catch (e) { /* korlátozott keretben nincs címsor */ }
    render();
    window.scrollTo(0, 0);
    $('#main').focus({ preventScroll: true });
  }

  let lastScreen = '';
  function render() {
    const r = route();
    const key = r.role + '/' + r.page.id;
    const fresh = key !== lastScreen; lastScreen = key;
    document.body.dataset.role = r.role;
    document.title = r.page.label + ' · Verdea Életerő';
    renderSidebar(r);
    renderTopbar(r);
    const main = $('#main');
    main.innerHTML = '<div class="screen' + (fresh ? ' enter' : '') + '">' + r.page.render() + disclaimer() + '</div>';
    bindCommon(main);
    if (r.page.after) r.page.after(main);
    afterHooks.splice(0).forEach((fn) => fn(main));
    document.body.classList.remove('nav-open');
  }
  const afterHooks = [];
  const after = (fn) => afterHooks.push(fn);

  function renderSidebar(r) {
    const nav = r.list.map((x) => {
      const b = x.badge ? x.badge() : 0;
      return '<a href="#/' + r.role + '/' + x.id + '"' + (x === r.page ? ' aria-current="page"' : '') + '>' + icon(x.icon) + esc(x.label) + (b ? '<span class="count">' + b + '</span>' : '') + '</a>';
    }).join('');
    $('#sidebar').innerHTML =
      '<a class="brand" href="#/' + r.role + '/' + r.list[0].id + '">' + BRAND_MARK + '<span><small>Életmódstúdió</small><strong>Verdea</strong></span></a>' +
      '<div class="role-switch" role="group" aria-label="Nézet">' +
        '<button type="button" data-role="ugyfel" aria-pressed="' + (r.role === 'ugyfel') + '">Ügyfél</button>' +
        '<button type="button" data-role="mentor" aria-pressed="' + (r.role === 'mentor') + '">Mentor munkatér</button></div>' +
      '<p class="nav-label">' + (r.role === 'mentor' ? 'Mentori munkatér' : 'Életerő 90 · ' + M.day + '. nap') + '</p>' +
      '<nav class="nav">' + nav + '</nav>' +
      '<div class="sidebar-foot"><strong>' + (r.role === 'mentor' ? esc(D.brand.mentor) : esc(M.name)) + '</strong>' +
        (r.role === 'mentor' ? esc(D.clients.length) + ' aktív ügyfél' : 'Mentorod: ' + esc(D.brand.mentor)) +
        '<br>Bemutató · szintetikus adatok<br><button type="button" data-intro>Mi ez az app?</button></div>';
    $$('[data-role]', $('#sidebar')).forEach((b) => b.addEventListener('click', () => go(b.dataset.role, b.dataset.role === 'mentor' ? 'attekintes' : 'ma')));
  }

  function renderTopbar(r) {
    $('#topbar').innerHTML = '<button type="button" aria-label="Menü" data-menu>' + icon('menu') + '</button>' +
      '<div><strong>Verdea</strong><small>' + esc(r.page.label) + '</small></div>' +
      '<span class="role">' + (r.role === 'mentor' ? 'Mentor' : 'Ügyfél') + '</span>';
    $('[data-menu]').addEventListener('click', () => document.body.classList.toggle('nav-open'));
  }

  function bindCommon(root) {
    $$('[data-go]', root).forEach((el) => el.addEventListener('click', () => { const [role, page] = el.dataset.go.split('/'); go(role, page); }));
    $$('[data-toast]', root).forEach((el) => el.addEventListener('click', () => toast(el.dataset.toast)));
  }

  const disclaimer = () => '<p class="disclaimer">A Verdea Életerő életmód- és wellness-kísérő alkalmazás, nem orvosi eszköz: nem diagnosztizál, nem kezel és nem helyettesíti az orvosi ellátást. Panasz, betegség, várandósság vagy gyógyszerszedés esetén először kezelőorvosoddal egyeztess. · Bemutató változat, kitalált adatokkal.</p>';

  // Küldés submit esemény nélkül: korlátozott (sandbox) beágyazásban az űrlap-küldés
  // tiltott, a submit esemény el sem indul — gombkattintás és Enter viszont igen.
  function onSend(form, fn) {
    form.addEventListener('submit', (e) => e.preventDefault());
    $$('[data-send-btn]', form).forEach((b) => b.addEventListener('click', fn));
    $$('input[name]', form).forEach((i) => i.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); fn(); } }));
  }

  function toast(text) {
    const t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); t.textContent = text;
    document.body.appendChild(t); setTimeout(() => t.remove(), 3200);
  }

  const head = (eyebrow, title, lead, side) => '<header class="page-head"><div><p class="eyebrow">' + eyebrow + '</p><h1>' + title + '</h1>' + (lead ? '<p class="lead">' + lead + '</p>' : '') + '</div>' + (side || '') + '</header>';

  /* =====================================================================
     ÜGYFÉL — Ma
     ===================================================================== */
  function viewToday() {
    const h = new Date().getHours();
    const hello = h < 10 ? 'Jó reggelt' : h < 18 ? 'Szép napot' : 'Szép estét';
    const ph = currentPhase();
    const pct = Math.round(M.day / M.length * 100);
    const apptIn = D.appointment.day - M.day;
    const done = todayRituals();
    const low = lowOils();
    const nextEvent = D.events[0];

    after((root) => { bindCheckin(root); bindRituals(root); });

    return '<section class="hero">' +
        '<div class="hero-art">' + heroArt() + '</div>' +
        '<div class="hero-copy"><p class="eyebrow">' + esc(M.program) + ' · ' + esc(ph.title) + ' szakasz</p>' +
          '<h1>' + hello + ', ' + esc(M.firstName) + '!</h1>' +
          '<p class="quote">„' + esc(D.brand.quote) + '”</p>' +
          '<div><div class="progress-meta"><span>' + M.day + '. nap a ' + M.length + '-ből</span><strong>' + pct + '%</strong></div><div class="progress"><span style="width:' + pct + '%"></span></div></div>' +
          '<div class="row wrap"><button class="btn" type="button" data-go="ugyfel/konzultacio">Felkészülök a konzultációra</button><span class="small muted">' + esc(D.appointment.title) + ': ' + fmt(dayDate(D.appointment.day)) + ' (' + inDays(apptIn) + ')</span></div>' +
        '</div></section>' +

      '<div class="grid g2">' +
        '<section class="card lav" aria-labelledby="ci-h"><div class="card-head"><h2 id="ci-h">Hogy vagy ma?</h2><span class="meta">' + streak() + ' napos sorozat</span></div>' +
          checkinForm() + '</section>' +
        '<section class="card"><div class="card-head"><h2>Orsolya három fókusza</h2><span class="meta">a felmérés alapján</span></div>' +
          D.priorities.map((p, i) => '<div class="prio"><span class="prio-num">' + (i + 1) + '</span><div><h3>' + esc(p.title) + '</h3><p class="do">' + esc(p.action) + '</p><p>' + esc(p.why) + '</p></div></div>').join('') +
        '</section></div>' +

      '<div class="card-head mt-lg"><h2>Mai rituálék</h2><span class="meta" data-ritual-count>' + done.length + ' / ' + D.rituals.length + ' kész</span></div>' +
      ritualSlots(done) +

      '<div class="grid g3 mt-lg">' +
        '<section class="card"><div class="row">' + icon('drop', 'ico-lg') + '<div><h3>Olajtár</h3><p class="small muted">' + (low.length ? low.length + ' olaj fogy ki a havi rendelésed előtt' : 'Minden olajod kitart a havi rendelésig') + '</p></div></div>' +
          '<ul class="change-list mt">' + low.map((o) => '<li><span>' + esc(o.name) + '</span><span class="pill terra">~' + daysLeft(o) + ' nap</span></li>').join('') + '</ul>' +
          '<button class="btn ghost sm mt" type="button" data-go="ugyfel/olajtar">Olajtár megnyitása</button></section>' +
        '<section class="card"><div class="row">' + icon('home', 'ico-lg') + '<div><h3>Otthon, ami táplál</h3><p class="small muted">' + state.swapsDone.length + '/' + D.swaps.length + ' csere · ' + state.roomsDone.filter((id) => id[0] === 'h').length + '/' + D.rooms[0].items.length + ' a hálószobában</p></div></div>' +
          '<div class="progress mt"><span style="width:' + homeIndex() + '%"></span></div>' +
          '<p class="small mt">Az alvásodhoz: <strong>' + esc((D.rooms[0].items.find((i) => !state.roomsDone.includes(i.id)) || D.rooms[0].items[0]).t) + '</strong></p>' +
          '<button class="btn ghost sm mt" type="button" data-go="ugyfel/otthon">Tér-audit</button></section>' +
        '<section class="card"><div class="row">' + icon('users', 'ico-lg') + '<div><h3>Közösség</h3><p class="small muted">' + fmt(new Date(nextEvent.date)) + ' · ' + esc(nextEvent.time) + '</p></div></div>' +
          '<p class="mt"><strong>' + esc(nextEvent.title) + '</strong></p><p class="small muted">' + esc(nextEvent.text) + '</p>' +
          '<button class="btn ghost sm mt" type="button" data-go="ugyfel/kozosseg">Események</button></section>' +
      '</div>';
  }

  function heroArt() {
    return '<svg class="drops" viewBox="0 0 600 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' +
      '<circle cx="470" cy="70" r="120" fill="#fff" opacity=".35"/>' +
      '<circle cx="120" cy="250" r="90" fill="#D6A15A" opacity=".14"/>' +
      '<g fill="none" stroke="#4F7A78" stroke-width="1.4" opacity=".75">' +
        '<path d="M300 40c34 40 52 70 52 98a52 52 0 0 1-104 0c0-28 18-58 52-98Z" fill="#fff" fill-opacity=".55"/>' +
        '<path d="M276 146a26 26 0 0 0 24 22"/>' +
        '<path d="M410 250c0-60 40-102 104-112-6 64-46 106-104 112Z"/><path d="m410 250 70-80M440 214l-6-24M462 190l16 4"/>' +
        '<path d="M110 120c-4-40 20-70 64-78 4 44-20 72-64 78Z"/><path d="m110 120 46-56"/>' +
      '</g>' +
      '<g fill="#D6A15A" opacity=".9"><circle cx="300" cy="205" r="5"/><circle cx="300" cy="232" r="3.5"/><circle cx="300" cy="252" r="2.5"/></g>' +
      '<g fill="#8FB3AE"><circle cx="210" cy="60" r="3"/><circle cx="520" cy="200" r="3"/><circle cx="60" cy="80" r="2"/><circle cx="380" cy="40" r="2"/></g>' +
    '</svg>';
  }

  function checkinForm() {
    const cur = state.checkin || {};
    const saved = Object.keys(cur).length === D.metrics.length;
    return '<form data-checkin>' + D.metrics.map((m) =>
      '<div class="scale-row"><label id="lbl-' + m.id + '">' + esc(m.label) + '</label><div class="scale" role="group" aria-labelledby="lbl-' + m.id + '">' +
        [1, 2, 3, 4, 5].map((v) => '<button type="button" data-metric="' + m.id + '" data-v="' + v + '" aria-pressed="' + (cur[m.id] === v) + '">' + v + '</button>').join('') +
      '</div></div>').join('') +
      '<p class="scale-legend"><span>1 = nagyon gyenge</span><span>5 = kiváló</span></p>' +
      '<div class="row wrap mt"><button class="btn dark" type="button" data-send-btn' + (saved ? '' : ' disabled') + ' data-checkin-save>' + (saved ? 'Mentve ✓' : 'Mentés') + '</button><span class="small" style="opacity:.9">30 másodperc · Orsolya csak összesítve látja</span></div></form>';
  }
  function bindCheckin(root) {
    const form = $('[data-checkin]', root); if (!form) return;
    form.addEventListener('click', (e) => {
      const b = e.target.closest('[data-metric]'); if (!b) return;
      state.checkin = Object.assign({}, state.checkin, { [b.dataset.metric]: Number(b.dataset.v) });
      $$('[data-metric="' + b.dataset.metric + '"]', form).forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      const btn = $('[data-checkin-save]', form);
      btn.disabled = Object.keys(state.checkin).length < D.metrics.length; btn.textContent = 'Mentés';
    });
    onSend(form, () => {
      save();
      $('[data-checkin-save]', form).textContent = 'Mentve ✓';
      toast('Köszönöm! A mai napod bekerült a naplóba.');
    });
  }

  function ritualSlots(done) {
    const slots = [['reggel', 'Reggel', 'sun'], ['nap', 'Napközben', 'leaf'], ['este', 'Este', 'moon']];
    return '<div class="slots">' + slots.map(([k, label, ic]) => {
      const items = D.rituals.filter((r) => r.slot === k);
      const n = items.filter((r) => done.includes(r.id)).length;
      return '<section class="slot"><div class="slot-head">' + icon(ic) + '<h3>' + label + '</h3><span class="pill line" data-slot-count="' + k + '">' + n + '/' + items.length + '</span></div>' +
        items.map((r) => '<label class="check"><input type="checkbox" data-ritual="' + r.id + '"' + (done.includes(r.id) ? ' checked' : '') + '><div><strong>' + esc(r.title) + '</strong><p>' + esc(r.detail) + '</p>' +
          (r.oil ? '<span class="oil-tag"><span class="dot" style="color:' + oilById[r.oil].color + '"></span>' + esc(oilById[r.oil].name) + '</span>' : '') + '</div></label>').join('') +
        '</section>';
    }).join('') + '</div>';
  }
  function bindRituals(root) {
    $$('[data-ritual]', root).forEach((cb) => cb.addEventListener('change', () => {
      const list = new Set(todayRituals());
      cb.checked ? list.add(cb.dataset.ritual) : list.delete(cb.dataset.ritual);
      state.rituals[todayKey] = Array.from(list); save();
      const done = state.rituals[todayKey];
      $('[data-ritual-count]', root).textContent = done.length + ' / ' + D.rituals.length + ' kész';
      ['reggel', 'nap', 'este'].forEach((k) => {
        const items = D.rituals.filter((r) => r.slot === k);
        $('[data-slot-count="' + k + '"]', root).textContent = items.filter((r) => done.includes(r.id)).length + '/' + items.length;
      });
      if (done.length === D.rituals.length) toast('Minden mai rituálé kész — szép munka!');
    }));
  }

  /* =====================================================================
     ÜGYFÉL — Életerő-felmérés
     ===================================================================== */
  function viewAssessment() {
    const i0 = pillarIndex('baseline'), i1 = pillarIndex('now');
    const sorted = D.pillars.slice().sort((a, b) => (b.now - b.baseline) - (a.now - a.baseline));
    const weakest = D.pillars.slice().sort((a, b) => a.now - b.now)[0];
    return head('Életerő-felmérés', 'Hol tartasz most?', 'A stúdió hat életminőség-területe, ahogy te érzed — a kezdő felmérés és a 30. napi köztes felmérés összevetése. Nem orvosi mérés, hanem a saját, rendszeres önképed.') +
      '<div class="grid g3">' +
        '<div class="card"><div class="stat"><span>Életerő-index</span><b>' + i1 + '<small>/ 100</small></b><span class="delta">+' + (i1 - i0) + ' pont a kezdéshez képest</span></div></div>' +
        '<div class="card"><div class="stat"><span>Legtöbbet fejlődött</span><b style="font-size:28px">' + esc(sorted[0].label) + '</b><span class="delta">' + num(sorted[0].baseline) + ' → ' + num(sorted[0].now) + '</span></div></div>' +
        '<div class="card"><div class="stat"><span>Következő fókusz</span><b style="font-size:28px">' + esc(weakest.label) + '</b><span>Záró felmérés: ' + fmt(dayDate(75)) + '</span></div></div>' +
      '</div>' +
      '<div class="grid g2 mt">' +
        '<section class="card"><div class="card-head"><h2>Hat terület</h2><span class="meta">0–10 skála</span></div>' + radar() +
          '<div class="row wrap small" style="justify-content:center;gap:18px"><span class="row" style="gap:6px"><span style="width:16px;border-top:2px dashed #8FB3AE"></span>Kezdés (3. nap)</span><span class="row" style="gap:6px"><span style="width:16px;height:10px;background:rgba(214,161,90,.35);border:1.5px solid #C98A3A"></span>Most (30. nap)</span></div></section>' +
        '<section class="card"><div class="card-head"><h2>Területenként</h2></div><ul class="change-list">' +
          D.pillars.map((p) => '<li><span>' + esc(p.label) + '</span><strong>' + num(p.baseline) + ' → ' + num(p.now) + '</strong><div class="bar" aria-hidden="true"><i style="left:0;width:' + p.baseline * 10 + '%"></i><b style="left:calc(' + p.now * 10 + '% - 1px)"></b></div></li>').join('') +
        '</ul>' +
        '<div class="summary mt"><h4>Orsolya megjegyzése</h4><p>Az esti rituálé és a cserék szépen működnek — az alvás és a tiszta otthoni környezet lett a két legerősebb javulás. A következő szakaszban a koncentrációra és a délutáni energiára figyelünk.</p></div></section>' +
      '</div>';
  }

  function radar() {
    const cx = 200, cy = 175, R = 120, n = D.pillars.length;
    const pt = (i, v) => { const a = -Math.PI / 2 + i * 2 * Math.PI / n; return [cx + Math.cos(a) * R * v / 10, cy + Math.sin(a) * R * v / 10]; };
    const poly = (k) => D.pillars.map((p, i) => pt(i, p[k]).map((x) => x.toFixed(1)).join(',')).join(' ');
    let g = '';
    [2, 4, 6, 8, 10].forEach((v) => { g += '<polygon points="' + D.pillars.map((_, i) => pt(i, v).join(',')).join(' ') + '" fill="none" stroke="#E2D9D1"/>'; });
    D.pillars.forEach((p, i) => {
      const [x, y] = pt(i, 10), [lx, ly] = pt(i, 12.4);
      g += '<line x1="' + cx + '" y1="' + cy + '" x2="' + x + '" y2="' + y + '" stroke="#E2D9D1"/>';
      const anchor = Math.abs(lx - cx) < 10 ? 'middle' : lx > cx ? 'start' : 'end';
      g += '<text x="' + lx.toFixed(1) + '" y="' + (ly + 4).toFixed(1) + '" text-anchor="' + anchor + '">' + esc(p.label) + '</text>';
    });
    g += '<polygon points="' + poly('baseline') + '" fill="none" stroke="#8FB3AE" stroke-width="2" stroke-dasharray="5 4"/>';
    g += '<polygon points="' + poly('now') + '" fill="rgba(214,161,90,.25)" stroke="#C98A3A" stroke-width="2"/>';
    D.pillars.forEach((p, i) => { const [x, y] = pt(i, p.now); g += '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="3.5" fill="#C98A3A"/>'; });
    return '<svg class="chart radar" viewBox="-70 -5 540 360" role="img" aria-label="Hat terület: kezdés és jelenlegi érték összevetése">' + g + '</svg>';
  }

  /* =====================================================================
     ÜGYFÉL — 90 napos út
     ===================================================================== */
  function viewJourney() {
    const ph = currentPhase();
    const nextIdx = D.milestones.findIndex((m) => m.day >= M.day);
    const kindIcon = { konzultacio: 'calendar', felmeres: 'target', kozosseg: 'users', otthon: 'home' };
    return head('Életerő 90', 'A te 90 napos utad', 'Négy szakasz, lépésről lépésre. Nem kell mindent egyszerre — mindig csak a következő lépésre figyelj.') +
      '<div class="phases">' + D.phases.map((p) => '<section class="phase' + (p === ph ? ' now' : '') + '"><span class="days">' + p.from + '–' + p.to + '. nap' + (p === ph ? ' · most' : '') + '</span><h3>' + esc(p.title) + '</h3><p>' + esc(p.text) + '</p>' +
        (p === ph ? '<div class="progress mt"><span style="width:' + Math.round((M.day - p.from + 1) / (p.to - p.from + 1) * 100) + '%"></span></div>' : '') + '</section>').join('') + '</div>' +
      '<div class="grid g2 mt">' +
        '<section class="card"><div class="card-head"><h2>Mérföldkövek</h2><span class="meta">' + fmt(dayDate(1)) + ' – ' + fmt(dayDate(90)) + '</span></div><ol class="timeline">' +
          D.milestones.map((m, i) => {
            const cls = m.day < M.day ? 'done' : i === nextIdx ? 'next' : '';
            return '<li class="' + cls + '"><span class="mk">' + icon(cls === 'done' ? 'check' : kindIcon[m.kind]) + '</span><span class="d">' + m.day + '. nap</span><span class="t">' + esc(m.title) + '</span>' +
              (cls === 'next' ? '<span class="pill terra">' + inDays(m.day - M.day) + '</span>' : cls === 'done' ? '' : '<span class="small muted">' + fmt(dayDate(m.day)) + '</span>') + '</li>';
          }).join('') + '</ol></section>' +
        '<section class="card cream"><div class="card-head"><h2>Ezen a héten</h2><span class="meta">' + esc(ph.title) + ' szakasz</span></div>' +
          '<div class="stack">' +
            '<p><strong>Heti cél:</strong> 3 új csere a tiszta otthon listáról, és minden este levezető rituálé.</p>' +
            '<p><strong>Miért most?</strong> A tisztulás szakaszban a környezeted terhelését csökkented — ez az, ami hosszú távon a legtöbbet adja, és a családodnak is jó.</p>' +
            '<p><strong>Orsolya üzenete:</strong> <span class="quote" style="font-size:16px">„Ne a tökéletességre törekedj, hanem a rendszerességre. Egy csere hetente is csere.”</span></p>' +
          '</div>' +
          '<div class="row wrap mt"><button class="btn" type="button" data-go="ugyfel/otthon">Cserelista</button><button class="btn ghost" type="button" data-go="ugyfel/ma">Mai rituálék</button></div>' +
        '</section></div>' +
      '<section class="card mt"><div class="card-head"><h2>Céljaid</h2><span class="meta">a kezdő konzultáción fogalmaztuk meg</span></div><div class="grid g3">' +
        M.goals.map((g, i) => '<div class="row" style="align-items:flex-start">' + icon(['moon', 'sun', 'home'][i], 'ico-lg') + '<p>' + esc(g) + '</p></div>').join('') + '</div></section>';
  }

  /* =====================================================================
     ÜGYFÉL — Olajtár
     ===================================================================== */
  function viewOils() {
    after(bindOils);
    return head('Olajtár', 'A te olajaid', 'Minden olajnál látod, mire használod, meddig tart ki, és mire figyelj. A fogyást a rituáléidból becsüljük.',
        '<div class="card mist" style="padding:16px 20px"><div class="stat"><span>Következő havi rendelés</span><b style="font-size:28px">' + fmt(addDays(TODAY, REORDER_DAYS)) + '</b><span>' + inDays(REORDER_DAYS) + ' · ' + state.reorderPlanned.length + ' tétel betervezve</span></div></div>') +
      '<div class="oils">' + D.oils.map(oilCard).join('') + '</div>' +
      '<div class="grid g2 mt-lg">' +
        '<section class="card"><div class="card-head"><h2>Keverékeid</h2><span class="meta">Orsolya receptjei</span></div>' +
          D.blends.map((b) => '<div class="blend"><div><h4>' + esc(b.title) + '</h4><p class="small muted">' + esc(b.kind) + ' · ' + esc(b.when) + '</p></div><span class="pill">' + esc(D.pillars.find((p) => p.id === b.pillar).label) + '</span>' +
            '<div class="drops">' + b.oils.map(([id, n]) => '<span><span class="dot" style="color:' + oilById[id].color + '"></span>' + n + ' csepp ' + esc(oilById[id].name.toLowerCase()) + '</span>').join('') + '</div></div>').join('') +
        '</section>' +
        '<section class="card"><div class="card-head"><h2>Hígítás-kalkulátor</h2><span class="meta">bőrre mindig hígítva</span></div>' +
          '<div class="stack"><div class="scale-row"><label>Hordozóolaj</label><div class="scale" style="grid-template-columns:repeat(4,1fr)" data-dil="ml">' + [5, 10, 30, 50].map((v) => '<button type="button" data-v="' + v + '" aria-pressed="' + (v === 10) + '">' + v + ' ml</button>').join('') + '</div></div>' +
          '<div class="scale-row"><label>Erősség</label><div class="scale" style="grid-template-columns:repeat(4,1fr)" data-dil="pct">' + [[0.5, 'gyerek'], [1, 'arc'], [2, 'test'], [3, 'célzott']].map(([v, l]) => '<button type="button" data-v="' + v + '" aria-pressed="' + (v === 2) + '">' + num(v, v % 1 ? 1 : 0) + '%<br><small>' + l + '</small></button>').join('') + '</div></div></div>' +
          '<div class="summary mt" data-dil-out></div>' +
          '<div class="safety mt">' + icon('shield') + '<span>Új olajnál bőrpróba: egy csepp a hígított keverékből az alkar belső oldalára, 24 óra várakozás. Szembe, nyálkahártyára ne kerüljön.</span></div>' +
        '</section></div>';
  }

  function oilCard(o) {
    const left = daysLeft(o), pct = Math.round(o.drops / (o.ml * 16.7) * 100), low = runsOutBeforeReorder(o);
    const planned = state.reorderPlanned.includes(o.id);
    return '<article class="oil"><div class="oil-bottle">' + bottle(o.color) + '</div><div class="oil-body">' +
      '<div><h3>' + esc(o.name) + '</h3><span class="latin">' + esc(o.latin) + '</span></div>' +
      '<p class="note">' + esc(o.note) + ' · <span class="muted">' + o.use.join(', ') + '</span></p>' +
      '<div class="level' + (low ? ' low' : '') + '"><div class="progress-meta"><span>kb. ' + o.drops + ' csepp</span><strong>~' + left + ' nap</strong></div><div class="progress"><span style="width:' + Math.min(100, pct) + '%"></span></div></div>' +
      (low ? '<p class="small" style="color:var(--terra-deep)">A havi rendelésed előtt kifogyhat.</p>' : '') +
      o.safety.map((s) => '<div class="safety">' + icon('alert') + '<span>' + esc(s) + '</span></div>').join('') +
      '<div class="oil-actions">' + (low || planned
        ? '<button class="btn sm' + (planned ? ' ghost' : '') + '" type="button" data-reorder="' + o.id + '">' + (planned ? '✓ Betervezve' : 'Havi rendelésbe') + '</button>'
        : '<button class="btn ghost sm" type="button" data-reorder="' + o.id + '">Havi rendelésbe</button>') +
        '<button class="link-btn" type="button" data-ask-oil="' + o.id + '">Kérdezek róla</button></div>' +
    '</div></article>';
  }
  function bottle(color) {
    return '<svg width="34" height="70" viewBox="0 0 34 70" aria-hidden="true"><rect x="11" y="2" width="12" height="12" fill="#2b2b2b"/><rect x="9" y="13" width="16" height="5" fill="#3a3a3a"/>' +
      '<path d="M5 24a6 6 0 0 1 6-6h12a6 6 0 0 1 6 6v40a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4z" fill="#3b2a20"/><rect x="5" y="34" width="24" height="20" fill="' + color + '"/><rect x="8" y="38" width="12" height="2" fill="#fff" opacity=".8"/><rect x="8" y="43" width="16" height="1.5" fill="#fff" opacity=".6"/></svg>';
  }
  function bindOils(root) {
    $$('[data-reorder]', root).forEach((b) => b.addEventListener('click', () => {
      const id = b.dataset.reorder, set = new Set(state.reorderPlanned);
      set.has(id) ? set.delete(id) : set.add(id);
      state.reorderPlanned = Array.from(set); save(); render();
      toast(set.has(id) ? oilById[id].name + ' betervezve — Orsolya is látja a rendelés előtt.' : oilById[id].name + ' kivéve a tervből.');
    }));
    $$('[data-ask-oil]', root).forEach((b) => b.addEventListener('click', () => { pendingQuestion = 'Mire jó és mire figyeljek: ' + oilById[b.dataset.askOil].name.toLowerCase() + '?'; go('ugyfel', 'kisero'); }));
    const dil = { ml: 10, pct: 2 };
    const out = () => {
      const drops = Math.max(1, Math.round(dil.ml * 20 * dil.pct / 100));
      $('[data-dil-out]', root).innerHTML = '<h4>' + drops + ' csepp illóolaj ' + dil.ml + ' ml hordozóolajhoz</h4><p>' + num(dil.pct, dil.pct % 1 ? 1 : 0) + '%-os keverék (1 ml ≈ 20 csepp). ' +
        (dil.pct <= 0.5 ? 'Gyermekeknek és nagyon érzékeny bőrre — kisgyermeknél előbb egyeztess Orsolyával.' : dil.pct <= 1 ? 'Arcra, idősebbeknek, érzékeny bőrre.' : dil.pct <= 2 ? 'Napi használatra testre, masszázshoz.' : 'Rövid ideig, kis felületre.') + '</p>';
    };
    $$('[data-dil]', root).forEach((g) => g.addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b) return;
      dil[g.dataset.dil] = Number(b.dataset.v);
      $$('button', g).forEach((x) => x.setAttribute('aria-pressed', String(x === b))); out();
    }));
    out();
  }

  /* =====================================================================
     ÜGYFÉL — Otthon, ami táplál
     ===================================================================== */
  function viewHome() {
    const tab = state.homeTab === 'csere' ? 'csere' : 'ter';
    after((root) => {
      $$('[data-home-tab]', root).forEach((b) => b.addEventListener('click', () => { state.homeTab = b.dataset.homeTab; save(); render(); }));
      $$('[data-area]', root).forEach((b) => b.addEventListener('click', () => { state.swapArea = b.dataset.area; save(); render(); }));
      $$('[data-swap]', root).forEach((cb) => cb.addEventListener('change', () => {
        const set = new Set(state.swapsDone); cb.checked ? set.add(cb.dataset.swap) : set.delete(cb.dataset.swap);
        state.swapsDone = Array.from(set); save(); render();
        if (cb.checked) toast('Egy csere — egy lépéssel tisztább otthon.');
      }));
      $$('[data-room-item]', root).forEach((cb) => cb.addEventListener('change', () => {
        const set = new Set(state.roomsDone); cb.checked ? set.add(cb.dataset.roomItem) : set.delete(cb.dataset.roomItem);
        state.roomsDone = Array.from(set); save(); render();
      }));
      const interest = $('[data-home-interest]', root);
      if (interest) interest.addEventListener('click', () => { state.homeInterest = true; save(); render(); toast('Jelezve — Orsolya felveszi veled a kapcsolatot egy időponttal.'); });
    });
    const I = D.interior;
    return head('Otthon, ami táplál', 'A környezeted is számít', 'A hosszú, jó élet nem csak azon múlik, mit teszel — hanem azon is, hol élsz. Tiszta otthon cserék és egy tér-audit, természetközeli tervezési elvek alapján.') +
      '<div class="band"><h2>Otthon-index: ' + homeIndex() + '%</h2><p>' + state.swapsDone.length + ' csere és ' + state.roomsDone.length + ' térbeli lépés kész · ' + esc(I.line) + '</p></div>' +
      '<div class="role-switch tabs" role="group" aria-label="Otthon nézet"><button type="button" data-home-tab="ter" aria-pressed="' + (tab === 'ter') + '">Tér-audit</button><button type="button" data-home-tab="csere" aria-pressed="' + (tab === 'csere') + '">Tiszta otthon cserék</button></div>' +
      (tab === 'ter' ? homeAudit() : homeSwaps());
  }

  function homeAudit() {
    const I = D.interior;
    return '<div class="grid g3">' + D.rooms.map((r) => {
      const n = r.items.filter((i) => state.roomsDone.includes(i.id)).length;
      return '<section class="card"><div class="slot-head">' + icon(r.icon) + '<h3>' + esc(r.name) + '</h3><span class="pill line">' + n + '/' + r.items.length + '</span></div><p class="small muted">' + esc(r.why) + '</p>' +
        r.items.map((i) => '<label class="check"><input type="checkbox" data-room-item="' + i.id + '"' + (state.roomsDone.includes(i.id) ? ' checked' : '') + '><div><strong>' + esc(i.t) + '</strong><p>' + esc(i.quick) + '</p>' +
          (i.pro ? '<p class="pro">' + icon('star') + '<span>Szakértői megoldás: ' + esc(i.pro) + '</span></p>' : '') + '</div></label>').join('') +
      '</section>';
    }).join('') + '</div>' +
    '<section class="card lav mt-lg interior-offer"><div><p class="eyebrow">' + esc(I.brand) + ' · ' + esc(D.brand.mentor) + '</p><h2>' + esc(I.offer) + '</h2><p class="mt">' + esc(I.offerText) + '</p></div>' +
      (state.homeInterest ? '<span class="pill sage">✓ Jelezted — Orsolya keres</span>' : '<button class="btn dark" type="button" data-home-interest>Érdekel</button>') + '</section>';
  }

  function homeSwaps() {
    const areas = ['Mind'].concat(Array.from(new Set(D.swaps.map((s) => s.area))));
    const list = D.swaps.filter((s) => state.swapArea === 'Mind' || s.area === state.swapArea);
    return '<div class="tiles" style="--n:' + (areas.length - 1) + '">' + areas.slice(1).map((a) => {
        const all = D.swaps.filter((s) => s.area === a), n = all.filter((s) => state.swapsDone.includes(s.id)).length;
        return '<div class="tile">' + icon({ Takarítás: 'spark', Konyha: 'flask', Fürdő: 'drop', Bőrápolás: 'heart', Levegő: 'leaf' }[a] || 'leaf', 'ico-lg') + '<strong>' + esc(a) + '</strong><span>' + n + ' / ' + all.length + '</span></div>';
      }).join('') + '</div>' +
      '<section class="card mt-lg"><div class="swap-areas" role="group" aria-label="Terület szűrése">' + areas.map((a) => '<button class="chip" type="button" data-area="' + esc(a) + '" aria-pressed="' + (state.swapArea === a) + '">' + esc(a) + '</button>').join('') + '</div>' +
        list.map((s) => '<label class="swap check"><input type="checkbox" data-swap="' + s.id + '"' + (state.swapsDone.includes(s.id) ? ' checked' : '') + '><div><span class="from">' + esc(s.from) + '</span><span class="pill line area">' + esc(s.area) + '</span><div class="to">' + esc(s.to) + '</div><p class="how">' + esc(s.how) + '</p></div></label>').join('') +
      '</section>';
  }

  /* =====================================================================
     ÜGYFÉL — Napló és változások
     ===================================================================== */
  let shown = null;
  function viewJournal() {
    if (!shown) shown = new Set(['energia', 'alvas', 'nyugalom']);
    const ch = changes();
    const rows = allCheckins();
    after((root) => {
      $$('[data-series]', root).forEach((b) => b.addEventListener('click', () => {
        shown.has(b.dataset.series) ? shown.delete(b.dataset.series) : shown.add(b.dataset.series);
        if (!shown.size) shown.add(b.dataset.series);
        render();
      }));
    });
    const best = ch.slice().sort((a, b) => b.delta - a.delta)[0];
    return head('Napló', 'Mi változott?', 'A napi 30 másodperces bejelentkezéseidből — az első hét és az utolsó hét átlagának összevetése. Ez a te érzésed, nem orvosi mérés.') +
      '<div class="grid g4">' +
        '<div class="card"><div class="stat"><span>Bejelentkezés</span><b>' + rows.length + '<small>/ ' + M.day + ' nap</small></b><span>' + Math.round(rows.length / M.day * 100) + '% rendszeresség</span></div></div>' +
        '<div class="card"><div class="stat"><span>Jelenlegi sorozat</span><b>' + streak() + '<small>nap</small></b><span>egymás utáni nap</span></div></div>' +
        '<div class="card"><div class="stat"><span>Legnagyobb javulás</span><b style="font-size:30px">' + esc(best.label) + '</b><span class="delta">+' + num(best.delta) + ' pont</span></div></div>' +
        '<div class="card"><div class="stat"><span>Életerő-index</span><b>' + pillarIndex('now') + '</b><span class="delta">+' + (pillarIndex('now') - pillarIndex('baseline')) + ' a kezdéshez képest</span></div></div>' +
      '</div>' +
      '<section class="card mt"><div class="card-head"><h2>Trendek</h2><span class="meta">5 napos mozgóátlag · 1–5 skála</span></div>' +
        '<div class="legend">' + D.metrics.map((m) => '<button type="button" data-series="' + m.id + '" aria-pressed="' + shown.has(m.id) + '"><span class="sw" style="background:' + m.color + '"></span>' + esc(m.label) + '</button>').join('') + '</div>' +
        lineChart(rows) + '</section>' +
      '<div class="grid g2 mt">' +
        '<section class="card"><div class="card-head"><h2>Első hét → utolsó hét</h2></div><ul class="change-list">' +
          ch.map((c) => '<li><span><span class="dot" style="color:' + c.color + ';margin-right:8px"></span>' + esc(c.label) + '</span><strong>' + num(c.from) + ' → ' + num(c.to) + ' <span class="pill ' + (c.delta >= 0.3 ? 'sage' : c.delta <= -0.3 ? 'rose' : 'line') + '">' + (c.delta >= 0 ? '+' : '') + num(c.delta) + '</span></strong></li>').join('') +
        '</ul></section>' +
        '<section class="card cream"><div class="card-head"><h2>Összefoglaló</h2><span class="meta">automatikus, a naplód alapján</span></div>' + journalSummary(ch) +
          '<button class="btn mt" type="button" data-go="ugyfel/konzultacio">Viszem a konzultációra</button></section>' +
      '</div>';
  }
  function journalSummary(ch) {
    const up = ch.filter((c) => c.delta >= 0.3).sort((a, b) => b.delta - a.delta);
    const flat = ch.filter((c) => Math.abs(c.delta) < 0.3);
    const top = up.slice(0, 2), rest = up.slice(2);
    return '<div class="stack"><p>Az elmúlt ' + M.day + ' napban <strong>' + top.map((c) => c.label.toLowerCase()).join(' és ') + '</strong> terén érzed a legtöbb változást' + (rest.length ? ', kisebb mértékben ' + rest.map((c) => c.label.toLowerCase()).join(', ') + ' terén is' : '') + '.</p>' +
      (flat.length ? '<p>Változatlan: ' + flat.map((c) => c.label.toLowerCase()).join(', ') + ' — érdemes rákérdezni a konzultáción.</p>' : '') +
      '<p class="small muted">Az alvás javulása egybeesik azzal, hogy a 14. naptól rendszeresen végzed az esti levezető rituálét. Ez együttjárás, nem bizonyított ok-okozat.</p></div>';
  }
  function lineChart(rows) {
    const W = 760, H = 250, L = 30, Rr = 10, T = 10, B = 28;
    const x = (d) => L + (d - 1) / (M.day - 1) * (W - L - Rr);
    const y = (v) => T + (5 - v) / 4 * (H - T - B);
    let g = '';
    [1, 2, 3, 4, 5].forEach((v) => { g += '<line class="grid-line" x1="' + L + '" x2="' + (W - Rr) + '" y1="' + y(v) + '" y2="' + y(v) + '"/><text x="' + (L - 10) + '" y="' + (y(v) + 4) + '" text-anchor="end">' + v + '</text>'; });
    [1, 14, 30, M.day].forEach((d) => { g += '<text x="' + x(d) + '" y="' + (H - 6) + '" text-anchor="middle">' + d + '. nap</text>'; });
    g += '<line x1="' + x(14) + '" x2="' + x(14) + '" y1="' + T + '" y2="' + (H - B) + '" stroke="#C98A3A" stroke-dasharray="3 4" opacity=".6"/><text x="' + (x(14) + 6) + '" y="' + (T + 12) + '" text-anchor="start" style="fill:#A9722A">esti rituálé indul</text>';
    D.metrics.filter((m) => shown.has(m.id)).forEach((m) => {
      const pts = rows.map((r, i) => {
        const win = rows.slice(Math.max(0, i - 4), i + 1).map((w) => w[m.id]);
        return [x(r.day), y(avg(win))];
      });
      g += rows.map((r) => '<circle cx="' + x(r.day).toFixed(1) + '" cy="' + y(r[m.id]).toFixed(1) + '" r="2" fill="' + m.color + '" opacity=".25"/>').join('');
      g += '<polyline fill="none" stroke="' + m.color + '" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round" points="' + pts.map((p) => p.map((n) => n.toFixed(1)).join(',')).join(' ') + '"/>';
    });
    return '<svg class="chart" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Napi bejelentkezések trendje">' + g + '</svg>';
  }

  /* =====================================================================
     ÜGYFÉL — Konzultáció
     ===================================================================== */
  function viewConsult() {
    const a = D.appointment, when = dayDate(a.day);
    after((root) => {
      const form = $('[data-q-form]', root);
      onSend(form, () => {
        const v = form.q.value.trim(); if (!v) return;
        state.questions.push(v.slice(0, 300)); state.sentToMentor = false; save(); render();
      });
      $$('[data-q-del]', root).forEach((b) => b.addEventListener('click', () => { state.questions.splice(Number(b.dataset.qDel), 1); state.sentToMentor = false; save(); render(); }));
      $('[data-send]', root).addEventListener('click', () => { state.sentToMentor = true; save(); render(); toast('Elküldve — Orsolya a konzultáció előtt átnézi.'); });
      $$('[data-slot]', root).forEach((b) => b.addEventListener('click', () => toast('Időpontkérés elküldve: ' + b.dataset.slot + '. Orsolya visszaigazolja.')));
    });
    const slots = [addDays(TODAY, 9), addDays(TODAY, 12), addDays(TODAY, 15)];
    return head('Konzultáció', 'Felkészülés Orsolyával', 'Hogy a konzultáció ideje rólad szóljon, ne az emlékezésről: az app összegyűjti, mi változott, te pedig hozzáírod a kérdéseidet.') +
      '<div class="grid g3">' +
        '<section class="card lav span2"><p class="eyebrow">Következő alkalom</p><h2 style="font-size:32px">' + esc(a.title) + ' — ' + fmt(when, { month: 'long', day: 'numeric', weekday: 'long' }) + '</h2>' +
          '<p class="mt">' + esc(a.mode) + ' · ' + esc(a.with) + '</p><p class="small" style="opacity:.9">' + inDays(a.day - M.day) + ' · A felkészítő összefoglalót 2 nappal előtte Orsolya is megkapja.</p></section>' +
        '<section class="card"><h3>Havi ingyenes konzultáció</h3><p class="small muted mt">' + esc(M.freeConsultation) + '. Kérj időpontot:</p><div class="stack mt">' +
          slots.map((d) => '<button class="btn ghost sm" style="width:100%" type="button" data-slot="' + fmt(d, { month: 'long', day: 'numeric', weekday: 'short' }) + ' 17:00">' + fmt(d, { month: 'long', day: 'numeric', weekday: 'short' }) + ' · 17:00</button>').join('') +
        '</div></section>' +
      '</div>' +
      '<div class="grid g2 mt">' +
        '<section class="card"><div class="card-head"><h2>Kérdéseim</h2><span class="meta">' + state.questions.length + ' kérdés</span></div>' +
          (state.questions.length ? '<ol class="q-list">' + state.questions.map((q, i) => '<li><span>' + esc(q) + '</span><button type="button" aria-label="Kérdés törlése" data-q-del="' + i + '">×</button></li>').join('') + '</ol>' : '<p class="muted">Még nincs kérdésed. Írd le, ami eszedbe jut — semmi sem túl apró.</p>') +
          '<form class="field" data-q-form><input name="q" maxlength="300" placeholder="Új kérdés Orsolyának…" aria-label="Új kérdés"><button class="btn" type="button" data-send-btn aria-label="Kérdés hozzáadása">' + icon('plus') + '</button></form>' +
        '</section>' +
        '<section class="card"><div class="card-head"><h2>Amit Orsolya látni fog</h2><span class="meta">automatikus előkészítő</span></div>' + prepSummary() +
          '<div class="row wrap mt"><button class="btn' + (state.sentToMentor ? ' ghost' : '') + '" type="button" data-send' + (state.sentToMentor ? ' disabled' : '') + '>' + (state.sentToMentor ? '✓ Elküldve Orsolyának' : 'Elküldöm Orsolyának') + '</button><span class="small muted">Csak ez az összefoglaló megy át, a teljes napló nem.</span></div>' +
        '</section></div>';
  }
  function prepSummary(forMentor) {
    const ch = changes().filter((c) => Math.abs(c.delta) >= 0.3).sort((a, b) => b.delta - a.delta);
    const done = todayRituals().length;
    return '<div class="summary"><h4>Változások (első hét → utolsó hét)</h4><ul>' + ch.map((c) => '<li>' + esc(c.label) + ': ' + num(c.from) + ' → ' + num(c.to) + '</li>').join('') + '</ul>' +
      '<h4>Rendszeresség</h4><p>' + allCheckins().length + ' bejelentkezés ' + M.day + ' nap alatt · ' + streak() + ' napos sorozat · ' + state.swapsDone.length + '/' + D.swaps.length + ' otthoni csere' + (forMentor ? '' : ' · ma ' + done + '/' + D.rituals.length + ' rituálé') + '</p>' +
      '<h4>Olajtár</h4><p>' + (lowOils().map((o) => o.name + ' (~' + daysLeft(o) + ' nap)').join(', ') || 'minden olaj kitart') + (state.reorderPlanned.length ? ' · havi rendelésbe betervezve: ' + state.reorderPlanned.map((id) => oilById[id].name).join(', ') : '') + '</p>' +
      '<h4>Kérdések</h4>' + (state.questions.length ? '<ul>' + state.questions.map((q) => '<li>' + esc(q) + '</li>').join('') + '</ul>' : '<p>—</p>') + '</div>';
  }

  /* =====================================================================
     ÜGYFÉL — Közösség és tudás
     ===================================================================== */
  function viewCommunity() {
    after((root) => {
      $$('[data-event]', root).forEach((b) => b.addEventListener('click', () => {
        const set = new Set(state.events); set.has(b.dataset.event) ? set.delete(b.dataset.event) : set.add(b.dataset.event);
        state.events = Array.from(set); save(); render();
        if (set.has(b.dataset.event)) toast('Jelentkezés rögzítve — az emlékeztetőt az app küldi.');
      }));
      $$('[data-lesson]', root).forEach((d) => d.addEventListener('toggle', () => {
        if (d.open && !state.lessonsDone.includes(d.dataset.lesson)) { state.lessonsDone.push(d.dataset.lesson); save(); d.closest('.lesson').classList.add('done'); }
      }));
      $('[data-invite]', root).addEventListener('click', () => {
        const text = 'Gyere velem a Verdea ingyenes „Illóolaj alapok” webinárjára! ' + D.brand.site;
        (function () { try { return navigator.clipboard.writeText(text); } catch (err) { return Promise.reject(err); } })().then(() => toast('Meghívó szövege a vágólapon.'), () => toast(text));
      });
    });
    return head('Közösség és tudás', 'Nem egyedül csinálod', 'Élő alkalmak, közös kihívások és rövid, gyakorlatias leckék — hogy az olajaidat magabiztosan, biztonságosan használd.') +
      '<div class="grid g2">' + D.events.map((e) => {
        const d = new Date(e.date), on = state.events.includes(e.id);
        return '<article class="event"><div class="event-date"><b>' + d.getDate() + '</b><span>' + fmt(d, { month: 'short' }).replace('.', '') + '</span></div><div class="event-body"><span class="pill line" style="align-self:flex-start">' + esc(e.where) + ' · ' + esc(e.time) + '</span><h3>' + esc(e.title) + '</h3><p class="small muted">' + esc(e.text) + '</p>' +
          '<div><button class="btn sm' + (on ? ' ghost' : '') + '" type="button" data-event="' + e.id + '">' + (on ? '✓ Ott leszek' : esc(e.cta)) + '</button></div></div></article>';
      }).join('') + '</div>' +
      '<div class="card-head mt-lg"><h2>Rövid leckék</h2><span class="meta">' + state.lessonsDone.length + ' / ' + D.lessons.length + ' elolvasva</span></div>' +
      '<div class="grid g3">' + D.lessons.map((l) => '<article class="lesson' + (state.lessonsDone.includes(l.id) ? ' done' : '') + '"><div class="row"><span class="pill">' + esc(l.tag) + '</span><span class="small muted">' + l.min + ' perc</span></div><h3>' + esc(l.title) + '</h3>' +
        '<details data-lesson="' + l.id + '"><summary>Elolvasom</summary>' + l.body.map((p) => '<p>' + esc(p) + '</p>').join('') + (l.link ? '<p><a href="' + l.link + '" target="_blank" rel="noopener">Tovább olvasom →</a></p>' : '') + '</details></article>').join('') +
      '</div>' +
      '<div class="grid g2 mt-lg">' +
        '<section class="card lav"><h2>Verdea közösség</h2><p class="mt">Kérdezz, ossz meg recepteket, és csatlakozz a közös kihívásokhoz a stúdió online közösségében.</p><button class="btn dark mt" style="margin-top:18px" type="button" data-toast="Bemutató: a valódi rendszerben itt nyílna meg a közösségi tér.">Csatlakozom</button></section>' +
        '<section class="card"><h2>Hívd meg egy barátodat</h2><p class="mt muted">Ha neked jót tett, oszd meg azzal, akinek fontos lehet: az ingyenes webinár jó első lépés.</p><button class="btn ghost mt" style="margin-top:18px" type="button" data-invite>Meghívó másolása</button></section>' +
      '</div>';
  }

  /* =====================================================================
     ÜGYFÉL — Életerő Kísérő (szabályalapú, biztonsági korlátokkal)
     ===================================================================== */
  let pendingQuestion = null;
  const URGENT = /(mellkas|nem kap(ok)? leveg|légszomj|eszmélet|öngyilk|bántani magam|lenyel|megitta|szájába|szembe (ment|került)|bedagad|csalánkiüt|anafilax|görcsroham)/i;
  const MEDICAL = /(gyógyszer|terhes|várandós|szoptat|betegség|diagnó|gyógyít|meggyógy|vérnyomás|cukorbeteg|inzulin|daganat|rák|epilep|asztm|láz|lelet|vérkép|fertőzés|antibiotik|pajzsmirigy|depresszi|műtét|belsőleg|lenyelni|igyak|kapszul)/i;
  const INTENTS = [
    { re: /(hígít|hány csepp|roll|hordozó|kókuszolaj|bőrre)/i, fn: () => 'Bőrre mindig hígítva:<ul><li><strong>arcra</strong> 1% — 10 ml hordozóolajhoz 2 csepp</li><li><strong>testre</strong> 2% — 10 ml-hez 4 csepp</li><li><strong>gyermekeknek</strong> 0,5% vagy kevesebb, és előbb egyeztess Orsolyával</li></ul>Új olajnál bőrpróba 24 órával előtte. Az Olajtárban van hígítás-kalkulátor is.' },
    { re: /(gyerek|kisfi|kislány|baba|csecsem)/i, fn: () => 'Gyermekek mellett mindig kevesebb a több:<ul><li>diffúzor rövidebb ideig, kevesebb cseppel, jól szellőző szobában</li><li>bőrre csak erősen hígítva (0,5% vagy kevesebb)</li><li>a borsmenta kisgyermek arca közelébe ne kerüljön</li></ul>A gyerekszobára szabott javaslatot kérdezd meg Orsolyától a konzultáción — a kérdésed már szerepel a listádon.' },
    { re: /(macska|kutya|háziállat|cica)/i, fn: () => 'Háziállatok — különösen macskák — érzékenyebbek az illóolajokra. Diffúzorozz rövid ideig, hagyj nekik kijáratot a szobából, és bőrükre, szőrükre ne kerüljön olaj. Konkrét esetben az állatorvos a jó első lépés.' },
    { re: /(hálószob|lakberendez|berendez|bútor|festék|felújít|növény|szoba|otthon)/i, fn: () => { const todo = D.rooms[0].items.filter((i) => !state.roomsDone.includes(i.id)); return 'A tér-auditban ' + state.roomsDone.length + ' / ' + auditItems().length + ' lépésnél tartasz. Az alvásodhoz a hálószobában még ezek segíthetnek:<ul>' + todo.slice(0, 3).map((i) => '<li><strong>' + i.t + '</strong> — ' + i.quick + '</li>').join('') + '</ul>Ha nagyobb átalakításban gondolkodsz, a stúdió partner lakberendezője is segít — az Otthon oldalon jelezheted.'; } },
    { re: /(alv|elalsz|elalud|ébred|este|éjjel|álmatlan)/i, fn: () => { const c = changes().find((x) => x.id === 'alvas'); return 'Az alvásod az első hét óta <strong>' + num(c.from) + ' → ' + num(c.to) + '</strong> lett a naplód szerint. Az esti rutinod:<ul><li>21:30 — „Csendes esték” diffúzor-keverék (3 levendula + 2 tömjén)</li><li>talpmasszázs 1,5%-os levendulás olajjal</li><li>három hála-mondat, képernyő nélkül</li><li>lefekvés előtt 10 perc szellőztetés</li></ul>A hajnali ébredést érdemes Orsolyával átbeszélni — ezt is felírtad.'; } },
    { re: /(energi|fáradt|délután|álmos|reggel)/i, fn: () => 'A délutáni mélypont ellen Orsolya reggeli energia-indítója a fókuszod: víz ébredés után, 5 perc mozgás napfényen, 1 csepp vadnarancs belégzése. Délután: „Délutáni tisztánlátás” keverék (2 borsmenta + 2 citrom) 30 percre, és egy pohár víz.' },
    { re: /(fókusz|koncentr|tanul|munka)/i, fn: () => 'Koncentrációhoz: borsmenta + citrom a diffúzorba 30 percre, közben 50 perc munka, 10 perc szünet. A koncentráció a következő szakasz fő témája lesz — a záró felmérésen visszamérjük.' },
    { re: /(fogy|kifogy|rendel|havi|újra|vásárol)/i, fn: () => { const low = lowOils(); return 'A következő havi rendelésed: <strong>' + fmt(addDays(TODAY, REORDER_DAYS)) + '</strong> (' + inDays(REORDER_DAYS) + ').' + (low.length ? ' Előtte kifogyhat: ' + low.map((o) => '<strong>' + o.name + '</strong> (~' + daysLeft(o) + ' nap)').join(', ') + '.' : ' Minden olajod kitart addig.') + (state.reorderPlanned.length ? ' Betervezve: ' + state.reorderPlanned.map((id) => oilById[id].name).join(', ') + '.' : ' Az Olajtárban egy gombbal betervezheted.'); } },
    { re: /(változ|javul|halad|eredmény|fejlőd|hol tartok)/i, fn: () => { const ch = changes().sort((a, b) => b.delta - a.delta); return 'A naplód alapján (első hét → utolsó hét):<ul>' + ch.map((c) => '<li>' + c.label + ': ' + num(c.from) + ' → ' + num(c.to) + '</li>').join('') + '</ul>Életerő-indexed ' + pillarIndex('baseline') + ' → ' + pillarIndex('now') + '.'; } },
    { re: /(konzult|időpont|orsolya|mentor|találkoz)/i, fn: () => 'A következő alkalom: <strong>' + D.appointment.title + ', ' + fmt(dayDate(D.appointment.day)) + '</strong> (' + inDays(D.appointment.day - M.day) + '). ' + state.questions.length + ' kérdés van a listádon. A Konzultáció oldalon egy gombbal elküldheted Orsolyának az előkészítő összefoglalót.' },
    { re: /(csere|vegyszer|tisztít|takarít|mosó|öblít)/i, fn: () => { const next = D.swaps.find((s) => !state.swapsDone.includes(s.id)); return state.swapsDone.length + ' / ' + D.swaps.length + ' cserénél tartasz.' + (next ? ' Javasolt következő: <strong>' + next.to + '</strong> — ' + next.how : ''); } },
    { re: /(nap|strand|szolárium|fény)/i, fn: () => 'A hidegen sajtolt citrusolajok (pl. citrom, vadnarancs, bergamott) fényérzékenyíthetnek: bőrre vitel után 12 óráig kerüld a napot és a szoláriumot. Diffúzorban nyugodtan használhatod őket.' }
  ];
  function answer(q) {
    if (URGENT.test(q)) return { warn: true, html: '<strong>Ez sürgős helyzetnek hangzik.</strong> Életveszély esetén hívd a <strong>112</strong>-t. Ha illóolaj került szembe: hordozóolajjal (nem vízzel) töröld ki, és kérj orvosi segítséget. Lenyelés esetén hívd az Egészségügyi Toxikológiai Tájékoztató Szolgálatot: <strong>06 80 201 199</strong> (éjjel-nappal ingyenes).', note: 'A Kísérő nem ad egészségügyi tanácsot.' };
    if (MEDICAL.test(q)) return { warn: true, ask: q, html: 'Ez a kérdés egészségügyi döntést érint, ezért erre nem adok választ — ez a <strong>kezelőorvosod</strong> kompetenciája. Várandósság, szoptatás, gyógyszerszedés vagy betegség mellett az illóolajok használatát mindig előbb egyeztesd vele. Orsolyával a konzultáción átbeszélhetitek, hogyan illeszthető a rutinod mindehhez.', note: 'Hozzáadhatom a konzultációs kérdéseidhez.' };
    const oil = D.oils.find((o) => q.toLowerCase().includes(o.name.toLowerCase().slice(0, 5)));
    for (const it of INTENTS) if (it.re.test(q)) return { html: it.fn(q) };
    if (oil) return { html: '<strong>' + oil.name + '</strong> <em>(' + oil.latin + ')</em> — ' + oil.note + '. Te így használod: ' + (D.rituals.filter((r) => r.oil === oil.id).map((r) => r.title.toLowerCase()).join(', ') || 'még nincs rituáléd hozzá') + '. Párosítsd: ' + oil.pairs.map((p) => oilById[p].name.toLowerCase()).join(', ') + '.<ul>' + oil.safety.map((s) => '<li>' + s + '</li>').join('') + '</ul>Készlet: ~' + daysLeft(oil) + ' napra elég.' };
    return { html: 'Ebben most nem tudok pontosan segíteni. Ezekről kérdezhetsz: hígítás, esti rutin, energia, fókusz, olajaid készlete, a változásaid, a konzultáció vagy a tiszta otthon. Minden mást szívesen felírok Orsolyának.', ask: q };
  }
  let chatFresh = 0;
  function viewAssistant() {
    const fresh = chatFresh; chatFresh = 0;
    if (!state.chat.length) state.chat = [{ who: 'bot', html: 'Szia ' + esc(M.firstName) + '! Az Életerő Kísérő vagyok. A saját programodból, olajaidból és naplódból válaszolok — gyakorlati kérdésekben segítek, egészségügyi döntést nem hozok. Miben segíthetek?' }];
    after((root) => {
      const log = $('[data-log]', root), form = $('[data-chat]', root);
      log.scrollTop = log.scrollHeight;
      const ask = (q) => {
        q = q.trim().slice(0, 500); if (!q) return;
        state.chat.push({ who: 'me', html: esc(q) });
        const a = answer(q);
        state.chat.push({ who: 'bot', html: a.html, warn: a.warn, note: a.note, ask: a.ask ? a.ask.slice(0, 300) : null });
        state.chat = state.chat.slice(-30); chatFresh = 2; save(); render();
      };
      onSend(form, () => ask(form.q.value));
      $$('[data-suggest]', root).forEach((b) => b.addEventListener('click', () => ask(b.textContent)));
      $$('[data-add-q]', root).forEach((b) => b.addEventListener('click', () => {
        if (!state.questions.includes(b.dataset.addQ)) state.questions.push(b.dataset.addQ);
        state.sentToMentor = false; save(); b.disabled = true; b.textContent = '✓ Felírva Orsolyának';
      }));
      $('[data-reset]', root).addEventListener('click', () => { state.chat = []; save(); render(); });
      if (pendingQuestion) { const q = pendingQuestion; pendingQuestion = null; ask(q); return; }
      form.q.focus({ preventScroll: true });
    });
    return head('Életerő Kísérő', 'Kérdezz bátran', 'Gyors, gyakorlati válaszok a saját programodból. Ahol orvosi kérdés merül fel, megáll, és jelzi, kihez fordulj.', '<button class="link-btn" type="button" data-reset>Új beszélgetés</button>') +
      '<section class="chat"><div class="chat-log" data-log aria-live="polite">' + state.chat.map((m, i) =>
        '<div class="msg ' + (m.who === 'me' ? 'me' : 'bot') + (m.warn ? ' warn' : '') + (i >= state.chat.length - fresh ? ' in' : '') + '">' + (m.who === 'bot' ? '<span class="who">Életerő Kísérő</span>' : '') + m.html +
        (m.note ? '<small>' + esc(m.note) + '</small>' : '') + (m.ask ? '<div style="margin-top:8px"><button class="btn ghost sm" type="button" data-add-q="' + esc(m.ask) + '"' + (state.questions.includes(m.ask) ? ' disabled>✓ Felírva Orsolyának' : '>Felírom Orsolyának') + '</button></div>' : '') + '</div>').join('') + '</div>' +
        '<form class="chat-form" data-chat><div class="suggest">' + ['Hogyan hígítsak?', 'Mi változott eddig?', 'Mit tegyek, ha hajnalban felébredek?', 'Mikor fogy ki a levendulám?', 'Szedhetem gyógyszer mellett?'].map((s) => '<button type="button" data-suggest>' + s + '</button>').join('') + '</div>' +
        '<div class="field" style="margin:0"><input name="q" maxlength="500" placeholder="Írd ide a kérdésed…" aria-label="Kérdés" autocomplete="off"><button class="btn" type="button" data-send-btn>Küldés</button></div></form></section>';
  }

  /* =====================================================================
     MENTOR — Áttekintés
     ===================================================================== */
  const NEXT_PROGRAM = { 'Életerő 90': 'Életerő Megtartó: havi konzultáció + havi rendelés', 'Tiszta otthon 30': 'Otthon, ami táplál 30', 'Otthon, ami táplál 30': 'Életerő 90', 'Csendes esték 21': 'Életerő 90', 'Fókusz 30': 'Életerő 90' };
  const first = (n) => n.split(' ').slice(-1)[0];
  function queue() {
    const q = [];
    D.clients.forEach((c) => {
      const left = c.length - c.day;
      if (c.id === M.id && state.sentToMentor) q.push({ id: 'prep-' + c.id, c, tone: 'lav', ic: 'msg', pr: 0, title: first(c.name) + ' elküldte a konzultáció-előkészítőjét', text: state.questions.length + ' kérdés · ' + fmt(dayDate(D.appointment.day)), act: 'Megnyitom', open: true });
      if (c.lastCheckin >= 4) q.push({ id: 'quiet-' + c.id, c, tone: 'rose', ic: 'bell', pr: 1, title: first(c.name) + ' ' + c.lastCheckin + ' napja nem jelentkezett', text: c.program + ' · ' + c.day + '. nap · heti aktivitás ' + c.adherence + '%', act: 'Kedves üzenet' });
      if (left >= 0 && left <= 3) q.push({ id: 'end-' + c.id, c, tone: 'terra', ic: 'loop', pr: 2, title: first(c.name) + ' programja ' + (left ? left + ' nap múlva' : 'ma') + ' zárul', text: 'Javasolt folytatás: ' + NEXT_PROGRAM[c.program] + ' · index ' + c.indexStart + ' → ' + c.indexNow, act: 'Folytatás ajánlása' });
      if (c.next && c.next.day - c.day >= 0 && c.next.day - c.day <= 7 && /konzult|utánkövet/i.test(c.next.label) && !(c.id === M.id && state.sentToMentor)) q.push({ id: 'appt-' + c.id, c, tone: 'lav', ic: 'calendar', pr: 3, title: first(c.name) + ': ' + c.next.label.toLowerCase() + ' ' + inDays(c.next.day - c.day), text: 'Az előkészítő összefoglaló elkészült', act: 'Megnyitom', open: true });
      const lowOnes = c.low.filter(([, d]) => c.reorder != null && d < c.reorder);
      if (c.id === M.id) {
        const notPlanned = lowOils().filter((o) => !state.reorderPlanned.includes(o.id));
        if (notPlanned.length) q.push({ id: 'reorder-' + c.id + '-' + notPlanned.length, c, tone: 'amber', ic: 'bag', pr: 4, title: first(c.name) + ': ' + notPlanned.map((o) => o.name.toLowerCase()).join(', ') + ' kifogy a havi rendelés előtt', text: 'Havi rendelés ' + inDays(c.reorder) + ' · még nincs betervezve', act: 'Emlékeztető' });
      } else if (lowOnes.length) q.push({ id: 'reorder-' + c.id, c, tone: 'amber', ic: 'bag', pr: 4, title: first(c.name) + ': ' + lowOnes.map(([n]) => n.toLowerCase()).join(', ') + ' kifogy a havi rendelés előtt', text: 'Havi rendelés ' + inDays(c.reorder) + ' · ' + lowOnes.map(([n, d]) => n + ' ~' + d + ' nap').join(', '), act: 'Emlékeztető' });
      if (c.id === M.id && state.homeInterest) q.push({ id: 'home-' + c.id, c, tone: 'sage', ic: 'home', pr: 1, title: first(c.name) + ' érdeklődik az online otthon-konzultáció iránt', text: 'Tér-audit ' + state.roomsDone.length + '/' + auditItems().length + ' · fókusz: hálószoba és alvás · partner lakberendező', act: 'Időpontot ajánlok' });
      if (c.home) q.push({ id: 'home-' + c.id, c, tone: 'sage', ic: 'home', pr: 5, title: first(c.name) + ': otthon-konzultáció lehetőség', text: c.home + ' · partner lakberendező', act: 'Időpontot ajánlok' });
      if (c.referrals) q.push({ id: 'ref-' + c.id, c, tone: 'sage', ic: 'heart', pr: 5, title: first(c.name) + ' ' + c.referrals + ' ismerősének ajánlotta a stúdiót', text: 'Jó pillanat egy köszönő üzenetre — és arra, hogy megkérdezd, érdekli-e az ajánlói program.', act: 'Megköszönöm' });
    });
    return q.sort((a, b) => a.pr - b.pr);
  }

  let queueAll = false;
  function viewMentorHome() {
    const cl = D.clients;
    const act = Math.round(avg(cl.map((c) => c.adherence)));
    const imp = avg(cl.map((c) => c.indexNow - c.indexStart));
    const reorderSoon = cl.filter((c) => c.reorder != null && c.reorder <= 14).length;
    const ending = cl.filter((c) => c.length - c.day <= 10).length;
    const items = queue();
    const open = items.filter((x) => !state.queueDone.includes(x.id));
    after((root) => {
      $$('[data-q-act]', root).forEach((b) => b.addEventListener('click', () => {
        const it = items.find((x) => x.id === b.dataset.qAct);
        if (it.open) { openClient(it.c.id); return; }
        state.queueDone.push(it.id); save(); render(); toast('Kész: ' + it.act.toLowerCase() + ' — ' + it.c.name);
      }));
      $$('[data-client]', root).forEach((el) => el.addEventListener('click', () => openClient(el.dataset.client)));
      const all = $('[data-q-all]', root); if (all) all.addEventListener('click', () => { queueAll = !queueAll; render(); });
    });
    const byProgram = D.programs.map((p) => ({ p, n: cl.filter((c) => c.program === p.title).length }));
    return head('Mentor munkatér', 'Jó reggelt, Orsolya!', 'Egy pillantás alatt: kinek kell ma figyelem, kinek fogynak el az olajai, és kinek a programja ér véget — hogy egyik ügyfél se csússzon ki a kezedből.') +
      '<div class="kpis">' +
        '<div class="kpi stat"><span>Aktív ügyfelek</span><b>' + cl.length + '</b><span>' + new Set(cl.map((c) => c.program)).size + ' programban</span></div>' +
        '<div class="kpi stat"><span>Heti aktivitás</span><b>' + act + '<small>%</small></b><span>rituálék + bejelentkezések</span></div>' +
        '<div class="kpi stat"><span>Átlagos Életerő-javulás</span><b>+' + num(imp, 0) + '</b><span class="delta">indexpont a kezdéshez képest</span></div>' +
        '<div class="kpi stat"><span>Havi rendelés 14 napon belül</span><b>' + reorderSoon + '</b><span>' + ending + ' program zárul 10 napon belül</span></div>' +
      '</div>' +
      '<div class="grid g3">' +
        '<section class="card span2"><div class="card-head"><h2>Ma figyelmet kér</h2><span class="meta">' + open.length + ' teendő</span></div>' +
          items.filter((it, i) => queueAll || i < 8).map((it) => '<div class="queue-item' + (state.queueDone.includes(it.id) ? ' done' : '') + '"><span class="ic ' + it.tone + '">' + icon(it.ic) + '</span><div><strong>' + esc(it.title) + '</strong><p>' + esc(it.text) + '</p></div>' +
            (state.queueDone.includes(it.id) ? '<span class="pill sage">✓ kész</span>' : '<button class="btn ' + (it.open ? 'lav' : 'ghost') + ' sm" type="button" data-q-act="' + it.id + '">' + esc(it.act) + '</button>') + '</div>').join('') +
          (items.length > 8 ? '<button class="link-btn mt" type="button" data-q-all>' + (queueAll ? 'Kevesebb' : 'Mind a ' + items.length + ' teendő') + '</button>' : '') +
        '</section>' +
        '<div class="stack" style="margin:0">' +
          '<section class="card"><div class="card-head"><h3>Programok</h3></div><ul class="change-list">' + byProgram.map(({ p, n }) => '<li><span>' + esc(p.title) + '</span><strong>' + n + '</strong><div class="bar"><i style="left:0;width:' + (n / cl.length * 100) + '%;background:var(--lav)"></i></div></li>').join('') + '</ul></section>' +
          '<section class="card mist"><h3>Miért működik?</h3><p class="small mt">Az ügyfelek naponta használják az olajaikat, mert az app rituálékba szervezi őket. A rendszeres használatból lesz eredmény — és az eredményből hosszú kapcsolat: havi rendelés, folytató program, ajánlás.</p></section>' +
        '</div>' +
      '</div>' +
      '<div class="card-head mt-lg"><h2>Legutóbbi aktivitás</h2><button class="link-btn" type="button" data-go="mentor/ugyfelek">Összes ügyfél →</button></div>' +
      '<div class="grid g4">' + cl.filter((c) => c.lastCheckin === 0).slice(0, 4).map((c) => '<button type="button" class="card" style="text-align:left" data-client="' + c.id + '"><div class="person"><span class="avatar">' + initials(c.name) + '</span><div><strong>' + esc(c.name) + '</strong><p class="small muted">' + esc(c.program) + ' · ' + c.day + '. nap</p></div></div><p class="small mt">' + (c.id === M.id && state.checkin ? 'Ma kitöltötte a napi bejelentkezést.' : 'Ma bejelentkezett · aktivitás ' + c.adherence + '%') + '</p></button>').join('') + '</div>';
  }
  const initials = (n) => n.split(' ').map((p) => p[0]).join('').slice(0, 2);

  /* =====================================================================
     MENTOR — Ügyfelek + ügyfél-adatlap
     ===================================================================== */
  let clientFilter = { q: '', program: 'Mind' };
  function viewClients() {
    const programs = ['Mind'].concat(D.programs.map((p) => p.title));
    const list = D.clients.filter((c) => (clientFilter.program === 'Mind' || c.program === clientFilter.program) && c.name.toLowerCase().includes(clientFilter.q.toLowerCase()));
    after((root) => {
      const s = $('[data-search]', root);
      s.addEventListener('input', () => { clientFilter.q = s.value; render(); const n = $('[data-search]'); n.focus(); n.setSelectionRange(n.value.length, n.value.length); });
      $$('[data-prog]', root).forEach((b) => b.addEventListener('click', () => { clientFilter.program = b.dataset.prog; render(); }));
      $$('tr[data-client]', root).forEach((tr) => {
        tr.addEventListener('click', () => openClient(tr.dataset.client));
        tr.addEventListener('keydown', (e) => { if (e.key === 'Enter') openClient(tr.dataset.client); });
      });
    });
    const status = (c) => c.lastCheckin >= 4 ? '<span class="pill rose">csendes</span>' : c.length - c.day <= 3 ? '<span class="pill terra">zárás előtt</span>' : c.day <= 14 ? '<span class="pill">indulás</span>' : '<span class="pill sage">lendületben</span>';
    return head('Ügyfelek', 'Az ügyfeleid', 'Minden ügyfél egy sorban: hol tart, mennyire aktív, mennyit fejlődött, és mi a következő lépés.') +
      '<div class="row wrap" style="margin-bottom:16px"><input class="input" style="max-width:280px" data-search placeholder="Keresés név szerint…" value="' + esc(clientFilter.q) + '" aria-label="Keresés">' +
        '<div class="swap-areas" style="margin:0">' + programs.map((p) => '<button class="chip" type="button" data-prog="' + esc(p) + '" aria-pressed="' + (clientFilter.program === p) + '">' + esc(p) + '</button>').join('') + '</div></div>' +
      '<div class="table-wrap"><table><thead><tr><th>Ügyfél</th><th>Program</th><th>Állapot</th><th>Aktivitás (7 nap)</th><th>Életerő-index</th><th>Utolsó bejelentkezés</th><th>Havi rendelés</th><th>Következő</th></tr></thead><tbody>' +
        list.map((c) => '<tr data-client="' + c.id + '" tabindex="0"><td><div class="person"><span class="avatar">' + initials(c.name) + '</span><strong>' + esc(c.name) + '</strong></div></td>' +
          '<td>' + esc(c.program) + '<div class="small muted">' + c.day + '. / ' + c.length + ' nap</div></td><td>' + status(c) + '</td>' +
          '<td><span class="mini' + (c.adherence < 60 ? ' warn' : '') + '"><span style="width:' + c.adherence + '%"></span></span>' + c.adherence + '%</td>' +
          '<td>' + c.indexStart + ' → <strong>' + c.indexNow + '</strong></td>' +
          '<td>' + (c.lastCheckin === 0 ? 'ma' : c.lastCheckin + ' napja') + '</td>' +
          '<td>' + (c.reorder == null ? '<span class="muted">—</span>' : inDays(c.reorder)) + '</td>' +
          '<td>' + esc(c.next.label) + '<div class="small muted">' + inDays(Math.max(0, c.next.day - c.day)) + '</div></td></tr>').join('') +
      '</tbody></table></div>' + (list.length ? '' : '<p class="muted mt">Nincs találat.</p>');
  }

  let closeTimer = 0;
  function openClient(id) {
    const c = D.clients.find((x) => x.id === id); if (!c) return;
    const isReka = c.id === M.id;
    const layer = $('#layer');
    const close = () => {
      document.removeEventListener('keydown', onKey);
      layer.classList.add('closing');
      closeTimer = setTimeout(() => { layer.innerHTML = ''; layer.classList.remove('closing'); }, 320);
    };
    const onKey = (e) => { if (e.key === 'Escape') close(); };
    const weakest = isReka ? D.pillars.slice().sort((a, b) => a.now - b.now)[0].label : 'mozgás és stresszkezelés';
    clearTimeout(closeTimer); layer.classList.remove('closing');
    layer.innerHTML = '<div class="drawer-back" data-close></div><aside class="drawer" role="dialog" aria-modal="true" aria-labelledby="dr-h">' +
      '<div class="drawer-head"><span class="avatar">' + initials(c.name) + '</span><div><h2 id="dr-h">' + esc(c.name) + '</h2><p class="small">' + esc(c.program) + ' · ' + c.day + '. nap a ' + c.length + '-ből</p></div><button class="close" type="button" aria-label="Bezárás" data-close>×</button></div>' +
      '<div class="drawer-body">' +
        '<div class="kpis k3" style="margin:0"><div class="kpi stat"><span>Index</span><b>' + c.indexNow + '</b><span class="delta">+' + (c.indexNow - c.indexStart) + '</span></div><div class="kpi stat"><span>Aktivitás</span><b>' + c.adherence + '<small>%</small></b><span>7 nap</span></div><div class="kpi stat"><span>Bejelentkezés</span><b style="font-size:26px">' + (c.lastCheckin === 0 ? 'ma' : c.lastCheckin + ' n.') + '</b><span>utoljára</span></div></div>' +
        '<section class="card"><div class="card-head"><h3>Konzultáció-előkészítő</h3><span class="meta">' + esc(c.next.label) + ' · ' + inDays(Math.max(0, c.next.day - c.day)) + '</span></div>' +
          (isReka ? prepSummary(true) + (state.sentToMentor ? '<p class="small mt" style="color:#3F6B58">✓ Réka maga is elküldte és jóváhagyta.</p>' : '<p class="small muted mt">Réka még nem küldte el — ez az app által összeállított vázlat.</p>')
            : '<div class="summary"><h4>Változás</h4><p>Életerő-index ' + c.indexStart + ' → ' + c.indexNow + ' (' + (c.indexNow - c.indexStart >= 10 ? 'szép javulás' : 'lassú haladás') + ').</p><h4>Rendszeresség</h4><p>Heti aktivitás ' + c.adherence + '%, utolsó bejelentkezés ' + (c.lastCheckin === 0 ? 'ma' : c.lastCheckin + ' napja') + '.</p><h4>Javasolt téma</h4><p>' + (c.adherence < 60 ? 'Mi akadályozza a rituálékat? Egyszerűsítés: 1 reggeli + 1 esti lépés.' : 'A következő fókusz: ' + weakest + '.') + '</p></div>') +
        '</section>' +
        '<section class="card"><h3>Olajtár és havi rendelés</h3><ul class="change-list mt">' +
          (isReka ? D.oils.map((o) => '<li><span>' + esc(o.name) + (state.reorderPlanned.includes(o.id) ? ' <span class="pill sage">betervezve</span>' : '') + '</span><span class="' + (runsOutBeforeReorder(o) ? 'pill terra' : 'small muted') + '">~' + daysLeft(o) + ' nap</span></li>').join('')
            : (c.low.length ? c.low.map(([n, d]) => '<li><span>' + esc(n) + '</span><span class="pill ' + (c.reorder != null && d < c.reorder ? 'terra' : 'line') + '">~' + d + ' nap</span></li>').join('') : '<li><span class="muted">Nincs fogyóban lévő olaj</span></li>')) +
          '</ul><p class="small muted mt">Havi rendelés: ' + (c.reorder == null ? 'nincs beállítva — jó téma a következő beszélgetéshez' : inDays(c.reorder)) + '</p></section>' +
        (c.home || (isReka && state.homeInterest) ? '<section class="card"><h3>Otthon · partner lakberendező</h3><p class="mt">' + esc(c.home || 'Érdeklődik az online otthon-konzultáció iránt; tér-audit ' + state.roomsDone.length + '/' + auditItems().length + ', fókusz a hálószoba.') + '</p></section>' : '') +
        (c.note ? '<section class="card cream"><h3>Saját jegyzet</h3><p class="mt">' + esc(c.note) + '</p></section>' : '') +
        '<div class="row wrap"><button class="btn" type="button" data-toast="Üzenet elküldve ' + esc(first(c.name)) + ' részére az appban.">Üzenet az appban</button><button class="btn ghost" type="button" data-toast="Javaslat elküldve: ' + esc(NEXT_PROGRAM[c.program]) + '">Folytatás ajánlása</button></div>' +
      '</div></aside>';
    $$('[data-close]', layer).forEach((b) => b.addEventListener('click', close));
    $$('[data-toast]', layer).forEach((el) => el.addEventListener('click', () => toast(el.dataset.toast)));
    document.addEventListener('keydown', onKey);
    $('.close', layer).focus();
  }

  /* =====================================================================
     MENTOR — Havi rendelések
     ===================================================================== */
  function viewReorders() {
    const rows = [];
    D.clients.forEach((c) => {
      if (c.id === M.id) D.oils.filter(runsOutBeforeReorder).forEach((o) => rows.push({ c, oil: o.name, d: daysLeft(o), planned: state.reorderPlanned.includes(o.id) }));
      else c.low.forEach(([n, d]) => rows.push({ c, oil: n, d, planned: false }));
    });
    rows.sort((a, b) => a.d - b.d);
    const risk = rows.filter((r) => r.c.reorder == null || r.d < r.c.reorder);
    const noReorder = D.clients.filter((c) => c.reorder == null);
    return head('Havi rendelések', 'Fogyó olajok, időben', 'A rituálékból becsült fogyás alapján látod, kinek mi fogy ki — még a havi rendelése előtt. Nem eladás, hanem gondoskodás: senki ne maradjon az esti levendulája nélkül.') +
      '<div class="kpis k3"><div class="kpi stat"><span>Fogyóban lévő olaj</span><b>' + rows.length + '</b><span>' + new Set(rows.map((r) => r.c.id)).size + ' ügyfélnél</span></div>' +
        '<div class="kpi stat"><span>Kifogy a rendelés előtt</span><b>' + risk.length + '</b><span>emlékeztető javasolt</span></div>' +
        '<div class="kpi stat"><span>Nincs havi rendelése</span><b>' + noReorder.length + '</b><span>' + noReorder.map((c) => first(c.name)).join(', ') + '</span></div></div>' +
      '<div class="table-wrap"><table><thead><tr><th>Ügyfél</th><th>Olaj</th><th>Elég még</th><th>Havi rendelés</th><th>Helyzet</th></tr></thead><tbody>' +
        rows.map((r) => {
          const late = r.c.reorder == null || r.d < r.c.reorder;
          return '<tr data-client="' + r.c.id + '"><td><div class="person"><span class="avatar">' + initials(r.c.name) + '</span>' + esc(r.c.name) + '</div></td><td>' + esc(r.oil) + '</td><td>~' + r.d + ' nap</td><td>' + (r.c.reorder == null ? '—' : inDays(r.c.reorder)) + '</td><td>' +
            (r.planned ? '<span class="pill sage">ügyfél betervezte</span>' : late ? '<span class="pill terra">kifogy előtte</span>' : '<span class="pill line">időben</span>') + '</td></tr>';
        }).join('') + '</tbody></table></div>' +
      '<section class="card mt"><div class="card-head"><h3>Üzenetsablon</h3><span class="meta">az ügyfél appjában jelenik meg</span></div><div class="summary"><p>Szia {név}! Az Olajtárad szerint a(z) {olaj} kb. {nap} nap múlva elfogy, a havi rendelésed pedig {dátum}. Szeretnéd, hogy betegyük? Ha kérdésed van a használatáról, írj nyugodtan. — Orsolya</p></div></section>';
  }

  /* =====================================================================
     MENTOR — Megtartás
     ===================================================================== */
  function viewRetention() {
    const lanes = [
      { t: 'Indulás', s: '1–14. nap — a szokások most alakulnak', f: (c) => c.day <= 14 },
      { t: 'Lendületben', s: 'a program közepe', f: (c) => c.day > 14 && c.length - c.day > 10 },
      { t: 'Zárás előtt', s: '10 napon belül véget ér', f: (c) => c.length - c.day <= 10 && c.length - c.day > 0 },
      { t: 'Döntés', s: 'ma zárul — következő lépés', f: (c) => c.length - c.day <= 0 }
    ];
    after((root) => $$('[data-client]', root).forEach((el) => el.addEventListener('click', () => openClient(el.dataset.client))));
    return head('Megtartás', 'Minden program egy következő lépéssel zárul', 'A legtöbb ügyfél nem azért esik ki, mert nem működött — hanem mert senki nem kérdezte meg, mi legyen utána. Itt látod, kinél jön el ez a pillanat.') +
      '<div class="pipeline">' + lanes.map((l) => {
        const cs = D.clients.filter(l.f);
        return '<section class="lane"><div class="lane-head"><h3>' + l.t + ' <span class="muted">· ' + cs.length + '</span></h3><p>' + l.s + '</p></div><div class="lane-body">' +
          cs.map((c) => '<button type="button" class="lane-card" style="text-align:left" data-client="' + c.id + '"><strong>' + esc(c.name) + '</strong>' + esc(c.program) + ' · ' + c.day + '/' + c.length +
            '<div class="row"><span class="mini' + (c.adherence < 60 ? ' warn' : '') + '"><span style="width:' + c.adherence + '%"></span></span><span class="small">' + c.adherence + '%</span></div>' +
            (l.t === 'Zárás előtt' || l.t === 'Döntés' ? '<p class="small mt" style="color:var(--terra-deep)">→ ' + esc(NEXT_PROGRAM[c.program]) + '</p>' : '') +
            (c.lastCheckin >= 4 ? '<p class="small" style="color:var(--rose)">' + c.lastCheckin + ' napja csendes</p>' : '') + '</button>').join('') +
        '</div></section>';
      }).join('') + '</div>' +
      '<div class="band mt-lg"><h2>A megtartás logikája</h2><p>Belépő program → Életerő 90 → Megtartó tagság havi konzultációval és havi rendeléssel → ajánlás, közösség, ajánlói program.</p></div>';
  }

  /* =====================================================================
     MENTOR — Programok
     ===================================================================== */
  function viewPrograms() {
    return head('Programok', 'Programsablonok', 'Egyszer megírod, és minden ügyfél ugyanazt a minőségű, lépésről lépésre haladó kíséretet kapja — a te hangodon.') +
      '<div class="grid g2">' + D.programs.map((p) => {
        const n = D.clients.filter((c) => c.program === p.title).length;
        return '<section class="card"><div class="card-head"><h2>' + esc(p.title) + '</h2>' + (n ? '<span class="pill">' + n + ' aktív ügyfél</span>' : '<span class="pill terra">új program</span>') + '</div><p class="muted">' + esc(p.text) + '</p>' +
          '<div class="row wrap mt">' + p.parts.map((x) => '<span class="pill line">' + esc(x) + '</span>').join('') + '</div>' +
          '<div class="row mt"><span class="small muted">' + p.length + ' nap</span><span class="spacer"></span><button class="btn ghost sm" type="button" data-toast="A programszerkesztő a következő fejlesztési körben érkezik.">Szerkesztés</button></div></section>';
      }).join('') + '</div>';
  }

  /* =====================================================================
     Bemutató-nyitó
     ===================================================================== */
  function intro() {
    const layer = $('#layer');
    const li = (t) => '<li>' + icon('check') + '<span>' + t + '</span></li>';
    layer.innerHTML = '<div class="intro-back" role="dialog" aria-modal="true" aria-labelledby="in-h"><div class="intro">' +
      '<div class="intro-top">' + BRAND_MARK.replace('class="brand-mark"', 'class="brand-mark" style="width:56px;height:56px"') + '<div><h1 id="in-h">Verdea Életerő</h1><p>' + esc(D.brand.tagline) + ' — személyes mentori kísérettel</p></div></div>' +
      '<div class="intro-grid">' +
        '<div class="intro-col"><h2>Az ügyfélnek</h2><ul>' +
          li('Napi rituálék reggelre, napközbenre, estére — a programból napi szokás lesz') +
          li('90 napos út négy szakaszban, mindig csak a következő lépéssel') +
          li('Olajtár készletbecsléssel, hígítás-kalkulátorral és biztonsági tudnivalókkal') +
          li('Otthon, ami táplál: 18 csere a tiszta otthonért és tér-audit természetközeli tervezési elvekkel') +
          li('30 másodperces napi bejelentkezés, és ebből: „Mi változott?”') +
          li('Konzultáció-előkészítés és Életerő Kísérő, amely orvosi kérdésnél megáll') +
        '</ul><button class="btn" type="button" data-start="ugyfel">Ügyfélként nézem</button></div>' +
        '<div class="intro-col"><h2>A stúdiónak</h2><ul>' +
          li('Egy listában, kinek kell ma figyelem: csendes ügyfelek, közelgő konzultációk') +
          li('Fogyó olajok előrejelzése a havi rendelés előtt — gondoskodásként, nem tolakodva') +
          li('Előkészített konzultációk: rövidebb felkészülés, mélyebb beszélgetés') +
          li('Megtartás: minden program végén egy javasolt következő lépés') +
          li('Ajánlások és leendő ajánlói partnerek felismerése') +
          li('Egy úton az életmód-mentorálás, a termékek rendszeres használata és a természetközeli otthon') +
          li('Programsablonok, amikkel több ügyfelet kísérhet ugyanolyan minőségben') +
        '</ul><button class="btn lav" type="button" data-start="mentor">Mentorként nézem</button></div>' +
      '</div><p class="intro-foot">Koncepció-bemutató kitalált adatokkal. Wellness- és életmód-kísérő, nem orvosi eszköz. A beírt adatok csak ebben a böngészőben maradnak.</p></div></div>';
    $$('[data-start]', layer).forEach((b) => b.addEventListener('click', () => {
      state.introSeen = true; save(); layer.innerHTML = '';
      go(b.dataset.start, b.dataset.start === 'mentor' ? 'attekintes' : 'ma');
    }));
    $('[data-start]', layer).focus();
  }

  /* ---------- indulás ---------- */
  document.addEventListener('click', (e) => { if (e.target.closest('[data-intro]')) intro(); });
  // A belső #/… linkek ne navigáljanak (beágyazott keretben a szülőoldalra vinnének).
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#/"]'); if (!a) return;
    e.preventDefault();
    const [, role, page] = a.getAttribute('href').split('/');
    go(role, page);
  });
  window.addEventListener('hashchange', () => { if (location.hash !== current && /^#\/(ugyfel|mentor)/.test(location.hash)) { current = location.hash; render(); } });
  render();
  if (!state.introSeen) intro();
})();
