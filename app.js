'use strict';

/* =========================== أدوات عامة =========================== */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ms = (n, cls = '') => `<span class="ms ${cls}">${esc(n)}</span>`;
const KEY = 'raqq_';

const store = {
  get(k, d) { try { const v = localStorage.getItem(KEY + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(KEY + k, JSON.stringify(v)); } catch (e) {} },
  del(k) { try { localStorage.removeItem(KEY + k); } catch (e) {} },
};

const S = {
  consent: store.get('privacy_accepted_v1', false),
  dev: store.get('is_dev_logged_in', false),
  devPass: store.get('dev_password', APP.devPasswordDefault),
  night: store.get('night', false),
  writtenTab: 0,
  adhkarQuery: '',
  policyLang: 'ar',
  audioCustom: store.get('audio_custom', []),
  contactCustom: store.get('contacts_custom', null),
  bookCustom: store.get('books_custom', []),
  bookingPhone: store.get('booking_phone', APP.whatsappNumber),
  visitorCount: store.get('visitor_count', 0),
  localVisits: store.get('local_visits', 0),
};

let ADHKAR = { totalPages: 96, topics: [] };
const textCache = {};
let toastTimer;

function toast(msg, err = false) {
  const t = $('#toast');
  t.textContent = msg;
  t.className = 'toast show' + (err ? ' err' : '');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => (t.className = 'toast'), 2800);
}

function openModalRaw(html) { $('#modal-card').innerHTML = html; $('#modal').classList.remove('hidden'); }
function closeModal() { $('#modal').classList.add('hidden'); }
$('#modal').addEventListener('click', (e) => { if (e.target.id === 'modal') closeModal(); });

function openModal(title, body, onSave, saveLabel = 'حفظ') {
  openModalRaw(`<h3>${esc(title)}</h3>${body}<div class="modal-actions">
    <button class="btn primary" id="modal-save">${esc(saveLabel)}</button>
    <button class="btn ghost" id="modal-cancel">إلغاء</button></div>`);
  $('#modal-cancel').onclick = closeModal;
  $('#modal-save').onclick = () => { if (onSave() !== false) closeModal(); };
}

function confirmModal(title, msg, onYes) {
  openModalRaw(`<h3>${esc(title)}</h3><p class="muted" style="line-height:1.8;font-size:14px">${esc(msg)}</p>
    <div class="modal-actions"><button class="btn primary" id="modal-save">نعم، متابعة</button>
    <button class="btn ghost" id="modal-cancel">إلغاء</button></div>`);
  $('#modal-cancel').onclick = closeModal;
  $('#modal-save').onclick = () => { closeModal(); onYes(); };
}

async function loadText(path) {
  if (textCache[path]) return textCache[path];
  const r = await fetch(path);
  if (!r.ok) throw new Error('load failed: ' + path);
  const t = await r.text();
  textCache[path] = t;
  return t;
}

/* مطابق تماماً لدالة flowArabicText في lib/core/text_layout.dart */
function flowArabicText(raw, preserveNumberedLists = false) {
  let s = raw.replace(/\r\n/g, '\n').replace(/\r/g, '\n').trim();
  if (!s) return '';
  const blocks = s.split(/\n\s*\n/);
  const paras = [];
  for (const b of blocks) {
    const lines = b.split('\n').map((l) => l.trim()).filter(Boolean);
    if (!lines.length) continue;
    let joined = lines.join(' ');
    if (preserveNumberedLists) joined = joined.replace(/\s+([٠-٩]{1,2}\s*[-.)])/g, '\n$1');
    paras.push(joined);
  }
  return paras.join('\n\n');
}

function loading() { return '<div class="loading">جارٍ تحميل المحتوى…</div>'; }

/* =========================== عدّاد الزائرين =========================== */
const VISITOR_API = 'https://countapi.mileshilliard.com/api/v1';

async function fetchVisitorCount(increment = false) {
  const url = `${VISITOR_API}/${increment ? 'hit' : 'get'}/${APP.visitorKey}`;
  const r = await fetch(url, { cache: 'no-store' });
  const d = await r.json();
  if (d && d.value != null) {
    S.visitorCount = parseInt(d.value, 10) || 0;
    store.set('visitor_count', S.visitorCount);
  }
  return S.visitorCount;
}

async function trackVisit() {
  S.localVisits += 1;
  store.set('local_visits', S.localVisits);
  let counted = false;
  try { counted = sessionStorage.getItem(KEY + 'visit_session') === '1'; } catch (e) {}
  try {
    await fetchVisitorCount(!counted);
    if (!counted) sessionStorage.setItem(KEY + 'visit_session', '1');
  } catch (e) { /* يعمل الموقع بالقيمة المحفوظة عند انقطاع الإنترنت */ }
  updateVisitorLabels();
}

function updateVisitorLabels() {
  $$('[data-visitor-count]').forEach((e) => (e.textContent = String(S.visitorCount)));
  $$('[data-local-visits]').forEach((e) => (e.textContent = String(S.localVisits)));
}

/* =========================== التوجيه =========================== */
function parseRoute() {
  let h = location.hash.replace(/^#\/?/, '');
  if (!h) h = 'home';
  const [path, qs] = h.split('?');
  const params = {};
  if (qs) qs.split('&').forEach((p) => { const i = p.indexOf('='); if (i > 0) params[p.slice(0, i)] = decodeURIComponent(p.slice(i + 1).replace(/\+/g, ' ')); });
  return { name: path || 'home', params };
}
function go(route) { location.hash = '#/' + route; }
function goPdf(title, file, page) { go('pdf?title=' + encodeURIComponent(title) + '&file=' + encodeURIComponent(file) + '&page=' + page); }

const NAV_OF = {
  home: 'home', about: 'home', ruqyah: 'home', sihr: 'home', ayn: 'home', alamat: 'home', baramij: 'home', saraa: 'home',
  written: 'written', audio: 'written', adhkar: 'adhkar', books: 'books', booking: 'home', contact: 'contact',
  privacy: 'home', dev: 'home', devlogin: 'home', pdf: 'home', index: 'adhkar',
};

function appbar(title, actions = '', withBack = true) {
  $('#appbar-title').textContent = title;
  $('#appbar-actions').innerHTML = actions;
  $('#btn-back').style.visibility = withBack ? 'visible' : 'hidden';
}
function nightAction() {
  return `<button class="icon-btn" id="night-toggle" aria-label="تبديل الوضع الليلي">${ms(S.night ? 'brightness_7' : 'brightness_4')}</button>`;
}
function bindNight(route) {
  const b = $('#night-toggle');
  if (b) b.onclick = () => { S.night = !S.night; store.set('night', S.night); go(route); };
}

function render() {
  const { name, params } = parseRoute();
  if (!S.consent) {
    $('#consent').classList.remove('hidden');
    $('#app').classList.add('hidden');
    return;
  }
  $('#consent').classList.add('hidden');
  $('#app').classList.remove('hidden');
  queueMicrotask(updateVisitorLabels);

  const isNightScreen = ['about', 'written'].includes(name) || name === 'simple';
  document.body.classList.toggle('night', isNightScreen && S.night);

  $$('#bottomnav a').forEach((a) => a.classList.toggle('active', a.dataset.nav === (NAV_OF[name] || name)));
  $$('#sidebar a').forEach((a) => {
    const id = a.dataset.side;
    const active = id === name || (name === 'simple' && id === params.key) || (name === 'devlogin' && id === 'dev');
    a.classList.toggle('active', active);
  });
  const devLink = $('#sidebar [data-side="dev"]');
  if (devLink) devLink.setAttribute('href', '#/' + (S.dev ? 'dev' : 'devlogin'));

  const page = $('#page');
  page.scrollTop = 0;
  window.scrollTo(0, 0);

  switch (name) {
    case 'home': return renderHome();
    case 'about': return renderAbout();
    case 'simple': return renderSimple(params.key || 'ruqyah');
    case 'written': return renderWritten();
    case 'audio': return renderAudio();
    case 'adhkar': return renderAdhkar();
    case 'index': return renderIndex();
    case 'books': return renderBooks();
    case 'booking': return renderBooking();
    case 'contact': return renderContact();
    case 'privacy': return renderPrivacy();
    case 'devlogin': return renderDevLogin();
    case 'dev': return renderDevDashboard();
    case 'devbooks': return renderManage('books');
    case 'devaudio': return renderManage('audio');
    case 'devcontacts': return renderManage('contacts');
    case 'pdf': return renderPdf(params);
    default: return renderHome();
  }
}

/* =========================== الشاشات =========================== */
function renderHome() {
  appbar(APP.name, `<button class="icon-btn" id="dev-entry" aria-label="لوحة المطور">${ms('lock_outline')}</button>`, false);
  $('#dev-entry').onclick = () => go(S.dev ? 'dev' : 'devlogin');
  $('#page').innerHTML = `
    <div class="home-hero">
      <img src="assets/icon/logo_1024.png" alt="شعار الراقي العراقي">
      <h2>${esc(APP.name)}</h2>
      <p>${esc(APP.taglineHome)}</p>
      ${S.dev ? `<span class="dev-badge">${ms('verified')} الوضع المطور نشط</span>` : ''}
    </div>
    <div class="menu-grid">
      ${MENU.map((m) => `<button class="menu-card" style="background:linear-gradient(145deg,${m.color},${shade(m.color, -22)})" data-id="${m.id}">
        ${m.id === 'dev' ? '<span class="dev-chip">مطور</span>' : ''}
        <span class="ico">${ms(m.icon)}</span><span class="t">${esc(m.title)}</span></button>`).join('')}
    </div>`;
  $$('.menu-card').forEach((c) => (c.onclick = () => {
    const id = c.dataset.id;
    if (SIMPLE_PAGES[id]) go('simple?key=' + id);
    else if (id === 'dev') go(S.dev ? 'dev' : 'devlogin');
    else go(id);
  }));
}

function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.max(0, Math.min(255, (n >> 16) + amt));
  const g = Math.max(0, Math.min(255, ((n >> 8) & 255) + amt));
  const b = Math.max(0, Math.min(255, (n & 255) + amt));
  return '#' + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
}

async function renderAbout() {
  appbar('نبذة عن الراقي', nightAction());
  bindNight('about');
  const page = $('#page');
  page.innerHTML = `<div class="card">
    <div class="center" style="color:var(--accent)">${ms('person_outline', 'big')}</div>
    <h2 class="section-title center" style="color:var(--accent);border-bottom:2px solid var(--accent);padding-bottom:8px">نبذة عن الراقي</h2>
    <div id="reader">${loading()}</div>
    <div class="reader-footer">${esc(APP.aboutFooter)}</div></div>`;
  try {
    const txt = flowArabicText(await loadText('assets/ruqyah/about_raqi.txt'));
    $('#reader').outerHTML = `<div id="reader" class="reader">${esc(txt)}</div>`;
  } catch (e) {
    $('#reader').outerHTML = '<div id="reader" class="error-box">تعذّر تحميل نص النبذة، يرجى المحاولة لاحقاً.</div>';
  }
}

async function renderSimple(key) {
  const cfg = SIMPLE_PAGES[key] || SIMPLE_PAGES.ruqyah;
  appbar(cfg.title, nightAction());
  bindNight('simple?key=' + key);
  const page = $('#page');
  page.innerHTML = `<div class="hero"><div>${ms('menu_book_rounded')}</div><h2>${esc(cfg.title)}</h2>
    <p>من الكتاب والسنة</p></div><div class="card simple-card"><div id="reader">${loading()}</div></div>`;
  try {
    const txt = flowArabicText(await loadText(cfg.file));
    $('#reader').outerHTML = `<div id="reader" class="reader">${esc(txt)}</div>`;
  } catch (e) {
    $('#reader').outerHTML = '<div id="reader" class="error-box">تعذّر تحميل المحتوى، يرجى المحاولة لاحقاً.</div>';
  }
}

function renderWritten() {
  appbar('الرقية المكتوبة', nightAction());
  bindNight('written');
  $('#page').innerHTML = `
    <div class="tab-bar-wrap"><div class="tabs" id="tabs">
      ${WRITTEN_TABS.map((t, i) => `<button class="tab ${i === S.writtenTab ? 'active' : ''}" data-i="${i}">${ms(t.icon)}${esc(t.title)}</button>`).join('')}
    </div></div>
    <div class="card"><div id="wcontent">${loading()}</div><div class="reader-footer">${esc(APP.writtenFooter)}</div></div>`;
  $$('#tabs .tab').forEach((b) => (b.onclick = () => {
    S.writtenTab = +b.dataset.i;
    $$('#tabs .tab').forEach((x) => x.classList.toggle('active', x === b));
    loadWritten();
  }));
  loadWritten();
}

async function loadWritten() {
  const tab = WRITTEN_TABS[S.writtenTab];
  const box = $('#wcontent');
  if (!box) return;
  box.className = 'loading';
  box.innerHTML = loading();
  try {
    const txt = flowArabicText(await loadText(tab.file));
    box.className = 'reader written';
    box.textContent = txt;
  } catch (e) {
    box.className = 'error-box';
    box.textContent = 'تعذّر تحميل محتوى الرقية، يرجى المحاولة لاحقاً.';
  }
}

function renderAudio() {
  appbar('الرقية المسموعة');
  const all = AUDIO.concat(S.audioCustom);
  $('#page').innerHTML = `<div class="hero"><div>${ms('audiotrack')}</div><h2>الرقى المسموعة عبر يوتيوب</h2>
    <p>اضغط على أي رقية لفتحها مباشرة في يوتيوب.</p></div>
    ${all.length ? all.map((a, i) => `<button class="audio-card" data-i="${i}"><span class="ms play">play_circle_fill</span>
      <span class="tt">${esc(a.title)}</span>${ms('open_in_new', 'open')}</button>`).join('') :
      `<div class="empty">${ms('audiotrack')}<h3>لا توجد اختصارات مضافة</h3><p>لم تُضف أي رقى مسموعة بعد.</p></div>`}`;
  $$('.audio-card').forEach((b) => (b.onclick = () => window.open(all[+b.dataset.i].url, '_blank', 'noopener')));
}

function norm(s) {
  let t = String(s).toLowerCase();
  for (const c of 'ًٌٍَُِّْٰ') t = t.split(c).join('');
  return t.replace(/إ/g, 'ا').replace(/أ/g, 'ا').replace(/آ/g, 'ا').replace(/ؤ/g, 'و')
    .replace(/ئ/g, 'ي').replace(/ة/g, 'ه').replace(/ٱ/g, 'ا').replace(/ى/g, 'ي')
    .replace(/\s+/g, '');
}
function matches(title, q) {
  if (!q.trim()) return true;
  const t = norm(title), nq = norm(q);
  if (t.includes(nq)) return true;
  const words = t.split(/[^ا-ي0-9]+/).filter((w) => w.length >= 3);
  for (const w of words) if (w.includes(nq) || nq.includes(w)) return true;
  let i = 0;
  for (const ch of t) { if (i < nq.length && ch === nq[i]) i++; }
  return i >= Math.round(nq.length * 0.7) && nq.length >= 3;
}

function renderAdhkar() {
  appbar('الأذكار');
  const list = ADHKAR.topics.filter((t) => matches(t.title, S.adhkarQuery));
  $('#page').innerHTML = `<div class="hero"><div>${ms('menu_book_rounded')}</div><h2>حصن المسلم</h2>
    <p>ابحث بكلمة مقاربة أو استخدم الطرفية للتنقل السريع</p></div>
    <input id="adh-search" class="search" placeholder="اكتب كلمة أو جزءاً من الدعاء…" value="${esc(S.adhkarQuery)}">
    <div class="chips" id="chips"></div>
    <button class="btn ghost block" id="open-index">${ms('list')} الفهرس — كل أسماء الأذكار</button>
    <div id="topics"></div>
    <div class="scrubber" id="scrubber">
      <button id="scrub-up" aria-label="أعلى">▲</button><button id="scrub-down" aria-label="أسفل">▼</button>
    </div>`;

  const search = $('#adh-search');
  search.oninput = () => {
    S.adhkarQuery = search.value;
    const res = ADHKAR.topics.filter((t) => matches(t.title, S.adhkarQuery));
    drawTopics(res);
    drawChips(res);
  };
  $('#open-index').onclick = () => go('index');
  $('#scrub-up').onclick = () => scrollList(-12);
  $('#scrub-down').onclick = () => scrollList(12);

  drawTopics(list);
  drawChips(list);
}

function drawTopics(list) {
  const box = $('#topics');
  if (!box) return;
  if (!list.length) { box.innerHTML = '<div class="empty"><h3>لا توجد نتائج مطابقة</h3></div>'; return; }
  box.innerHTML = list.map((t, i) => `<button class="topic" data-i="${i}"><span class="num">${i + 1}</span>
    <span class="tt">${esc(t.title)}</span>${ms('chevron_left')}</button>`).join('');
  $$('.topic', box).forEach((b) => (b.onclick = () => {
    const t = list[+b.dataset.i];
    goPdf('حصن المسلم — ' + t.title, 'assets/pdf/adhkar/hisn_almuslim.pdf', t.startPage);
  }));
}
function drawChips(list) {
  const box = $('#chips');
  if (!box) return;
  box.innerHTML = list.slice(0, 12).map((t, i) => `<button class="chip" data-i="${i}">${esc(t.title)}</button>`).join('');
  $$('.chip', box).forEach((b) => (b.onclick = () => {
    const t = list[+b.dataset.i];
    goPdf('حصن المسلم — ' + t.title, 'assets/pdf/adhkar/hisn_almuslim.pdf', t.startPage);
  }));
}
let scrubLabelTimer;
function scrollList(delta) {
  window.scrollBy({ top: delta * 74, behavior: 'smooth' });
  const old = $('.scrub-label'); if (old) old.remove();
  const lbl = document.createElement('div');
  lbl.className = 'scrub-label';
  lbl.textContent = 'صفحة ' + Math.max(1, Math.min(96, Math.round(window.scrollY / 74) + 1));
  document.body.appendChild(lbl);
  clearTimeout(scrubLabelTimer);
  scrubLabelTimer = setTimeout(() => lbl.remove(), 1200);
}

function renderIndex() {
  appbar('الفهرس');
  $('#page').innerHTML = `<input id="idx-search" class="search" placeholder="ابحث في أسماء الأذكار…">
    <div id="idx-list"></div>`;
  const draw = (q = '') => {
    const list = ADHKAR.topics.filter((t) => matches(t.title, q));
    $('#idx-list').innerHTML = list.map((t, i) => `<button class="topic" data-i="${i}"><span class="num">${i + 1}</span>
      <span class="tt">${esc(t.title)}</span><span class="muted" style="font-size:11px">ص ${t.startPage}</span></button>`).join('');
    $$('#idx-list .topic').forEach((b) => (b.onclick = () => { const t = list[+b.dataset.i]; goPdf(t.title, 'assets/pdf/adhkar/hisn_almuslim.pdf', t.startPage); }));
  };
  $('#idx-search').oninput = (e) => draw(e.target.value);
  draw();
}

function renderBooks() {
  appbar('مؤلفات وكتب');
  const books = BOOKS.concat(S.bookCustom);
  $('#page').innerHTML = `<div class="hero"><div>${ms('library_books')}</div><h2>مكتبة الراقي</h2>
    <p>مؤلفات وكتب شرعية للقراءة مباشرة</p></div>
    <div class="book-grid">${books.map((b, i) => `<div class="book-card">
      <img class="book-cover" src="${esc(b.cover || '')}" alt="" onerror="this.style.display='none';this.insertAdjacentHTML('afterend','<div style=\\'height:150px;display:grid;place-items:center;font-size:50px\\'>📖</div>')">
      <div class="book-body"><div class="book-title">${esc(b.title)}</div><div class="book-author">${esc(b.author)}</div>
      <span class="tag">${esc(b.type)}</span>
      <button class="btn primary block" data-i="${i}" style="margin-top:auto">${ms('picture_as_pdf')} عرض</button></div></div>`).join('')}</div>`;
  $$('.book-card .btn').forEach((b) => (b.onclick = () => {
    const book = books[+b.dataset.i];
    if (book.pdf) goPdf(book.title, book.pdf, 1);
    else toast('ملف PDF غير متاح لهذا الكتاب. الرجاء إضافة الملف من لوحة المطور.', true);
  }));
}

function renderBooking() {
  appbar('حجز الرقية مباشرة');
  $('#page').innerHTML = `<div class="card booking">
    <div class="ms big">calendar_today</div>
    <h2>قم بالحجز من خلال</h2>
    <div class="phone">${ms('phone_iphone')} رقم الرقية: <span dir="ltr">${esc(S.bookingPhone)}</span></div>
    <button class="btn block" id="wa">${ms('chat')} فتح واتساب للحجز</button>
    <p class="foot">اضغط على زر الواتساب لمراسلة الراقي مباشرة وحجز جلستك.</p></div>`;
  $('#wa').onclick = () => window.open('https://wa.me/' + String(S.bookingPhone).replace(/\D/g, ''), '_blank', 'noopener');
}

function renderContact() {
  appbar('تواصل معنا');
  const all = (S.contactCustom || CONTACTS);
  $('#page').innerHTML = `<div class="hero"><div>${ms('contact_phone')}</div><h2>${esc(APP.name)}</h2>
    <p>الراقي العراقي — للتواصل والاستفسارات</p></div>
    ${all.length ? `<div class="contact-grid">${all.map((c, i) => `<button class="contact-card" data-i="${i}">
      <span class="ms" style="color:var(--primary)">${esc(c.icon || 'link')}</span>
      <span class="tt">${esc(c.label)}</span>${ms('open_in_new', 'open')}</button>`).join('')}</div>` :
      `<div class="empty">${ms('contact_phone')}<h3>لا توجد روابط مضافة</h3><p>أضف روابط تواصل من لوحة المطور.</p></div>`}`;
  $$('.contact-card').forEach((b) => (b.onclick = () => {
    const url = all[+b.dataset.i].url;
    try { window.open(url, '_blank', 'noopener'); } catch (e) { toast('تعذر فتح هذا الرابط.', true); }
  }));
}

function renderPrivacy() {
  appbar('سياسة الخصوصية');
  const en = S.policyLang === 'en';
  const secs = en ? POLICY.en : POLICY.ar;
  $('#page').innerHTML = `<div class="${en ? 'ltr' : ''}">
    <div class="policy-head"><div>${ms('privacy_tip_outlined', 'big')}</div>
      <h2>${en ? 'Privacy Policy — Al Raqi Al Iraqi' : 'سياسة خصوصية تطبيق الراقي العراقي'}</h2>
      <p>${esc(POLICY.developer)} — ${esc(en ? POLICY.dateEn : POLICY.dateAr)}</p></div>
    <button class="btn ghost block" id="lang-toggle">${en ? 'العربية' : 'English'}</button>
    ${secs.map(([t, b]) => `<div class="policy-card"><h3>${esc(t)}</h3><p>${esc(b)}</p></div>`).join('')}
    <button class="btn primary block" id="policy-open">${ms('open_in_new')} فتح السياسة كاملة على GitHub</button>
  </div>`;
  $('#lang-toggle').onclick = () => { S.policyLang = en ? 'ar' : 'en'; render(); };
  $('#policy-open').onclick = () => window.open(en ? APP.privacyEnUrl : APP.privacyArUrl, '_blank', 'noopener');
}

function renderPdf(p) {
  const title = p.title || 'عارض PDF';
  const file = p.file || '';
  let page = Math.max(1, parseInt(p.page || '1', 10) || 1);
  appbar(title);
  $('#page').innerHTML = `<div class="pdf-wrap"><iframe id="pdf-frame" title="${esc(title)}" src=""></iframe></div>
    <div class="pdf-bar"><button class="btn ghost" id="p-prev">${ms('chevron_right')} السابق</button>
      <span class="muted">صفحة</span><input id="p-num" type="number" min="1" max="96" value="${page}">
      <button class="btn ghost" id="p-next">التالي ${ms('chevron_left')}</button></div>`;
  const frame = $('#pdf-frame');
  const setPage = (n) => {
    page = Math.max(1, Math.min(96, n));
    frame.src = file + '#page=' + page + '&zoom=page-fit&toolbar=1';
    $('#p-num').value = page;
    const h = 'pdf?title=' + encodeURIComponent(title) + '&file=' + encodeURIComponent(file) + '&page=' + page;
    history.replaceState(null, '', '#/' + h);
  };
  setPage(page);
  $('#p-prev').onclick = () => setPage(page - 1);
  $('#p-next').onclick = () => setPage(page + 1);
  $('#p-num').onchange = (e) => setPage(parseInt(e.target.value, 10) || 1);
}

/* =========================== لوحة المطور =========================== */
function renderDevLogin() {
  appbar('لوحة المطور');
  $('#page').innerHTML = `<div class="card" style="text-align:center;margin-top:30px">
    <div style="color:var(--primary)">${ms('lock', 'big')}</div>
    <h2 style="font-size:26px;margin:8px 0 4px">لوحة المطور</h2>
    <p class="muted">إدارة الكتب والمؤلفات والأغلفة</p>
    <div class="field" style="margin-top:22px;text-align:right">
      <label>أدخل كلمة مرور المطور</label>
      <input id="pass" type="password" placeholder="ادخل كلمة السر" autocomplete="current-password">
    </div>
    <button class="btn primary block" id="login">${ms('login')} تسجيل الدخول</button>
    <button class="btn text block" id="reset-pass">${ms('lock_reset')} تبديل كلمة المرور</button></div>`;
  const doLogin = () => {
    if ($('#pass').value === S.devPass) {
      S.dev = true; store.set('is_dev_logged_in', true); go('dev'); toast('تم تسجيل الدخول بنجاح');
    } else toast('كلمة المرور غير صحيحة.', true);
  };
  $('#login').onclick = doLogin;
  $('#pass').onkeydown = (e) => { if (e.key === 'Enter') doLogin(); };
  $('#reset-pass').onclick = () => confirmModal('إعادة تعيين كلمة المرور', 'العودة إلى القيمة الافتراضية mhnd1978؟', () => {
    S.devPass = APP.devPasswordDefault; store.set('dev_password', S.devPass); toast('تمت إعادة تعيين كلمة المرور.');
  });
}

const DEV_TOOLS = [
  ['books', 'إدارة الكتب', 'library_books', 'إضافة وتعديل وحذف الكتب', 'devbooks'],
  ['audio', 'إدارة اختصارات الصوت', 'audiotrack', 'روابط الرقى المسموعة', 'devaudio'],
  ['contacts', 'إدارة روابط التواصل', 'contact_phone', 'الهاتف وواتساب ووسائل التواصل', 'devcontacts'],
  ['phone', 'إدارة رقم الحجز', 'phone_callback', 'تعديل رقم الرقية', null],
  ['password', 'تغيير كلمة المرور', 'lock', 'كلمة مرور لوحة المطور', null],
  ['resetpass', 'إعادة تعيين كلمة المرور', 'refresh', 'العودة إلى mhnd1978', null],
  ['backup', 'نسخ احتياطي للقاعدة', 'backup', 'تنزيل نسخة JSON', null],
  ['restore', 'استعادة نسخة احتياطية', 'restore', 'رفع ملف JSON', null],
  ['reset', 'إعادة تعيين البيانات', 'delete_forever', 'حذف الكتب المضافة', null],
  ['visitors', 'عدد الزائرين', 'groups', 'عدّاد الزيارات العام والمحلي', null],
  ['info', 'معلومات الجهاز', 'info', 'المتصفح وعدد العناصر', null],
];

function renderDevDashboard() {
  if (!S.dev) return go('devlogin');
  appbar('لوحة المطور', `<button class="icon-btn" id="logout" aria-label="تسجيل الخروج">${ms('logout')}</button>`);
  $('#logout').onclick = () => { S.dev = false; store.del('is_dev_logged_in'); go('home'); toast('تم تسجيل الخروج'); };
  $('#page').innerHTML = `<div class="card"><h2 class="section-title">أدوات المطور</h2>
    <p class="muted" style="font-size:13px;margin-top:-6px">إدارة التطبيق والبيانات وكلمة المرور</p>
    ${S.dev ? `<span class="dev-badge">${ms('verified')} نشيط</span>` : ''}
    <span class="dev-badge" style="margin-right:6px">${ms('groups')} الزائرون: <b data-visitor-count>${S.visitorCount}</b></span></div>
    <div class="tool-grid">${DEV_TOOLS.map(([id, t, icon, ds]) => `<button class="tool-card" data-id="${id}">
      <span class="ico">${ms(icon)}</span><span class="tt">${esc(t)}</span><span class="ds">${esc(ds)}</span></button>`).join('')}</div>
    <div class="card" style="margin-top:14px;font-size:13px;line-height:1.9">
      <div>عدد الزائرين (عام): <b data-visitor-count>${S.visitorCount}</b> — زيارات هذا الجهاز: <b data-local-visits>${S.localVisits}</b></div>
      <div>كلمة المرور الحالية: <b dir="ltr">${esc(S.devPass)}</b></div>
      <div class="muted">جميع العمليات تتم محلياً على الجهاز. لا تُشارك كلمة المرور مع المستخدمين.</div></div>`;
  $$('.tool-card').forEach((b) => (b.onclick = () => devTool(b.dataset.id)));
}

function devTool(id) {
  const tool = DEV_TOOLS.find((t) => t[0] === id);
  if (tool && tool[4]) return go(tool[4]);
  switch (id) {
    case 'phone':
      openModal('إدارة رقم الرقية للحجز', `<div class="field"><label>رقم واتساب للحجز</label><input id="f-phone" dir="ltr" value="${esc(S.bookingPhone)}"></div>`,
        () => { S.bookingPhone = $('#f-phone').value.trim(); store.set('booking_phone', S.bookingPhone); toast('تم حفظ رقم الحجز'); });
      break;
    case 'password':
      openModal('تغيير كلمة المرور', `<div class="field"><label>كلمة المرور الحالية</label><input id="f-old" type="password"></div>
        <div class="field"><label>كلمة المرور الجديدة</label><input id="f-new" type="password"></div>`, () => {
        if ($('#f-old').value !== S.devPass) { toast('كلمة المرور الحالية غير صحيحة.', true); return false; }
        if (!$('#f-new').value) { toast('أدخل كلمة مرور جديدة.', true); return false; }
        S.devPass = $('#f-new').value; store.set('dev_password', S.devPass); toast('تم تغيير كلمة المرور');
      }, 'تغيير');
      break;
    case 'resetpass':
      confirmModal('إعادة تعيين كلمة المرور', 'العودة إلى القيمة الافتراضية mhnd1978؟', () => {
        S.devPass = APP.devPasswordDefault; store.set('dev_password', S.devPass); toast('تمت إعادة تعيين كلمة المرور.'); render();
      });
      break;
    case 'backup': {
      const data = { app: APP.name, date: new Date().toISOString(), books: S.bookCustom, audio: S.audioCustom, contacts: S.contactCustom,
        devPassword: S.devPass, bookingPhone: S.bookingPhone };
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob);
      a.download = 'raqq_backup_' + Date.now() + '.json'; a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
      toast('تم تنزيل النسخة الاحتياطية');
      break;
    }
    case 'restore':
      openModal('استعادة نسخة احتياطية', `<div class="field"><label>اختر ملف JSON</label><input id="f-file" type="file" accept=".json,application/json"></div>`, () => {
        const f = $('#f-file').files[0];
        if (!f) { toast('اختر ملفاً أولاً.', true); return false; }
        const rd = new FileReader();
        rd.onload = () => {
          try {
            const d = JSON.parse(rd.result);
            S.bookCustom = d.books || []; store.set('books_custom', S.bookCustom);
            S.audioCustom = d.audio || []; store.set('audio_custom', S.audioCustom);
            S.contactCustom = d.contacts || null; store.set('contacts_custom', S.contactCustom);
            if (d.devPassword) { S.devPass = d.devPassword; store.set('dev_password', S.devPass); }
            if (d.bookingPhone) { S.bookingPhone = d.bookingPhone; store.set('booking_phone', S.bookingPhone); }
            toast('تمت الاستعادة بنجاح'); render();
          } catch (e) { toast('ملف النسخة الاحتياطية غير صالح.', true); }
        };
        rd.readAsText(f);
      }, 'استعادة');
      break;
    case 'reset':
      confirmModal('إعادة تعيين البيانات', 'سيتم حذف جميع الكتب والاختصارات والروابط المضافة نهائياً.', () => {
        S.bookCustom = []; S.audioCustom = []; S.contactCustom = null;
        ['books_custom', 'audio_custom', 'contacts_custom'].forEach(store.del.bind(store));
        toast('تم حذف البيانات المضافة'); render();
      });
      break;
    case 'visitors': {
      openModal('إحصاء الزائرين', `<div class="card" style="box-shadow:none;background:#F7F5F0">
        <div style="font-size:15px;line-height:2.2">
          <div>👥 عدد الزائرين (عام): <b data-visitor-count style="font-size:20px;color:var(--primary)">${S.visitorCount}</b></div>
          <div>📱 زيارات هذا الجهاز: <b data-local-visits style="font-size:18px;color:var(--primary)">${S.localVisits}</b></div>
          <div class="muted" style="font-size:12px">يُحفظ العدد محلياً، ويُحدَّث من خدمة عدّاد مجانية عند فتح الموقع.</div>
        </div></div>
        <button class="btn ghost block" id="refresh-visitors">${ms('refresh')} تحديث العدّاد</button>`,
        () => {}, 'إغلاق');
      $('#refresh-visitors').onclick = async () => {
        toast('جارٍ تحديث العدّاد…');
        try {
          await fetchVisitorCount(false);
          updateVisitorLabels();
          toast('تم تحديث عدد الزائرين: ' + S.visitorCount);
        } catch (e) { toast('تعذّر الاتصال بالعدّاد، القيمة المحفوظة معروضة.', true); }
      };
      break;
    }
    case 'info': {
      const nav = navigator.userAgent;
      const os = /Windows/.test(nav) ? 'Windows' : /Android/.test(nav) ? 'Android' : /iPhone|iPad/.test(nav) ? 'iOS' : /Mac/.test(nav) ? 'macOS' : 'Linux/أخرى';
      openModal('معلومات الجهاز', `<div style="font-size:14px;line-height:2.2">
        <div>النظام: <b>${esc(os)}</b></div><div>المتصفح: <b>${esc(nav.slice(0, 90))}</b></div>
        <div>اللغة: <b>${esc(navigator.language)}</b></div><div>عدد الكتب المضافة: <b>${S.bookCustom.length}</b></div>
        <div>عدد الاختصارات: <b>${S.audioCustom.length}</b></div>
        <div>عدد الزائرين (عام): <b data-visitor-count>${S.visitorCount}</b></div>
        <div>كلمة المرور النشطة: <b dir="ltr">${esc(S.devPass)}</b></div></div>`, () => {}, 'إغلاق');
      break;
    }
  }
}

const MANAGE_CFG = {
  books: { title: 'إدارة الكتب', route: 'devbooks', list: () => S.bookCustom, save: (v) => { S.bookCustom = v; store.set('books_custom', v); } },
  audio: { title: 'إدارة اختصارات الصوت', route: 'devaudio', list: () => S.audioCustom, save: (v) => { S.audioCustom = v; store.set('audio_custom', v); } },
  contacts: { title: 'إدارة روابط التواصل', route: 'devcontacts', list: () => S.contactCustom || [...CONTACTS], save: (v) => { S.contactCustom = v; store.set('contacts_custom', v); } },
};

function renderManage(type) {
  if (!S.dev) return go('devlogin');
  const cfg = MANAGE_CFG[type];
  appbar(cfg.title);
  const items = cfg.list();
  $('#page').innerHTML = `<button class="btn primary block" id="add-new">${ms('add')} إضافة ${type === 'books' ? 'كتاب' : type === 'audio' ? 'اختصار' : 'رابط'}</button>
    <div id="manage-list">${items.length ? items.map((it, i) => `<div class="list-row">
      <span class="tt">${esc(it.title || it.label)}${it.author ? `<span class="sub"> — ${esc(it.author)}</span>` : ''}
        <span class="sub" style="display:block;direction:ltr;text-align:right;overflow:hidden;text-overflow:ellipsis">${esc(it.url || it.pdf || '')}</span></span>
      <button class="icon-btn edit" data-i="${i}" aria-label="تعديل">${ms('edit')}</button>
      <button class="icon-btn del" data-i="${i}" aria-label="حذف">${ms('delete')}</button></div>`).join('') :
      `<div class="empty">${ms(type === 'books' ? 'library_books' : type === 'audio' ? 'audiotrack' : 'contact_phone')}
        <h3>لا توجد ${type === 'books' ? 'كتب مضافة' : type === 'audio' ? 'اختصارات' : 'روابط'}</h3></div>`}</div>`;
  $('#add-new').onclick = () => editItem(type, -1);
  $$('.list-row .edit').forEach((b) => (b.onclick = () => editItem(type, +b.dataset.i)));
  $$('.list-row .del').forEach((b) => (b.onclick = () => confirmModal('تأكيد الحذف', 'هل أنت متأكد من حذف هذا العنصر نهائياً؟', () => {
    const arr = [...cfg.list()]; arr.splice(+b.dataset.i, 1); cfg.save(arr); render();
  })));
}

function editItem(type, idx) {
  const cfg = MANAGE_CFG[type];
  const items = cfg.list();
  const it = idx >= 0 ? items[idx] : {};
  let body = '';
  if (type === 'books') {
    body = `<div class="field"><label>عنوان الكتاب</label><input id="f-title" value="${esc(it.title || '')}"></div>
      <div class="field"><label>المؤلف</label><input id="f-author" value="${esc(it.author || '')}"></div>
      <div class="field"><label>نوع الكتاب</label><select id="f-type"><option ${it.type === 'مؤلفات الراقي' ? 'selected' : ''}>مؤلفات الراقي</option><option ${it.type === 'كتب أخرى' || !it.type ? 'selected' : ''}>كتب أخرى</option></select></div>
      <div class="field"><label>وصف الكتاب</label><textarea id="f-desc" rows="2">${esc(it.description || '')}</textarea></div>
      <div class="field"><label>كلمات مفتاحية (مفصولة بفاصلة)</label><input id="f-key" value="${esc(it.keywords || '')}"></div>
      <div class="field"><label>مسار ملف PDF</label><input id="f-pdf" dir="ltr" placeholder="assets/pdf/books/..." value="${esc(it.pdf || '')}"></div>
      <div class="field"><label>رابط الغلاف</label><input id="f-cover" dir="ltr" placeholder="assets/book_covers/..." value="${esc(it.cover || '')}"></div>`;
  } else if (type === 'audio') {
    body = `<div class="field"><label>اسم الرقية</label><input id="f-title" value="${esc(it.title || '')}"></div>
      <div class="field"><label>رابط يوتيوب</label><input id="f-url" dir="ltr" placeholder="https://www.youtube.com/..." value="${esc(it.url || '')}"></div>`;
  } else {
    body = `<div class="field"><label>اسم الرابط</label><input id="f-label" value="${esc(it.label || '')}"></div>
      <div class="field"><label>الرابط</label><input id="f-url" dir="ltr" value="${esc(it.url || '')}"></div>
      <div class="field"><label>اسم الأيقونة (مثل phone)</label><input id="f-icon" dir="ltr" value="${esc(it.icon || 'link')}"></div>`;
  }
  openModal((idx >= 0 ? 'تعديل' : 'إضافة') + ' ' + cfg.title, body, () => {
    let obj;
    if (type === 'books') {
      obj = { title: $('#f-title').value.trim(), author: $('#f-author').value.trim(), type: $('#f-type').value,
        description: $('#f-desc').value.trim(), keywords: $('#f-key').value.trim(), pdf: $('#f-pdf').value.trim(), cover: $('#f-cover').value.trim() };
      if (!obj.title) { toast('الرجاء إدخال عنوان الكتاب.', true); return false; }
    } else if (type === 'audio') {
      obj = { title: $('#f-title').value.trim(), url: $('#f-url').value.trim() };
      if (!obj.title || !obj.url) { toast('الرجاء إدخال الاسم والرابط', true); return false; }
    } else {
      obj = { label: $('#f-label').value.trim(), url: $('#f-url').value.trim(), icon: $('#f-icon').value.trim() || 'link' };
      if (!obj.label || !obj.url) { toast('الرجاء إدخال الاسم والرابط', true); return false; }
    }
    const arr = [...items];
    if (idx >= 0) arr[idx] = obj; else arr.push(obj);
    cfg.save(arr); toast('تم الحفظ بنجاح'); render();
  });
}

/* =========================== التشغيل =========================== */
function buildSidebar() {
  const hrefFor = (id) => SIMPLE_PAGES[id] ? 'simple?key=' + id : id === 'dev' ? 'devlogin' : id;
  $('#sidebar').innerHTML = `<div class="side-brand"><img src="assets/icon/logo_1024.png" alt=""><span>${esc(APP.name)}</span></div>
    <div class="side-sep">القائمة الرئيسية</div>` +
    MENU.map((m) => `<a href="#/${hrefFor(m.id)}" data-side="${m.id}">${ms(m.icon)}<span>${esc(m.title)}</span></a>`).join('') +
    `<div class="side-sep">روابط إضافية</div>
     <a href="#/index" data-side="index">${ms('list')}<span>فهرس الأذكار</span></a>
     <a href="#/privacy" data-side="privacy">${ms('privacy_tip')}<span>سياسة الخصوصية</span></a>`;
}
buildSidebar();

$('#btn-back').onclick = () => { if (location.hash && location.hash !== '#/home') history.back(); else go('home'); };
$('#consent-accept').onclick = () => { S.consent = true; store.set('privacy_accepted_v1', true); $('#consent').classList.add('hidden'); render(); };
$('#consent-read').onclick = () => { window.open(APP.privacyArUrl, '_blank', 'noopener'); window.open(APP.privacyEnUrl, '_blank', 'noopener'); };
$('#consent-exit').onclick = () => toast('يمكنك إغلاق هذه الصفحة بأمان في أي وقت.');
window.addEventListener('hashchange', render);

async function init() {
  trackVisit();
  try { ADHKAR = await (await fetch('data/adhkar.json')).json(); } catch (e) { /* سيبقى فارغاً */ }
  setTimeout(() => {
    $('#splash').classList.add('hidden');
    if (!S.consent) $('#consent').classList.remove('hidden');
    else { $('#app').classList.remove('hidden'); render(); }
  }, 1800);
}
init();
