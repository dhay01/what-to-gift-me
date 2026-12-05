/* what to gift me ♡ — single-page app, no build step */
const STICKERS = ["apple", "clover", "sparkle", "stamp-lily", "stamp-oregano", "camera", "lily", "flower-book", "book-stack", "tulips", "cursor", "orchid", "photo-book", "hand-cream", "perfume", "bouquet", "lilies", "antler-skull", "black-star", "blossoms", "blue-blob", "blue-flower", "blue-lily", "blue-moon-seal", "blue-star-dish", "blue-star-pin", "blue-swirl-dish", "blueberries", "burgundy-bow", "canon-camera", "coffee", "compass", "crayon-heart", "cream-hibiscus", "cybershot", "dagger", "dark-flower", "dark-lily", "dice", "earphones", "fawn", "figs", "flower-vase", "geode", "gingham-bow", "gold-butterflies", "gold-hoops", "gold-ring-stack", "gold-rings", "gold-sun", "handbag", "heart-brooch", "heart-necklace", "heart-vinyl", "hydrangea", "iced-coffee", "ladybug", "ladybug-star", "lighter", "lipstick", "matcha", "moon-badge", "moon-seal", "notebook", "old-books", "paintbrushes", "painting", "pink-bow", "pink-brooch", "pink-hibiscus", "pink-sparkles", "pixel-friend", "pixel-heart", "pixel-hearts", "pomegranate", "red-cat", "red-star", "red-star-patch", "shooting-star", "silver-star", "silver-tin", "sparkles", "spiral-disc", "stamp-kitten", "stamp-venus", "star-dancers", "sun-seal", "swirl-star", "sword", "tin-star", "ufo-cat", "vogue-tulips", "yellow-sparkles"];
const sUrl = (n) => `/stickers/${n}.png`;
const sThumb = (n) => `/stickers/t/${n}.png`;
const BANNER_COLORS = ['#cdd8b4', '#f2b8cb', '#f0e0a0', '#8f1f64', '#4a2e25', '#4d6a35', '#f4efe4', '#d9c6e6'];
const NAME_COLORS = ['#8f1f64', '#4d6a35', '#4a2e25', '#c4467f', '#2f2623'];
const FONT_LABELS = { serif: 'Aa', script: 'Aa', mono: 'Aa', type: 'Aa' };
const WANT = { 1: 'would be nice', 2: 'i want it', 3: 'dream gift' };

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const app = $('#app');

/* ---------- themes ---------- */
const LEGACY_INK = '#8f1f64';
function applyTheme(p) {
  const r = document.documentElement.style, t = THEMES[p && p.colorTheme] || THEMES.lucky, f = FONT_SETS[p && p.fontTheme] || FONT_SETS.poster;
  const v = { paper: t.paper, card: t.card, ink: t.ink, 'ink-soft': t.soft, pink: t.pink, butter: t.butter, sage: t.sage, text: t.text, 'on-ink': t.onInk, 'on-acc': t.onAcc, 'sage-deep': t.soft,
    'f-serif': f.display + ', serif', 'f-script': f.script + ', cursive', 'f-mono': f.mono + ', monospace', 'f-body': f.body + ', system-ui, sans-serif', ds: f.ds, ss: f.ss, dw: f.dw, bsz: f.bsz };
  for (const k in v) r.setProperty('--' + k, v[k]);
  r.colorScheme = t.dark ? 'dark' : 'light';
}
function nameStyle(p) {
  const n = NAME_FONTS[p.nameFont]; const color = p.nameColor && p.nameColor.toLowerCase() !== LEGACY_INK ? p.nameColor : 'var(--ink)';
  return `color:${esc(color)};` + (n && n.f ? `font-family:${n.f},serif;font-weight:${n.w || 400};--nds:${n.k}` : '');
}

let me = null;          // logged-in user (full data) or null
let viewing = null;     // user being viewed
let editing = false;
let selected = null;    // selected sticker id

/* ---------- api ---------- */
async function api(method, url, body) {
  const r = await fetch(url, { method, headers: body ? { 'Content-Type': 'application/json' } : {}, body: body ? JSON.stringify(body) : undefined, credentials: 'same-origin' });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.error || 'something went wrong');
  return j;
}
let toastT;
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 2600); }
async function persist(part) {
  try { const j = await api('PUT', '/api/me', part); me = j.user; if (viewing && viewing.username === me.username) viewing = me; }
  catch (e) { toast(e.message); }
}

/* ---------- image upload (resized in the browser first) ---------- */
function pickImage(maxSide = 1000) {
  return new Promise((resolve) => {
    const inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'image/*';
    inp.onchange = async () => {
      const f = inp.files[0]; if (!f) return resolve(null);
      try {
        const bmp = await createImageBitmap(f);
        const k = Math.min(1, maxSide / Math.max(bmp.width, bmp.height));
        const c = document.createElement('canvas'); c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
        c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
        const png = f.type === 'image/png' && f.size < 1.5e6;
        const blob = await new Promise((r) => c.toBlob(r, png ? 'image/png' : 'image/jpeg', 0.86));
        const r = await fetch('/api/upload', { method: 'POST', headers: { 'Content-Type': blob.type }, body: blob });
        const j = await r.json(); if (!r.ok) throw new Error(j.error);
        resolve(j.url);
      } catch (e) { toast(e.message || 'could not use that image'); resolve(null); }
    };
    inp.click();
  });
}

/* ---------- router ---------- */
function go(path, replace) { history[replace ? 'replaceState' : 'pushState']({}, '', path); route(); }
document.addEventListener('click', (e) => {
  const a = e.target.closest('a[data-link]');
  if (a && !e.metaKey && !e.ctrlKey) { e.preventDefault(); go(a.getAttribute('href')); }
});
window.addEventListener('popstate', route);

async function route() {
  const p = location.pathname;
  editing = false; selected = null; window.scrollTo(0, 0);
  document.title = 'what to gift me ♡'; applyTheme(null);
  if (p === '/login' || p === '/signup') return renderAuth(p === '/signup');
  if (p === '/me') return me ? go('/u/' + me.username, true) : go('/login', true);
  const m = p.match(/^\/u\/([^/]+)\/?$/);
  if (m) return renderProfile(decodeURIComponent(m[1]).toLowerCase());
  return renderLanding();
}

function topbar() {
  return `<header class="bar"><a class="logo" href="/" data-link><img src="${sUrl('apple')}" alt="">what to gift me</a>
  <nav>${me
      ? `<a class="btn small" href="/u/${esc(me.username)}" data-link>my wishlist</a><button class="btn small ghost" id="logout">log out</button>`
      : `<a class="btn small ghost" href="/login" data-link>log in</a><a class="btn small solid" href="/signup" data-link>sign up</a>`}</nav></header>`;
}
function bindTop() { const l = $('#logout'); if (l) l.onclick = async () => { await api('POST', '/api/logout'); me = null; go('/'); }; }
const deco = (name, style, cls = '') => `<img class="deco ${cls}" src="${sUrl(name)}" alt="" style="${style}">`;

/* ---------- landing ---------- */
function renderLanding() {
  app.innerHTML = `<div class="landing">${topbar()}
    ${deco('lily', 'width:clamp(110px,17vw,230px);left:-2%;top:12%;transform:rotate(-14deg)')}
    ${deco('camera', 'width:clamp(100px,15vw,200px);left:5%;top:56%;transform:rotate(-10deg)', 'hide-sm')}
    ${deco('orchid', 'width:clamp(100px,16vw,210px);right:-1%;top:9%;transform:rotate(14deg)')}
    ${deco('stamp-lily', 'width:clamp(100px,14vw,190px);right:5%;top:50%;transform:rotate(8deg)', 'hide-sm')}
    ${deco('sparkle', 'width:clamp(50px,7vw,100px);left:22%;top:6%;transform:rotate(10deg)')}
    ${deco('sparkle', 'width:clamp(40px,5vw,70px);right:19%;top:62%;transform:rotate(-8deg)', 'hide-sm')}
    ${deco('apple', 'width:clamp(70px,10vw,140px);left:15%;bottom:2%;transform:rotate(-8deg)', 'hide-sm')}
    ${deco('tulips', 'width:clamp(70px,9vw,130px);right:13%;bottom:1%;transform:rotate(10deg)', 'hide-sm')}
    <section class="poster"><div class="tape"></div>
      ${deco('clover', 'width:clamp(120px,27vw,300px);right:5%;top:14%;transform:rotate(10deg)')}
      ${deco('sparkle', 'width:clamp(40px,6vw,80px);right:3%;bottom:10%;transform:rotate(-10deg)')}
      <h1>what to<br><em>gift me</em></h1>
      <p class="sub">small enough to ask for,<br>special enough to get ♡</p>
      <div class="cta">${me
        ? `<a class="btn solid" href="/u/${esc(me.username)}" data-link>open my wishlist</a>`
        : `<a class="btn solid" href="/signup" data-link>make my wishlist</a><a class="btn" href="/login" data-link>i have one already</a>`}</div>
    </section>
    <section class="steps">
      <div class="step"><div class="tape pinkt"></div><b>01</b><h3>make your page</h3><p>pick a cute name, a photo, a banner and cover it in stickers.</p></div>
      <div class="step"><div class="tape"></div><b>02</b><h3>add your wishes</h3><p>a photo, where to buy it, and the price range you’d love.</p></div>
      <div class="step"><div class="tape pinkt"></div><b>03</b><h3>share the link</h3><p>send it to friends &amp; family before your next occasion.</p></div>
    </section></div>`;
  bindTop();
}

/* ---------- auth ---------- */
function renderAuth(signup) {
  if (me) return go('/u/' + me.username, true);
  app.innerHTML = `${topbar()}<div class="authwrap">
    ${deco('lily', 'width:clamp(100px,16vw,220px);left:4%;top:8%;transform:rotate(-12deg)')}
    ${deco('bouquet', 'width:clamp(90px,13vw,170px);right:6%;bottom:10%;transform:rotate(8deg)')}
    ${deco('sparkle', 'width:70px;right:14%;top:12%')}
    <form class="authcard" id="authform"><div class="tape"></div>
      <h2>${signup ? 'join in' : 'welcome back'}</h2>
      <p class="lead">${signup ? 'make a little page for your wishes' : 'your wishes missed you'}</p>
      <label class="field"><span>username <small>(this is your link)</small></span><input type="text" name="username" autocomplete="username" required maxlength="20" autocapitalize="off"></label>
      ${signup ? `<label class="field"><span>display name <small>(can be cute!)</small></span><input type="text" name="displayName" maxlength="40" placeholder="e.g. ✿ luna’s lil wishes ✿"></label>` : ''}
      <label class="field"><span>password</span><input type="password" name="password" autocomplete="${signup ? 'new-password' : 'current-password'}" required minlength="6"></label>
      <div class="err" id="autherr"></div>
      <button class="btn solid" style="width:100%">${signup ? 'create my page' : 'log in'}</button>
      <p class="alt">${signup ? `already have one? <a href="/login" data-link>log in</a>` : `new here? <a href="/signup" data-link>sign up</a>`}</p>
    </form></div>`;
  bindTop();
  $('#authform').onsubmit = async (e) => {
    e.preventDefault(); const f = Object.fromEntries(new FormData(e.target));
    try { const j = await api('POST', signup ? '/api/signup' : '/api/login', f); await loadMe(); go('/u/' + j.username); }
    catch (er) { $('#autherr').textContent = er.message; }
  };
}

/* ---------- formatting ---------- */
const money = (cur, n) => cur + (Number.isInteger(n) ? n : n.toFixed(2));
function priceText(it, cur) {
  if (it.min != null && it.max != null) return it.min === it.max ? money(cur, it.min) : `${money(cur, it.min)} – ${money(cur, it.max)}`;
  if (it.min != null) return `from ${money(cur, it.min)}`;
  if (it.max != null) return `up to ${money(cur, it.max)}`;
  return '';
}
const host = (u) => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch (e) { return 'link'; } };
function daysUntil(d) { const t = new Date(); t.setHours(0, 0, 0, 0); return Math.round((new Date(d + 'T00:00:00') - t) / 864e5); }
function niceDate(d) { return new Date(d + 'T00:00:00').toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' }); }
function countdown(d) { const n = daysUntil(d); return n === 0 ? 'it’s today ♡' : n === 1 ? 'tomorrow!' : n > 1 ? `in ${n} days` : `${-n} days ago`; }

/* ---------- profile ---------- */
async function renderProfile(username) {
  app.innerHTML = topbar() + '<div class="loading">fetching wishes…</div>'; bindTop();
  try {
    if (me && me.username === username) viewing = me;
    else viewing = (await api('GET', '/api/u/' + encodeURIComponent(username))).user;
  } catch (e) {
    app.innerHTML = topbar() + `<div class="page"><div class="empty" style="margin-top:60px"><img src="${sUrl('sparkle')}" alt="">no wishlist lives here yet<br><a class="btn solid" style="margin-top:14px;font-size:.9rem" href="/signup" data-link>claim this username</a></div></div>`; bindTop(); return;
  }
  drawProfile();
}

function stickerHTML(s) {
  return `<img class="sticker${s.id === selected ? ' sel' : ''}" data-id="${esc(s.id)}" src="${esc(s.src)}" alt="" draggable="false" style="left:${s.x}%;top:${s.y}%;width:${s.size}%;z-index:${s.z};transform:translate(-50%,-50%) rotate(${s.rot}deg)">`;
}

function drawProfile() {
  const u = viewing, p = u.profile, own = !!me && me.username === u.username;
  document.title = `${p.displayName}’s wishlist ♡`;
  applyTheme(p);
  const ban = p.banner.type === 'image' ? `background-image:url(${esc(p.banner.value)})` : `background-color:${p.banner.value === 'theme' ? 'var(--sage)' : esc(p.banner.value)}`;
  const occ = [...u.occasions].sort((a, b) => (a.date && b.date) ? a.date.localeCompare(b.date) : a.date ? -1 : b.date ? 1 : 0);
  app.innerHTML = `${topbar()}<div class="page ${editing ? 'editing' : ''}">
    <section class="cover" id="cover">
      <div class="banner" style="${ban}"></div>
      <div class="headrow">
        <div class="pfp"><div class="tape"></div><div class="pic" style="${p.pfp ? `background-image:url(${esc(p.pfp)})` : `background-image:url(${sUrl('apple')});background-size:contain;background-repeat:no-repeat`}"></div></div>
        <div class="who">
          <div class="name" style="${nameStyle(p)}">${esc(p.displayName)}</div>
          <div class="handle">@${esc(u.username)}</div>
          ${p.bio ? `<div class="bio">${esc(p.bio)}</div>` : ''}
        </div>
        <div class="actions">
          <button class="btn" id="share">♡ copy link</button>
          ${own ? `<button class="btn solid" id="toggleEdit">${editing ? 'done' : 'edit my page'}</button>` : ''}
        </div>
      </div>
      <div class="stickers" id="stickers">${p.stickers.map(stickerHTML).join('')}</div>
    </section>

    <div class="cols">
      <section>
        <div class="sec-h"><h2>wishlist</h2><span class="count">${u.items.length} ${u.items.length === 1 ? 'wish' : 'wishes'}</span>${editing ? '<button class="btn small" id="addItem">+ add a wish</button>' : ''}</div>
        ${u.items.length ? `<div class="grid">${u.items.map((it, i) => wishHTML(it, p.currency, i)).join('')}</div>`
      : `<div class="empty"><img src="${sUrl('flower-book')}" alt="">${own ? 'nothing here yet — add your first wish!' : 'no wishes yet…'}</div>`}
      </section>
      <aside>
        <div class="sec-h"><h2>occasions</h2>${editing ? '<button class="btn small" id="addOcc">+ add</button>' : ''}</div>
        ${occ.length ? `<div class="occ">${occ.map((o) => `<div class="stamp-wrap"><div class="stamp">
            ${editing ? `<button class="x" data-delocc="${esc(o.id)}" title="remove">✕</button>` : ''}
            <div class="d">${o.date ? esc(niceDate(o.date)) : 'sometime this year'}</div><h3>${esc(o.title)}</h3>
            ${o.date ? `<div class="in">${esc(countdown(o.date))}</div>` : ''}
            <img class="mark" src="${sUrl(['sparkle', 'apple', 'clover'][o.title.length % 3])}" alt=""></div></div>`).join('')}</div>`
      : `<div class="empty" style="font-size:1.4rem;padding:26px 14px">${own ? 'add birthdays, weddings, graduations…' : 'no occasions yet'}</div>`}
      </aside>
    </div>
    <p class="foot-note">${own ? `your link: <b>${esc(location.origin)}/u/${esc(u.username)}</b>` : `<a href="${me ? '/u/' + esc(me.username) : '/signup'}" data-link>${me ? 'back to my wishlist' : 'make your own wishlist ♡'}</a>`}</p>
  </div>${editing ? '<div class="editbar" id="editbar"></div>' : ''}`;
  bindTop(); bindProfile(own); if (editing) drawEditbar();
}

const WISH_WORDS = { 1: 'would be nice', 2: 'i want it', 3: 'dream gift' };
function wishHTML(it, cur, i) {
  const pt = priceText(it, cur), no = String(i + 1).padStart(2, '0');
  return `<article class="wish" data-id="${esc(it.id)}">
    <div class="flap" role="button" tabindex="0" aria-expanded="false" aria-label="open wish: ${esc(it.name)}">
      <div class="wtab">wish ${no}</div><div class="want w${it.want}">${WANT[it.want]}</div>
      <h3>${esc(it.name)}</h3>${pt ? `<div class="price">${esc(pt)}</div>` : ''}
      ${editing ? `<div class="tools"><button class="btn small" data-edit="${esc(it.id)}">edit</button><button class="btn small danger" data-del="${esc(it.id)}">delete</button></div>` : ''}
      <div class="peek">tap to open</div>
      <div class="rings"><i></i><i></i><i></i><i></i><i></i></div>
    </div>
    <div class="sheetwrap"><div class="sheet"><div class="sheet-in">
      <div class="vtxt">${esc(WISH_WORDS[it.want])} · wish ${no}</div>
      <div class="body">
        <figure class="print"><div class="tape ${i % 2 ? 'pinkt' : ''}"></div><div class="ph" ${it.image ? `style="background-image:url(${esc(it.image)})"` : ''}>${it.image ? '' : `<img src="${sUrl('sparkle')}" alt="">`}</div></figure>
        <div class="det">
          ${pt ? `<p class="lab">price range</p><div class="pr">${esc(pt)}</div>` : ''}
          ${it.note ? `<p class="lab">a note</p><div class="note">${esc(it.note)}</div>` : ''}
          ${it.links.length ? `<p class="lab">where to find it</p>${it.links.map((l) => `<a class="lnk" href="${esc(l.url)}" target="_blank" rel="noopener noreferrer nofollow"><span>${esc(l.label || host(l.url))}</span><small>${esc(host(l.url))} ↗</small></a>`).join('')}` : ''}
          ${!pt && !it.note && !it.links.length ? '<div class="note">just the thing itself ♡</div>' : ''}
        </div>
      </div>
    </div></div></div></article>`;
}

function bindProfile(own) {
  $('#share').onclick = async () => {
    const link = `${location.origin}/u/${viewing.username}`;
    try { await navigator.clipboard.writeText(link); toast('link copied — go share it ♡'); } catch (e) { prompt('copy your link:', link); }
  };
  $$('.flap').forEach((f) => {
    const toggle = (e) => {
      if (e.target.closest('.tools')) return;
      const w = f.closest('.wish'); const on = w.classList.toggle('open'); f.setAttribute('aria-expanded', on);
    };
    f.onclick = toggle; f.onkeydown = (e) => { if ((e.key === 'Enter' || e.key === ' ') && e.target === f) { e.preventDefault(); toggle(e); } };
  });
  if (!own) return;
  $('#toggleEdit').onclick = () => { editing = !editing; selected = null; drawProfile(); };
  if (!editing) return;
  $('#addItem').onclick = () => itemModal();
  $('#addOcc').onclick = occModal;
  $$('[data-edit]').forEach((b) => b.onclick = () => itemModal(me.items.find((i) => i.id === b.dataset.edit)));
  $$('[data-del]').forEach((b) => b.onclick = async () => { if (confirm('delete this wish?')) { await persist({ items: me.items.filter((i) => i.id !== b.dataset.del) }); drawProfile(); } });
  $$('[data-delocc]').forEach((b) => b.onclick = async () => { await persist({ occasions: me.occasions.filter((o) => o.id !== b.dataset.delocc) }); drawProfile(); });
  bindStickers();
}

/* ---------- sticker dragging ---------- */
function bindStickers() {
  const cover = $('#cover'), layer = $('#stickers');
  const st = (id) => me.profile.stickers.find((s) => s.id === id);
  layer.addEventListener('pointerdown', (e) => {
    const el = e.target.closest('.sticker'); if (!el) return;
    e.preventDefault(); const s = st(el.dataset.id); selected = s.id;
    $$('.sticker', layer).forEach((x) => x.classList.toggle('sel', x === el)); drawEditbar();
    s.z = Math.max(...me.profile.stickers.map((q) => q.z)) + 1; el.style.zIndex = s.z;
    const r = cover.getBoundingClientRect(); const off = { x: (e.clientX - r.left) / r.width * 100 - s.x, y: (e.clientY - r.top) / r.height * 100 - s.y };
    el.setPointerCapture(e.pointerId);
    const move = (ev) => {
      s.x = Math.min(110, Math.max(-10, (ev.clientX - r.left) / r.width * 100 - off.x));
      s.y = Math.min(110, Math.max(-10, (ev.clientY - r.top) / r.height * 100 - off.y));
      el.style.left = s.x + '%'; el.style.top = s.y + '%';
    };
    const up = () => { el.removeEventListener('pointermove', move); el.removeEventListener('pointerup', up); persist({ profile: me.profile }); };
    el.addEventListener('pointermove', move); el.addEventListener('pointerup', up);
  });
  document.addEventListener('pointerdown', deselect);
}
function deselect(e) {
  if (!editing) return document.removeEventListener('pointerdown', deselect);
  if (e.target.closest('.sticker, .editbar, .modal-bg')) return;
  if (selected) { selected = null; $$('.sticker.sel').forEach((x) => x.classList.remove('sel')); drawEditbar(); }
}

function drawEditbar() {
  const bar = $('#editbar'); if (!bar) return;
  const s = selected && me.profile.stickers.find((q) => q.id === selected);
  bar.innerHTML = s
    ? `<span class="tag">sticker</span><button class="btn small" data-a="smaller">smaller −</button><button class="btn small" data-a="bigger">bigger +</button><button class="btn small" data-a="rotl">↺</button><button class="btn small" data-a="rotr">↻</button><button class="btn small danger" data-a="remove">remove</button>`
    : `<span class="tag">editing ✎</span><button class="btn small" data-a="customize">customize profile</button><button class="btn small pink" data-a="stickers">+ stickers</button><button class="btn small" data-a="wish">+ wish</button><button class="btn small solid" data-a="done">done</button>`;
  $$('button', bar).forEach((b) => b.onclick = () => editAction(b.dataset.a));
}
async function editAction(a) {
  const P = me.profile, s = selected && P.stickers.find((q) => q.id === selected);
  if (a === 'done') { editing = false; selected = null; return drawProfile(); }
  if (a === 'customize') return profileModal();
  if (a === 'stickers') return stickerModal();
  if (a === 'wish') return itemModal();
  if (!s) return;
  if (a === 'bigger') s.size = Math.min(60, s.size * 1.15);
  if (a === 'smaller') s.size = Math.max(4, s.size / 1.15);
  if (a === 'rotl') s.rot = Math.max(-180, s.rot - 15);
  if (a === 'rotr') s.rot = Math.min(180, s.rot + 15);
  if (a === 'remove') { P.stickers = P.stickers.filter((q) => q.id !== s.id); selected = null; }
  await persist({ profile: P }); $('#stickers').innerHTML = me.profile.stickers.map(stickerHTML).join(''); drawEditbar();
}

/* ---------- modals ---------- */
function modal(html, onMount, onDismiss) {
  const bg = document.createElement('div'); bg.className = 'modal-bg';
  bg.innerHTML = `<div class="modal" role="dialog">${html}<button class="close" aria-label="close">✕</button></div>`;
  const close = (cancelled) => { bg.remove(); if (cancelled === true && onDismiss) onDismiss(); };
  bg.addEventListener('mousedown', (e) => { if (e.target === bg) close(true); });
  $('.close', bg).onclick = () => close(true);
  document.body.appendChild(bg); onMount && onMount(bg, close);
  const first = $('input[type=text]', bg); first && first.focus();
}
const rid = () => Math.random().toString(16).slice(2, 14);

function stickerModal() {
  modal(`<h2>stickers</h2><p style="margin-top:-8px">tap a sticker to stick it on your page, then drag it around.</p>
    <div class="tray">${STICKERS.map((n) => `<button data-n="${n}" title="${n.replace(/-/g, ' ')}"><img src="${sThumb(n)}" alt="${n}" loading="lazy" width="60" height="60"></button>`).join('')}</div>
    <div class="foot"><button class="btn solid" id="sd">done</button></div>`, (bg, close) => {
    $('#sd', bg).onclick = close;
    $$('.tray button', bg).forEach((b) => b.onclick = async () => {
      const P = me.profile; if (P.stickers.length >= 40) return toast('that’s a lot of stickers! remove a few first');
      const z = P.stickers.length ? Math.max(...P.stickers.map((q) => q.z)) + 1 : 1;
      const s = { id: rid(), src: sUrl(b.dataset.n), x: 40 + Math.random() * 20, y: 35 + Math.random() * 30, size: 14, rot: Math.round(Math.random() * 30 - 15), z };
      P.stickers.push(s); selected = s.id; await persist({ profile: P });
      $('#stickers').innerHTML = me.profile.stickers.map(stickerHTML).join(''); drawEditbar(); toast('stuck! drag it where you like');
    });
  });
}

function profileModal() {
  const P = JSON.parse(JSON.stringify(me.profile));
  const L = (t) => `<span style="display:block;font-family:var(--f-mono);font-size:.72rem;text-transform:uppercase;letter-spacing:.08em;color:var(--ink);margin-bottom:4px">${t}</span>`;
  const cur = (c) => (c && c.toLowerCase() !== LEGACY_INK ? c : '');
  modal(`<h2>customize ♡</h2>
    <div class="field">${L('colour theme')}<div class="themes" id="th">${Object.entries(THEMES).map(([id, t]) => `<button type="button" data-t="${id}" class="${(P.colorTheme || 'lucky') === id ? 'on' : ''}" style="background:${t.paper};color:${t.text}">${esc(t.name)}<div class="dots">${[t.paper, t.ink, t.soft, t.pink, t.butter, t.sage].map((c) => `<i style="background:${c}"></i>`).join('')}</div></button>`).join('')}</div></div>
    <div class="field">${L('font theme')}<div class="fonts" id="fs">${Object.entries(FONT_SETS).map(([id, f]) => `<button type="button" data-f="${id}" class="${(P.fontTheme || 'poster') === id ? 'on' : ''}" style="font-family:${f.display};font-weight:${f.dw}">${esc(f.name)}</button>`).join('')}</div></div>
    <label class="field"><span>display name</span><input type="text" id="pn" maxlength="40" value="${esc(P.displayName)}"></label>
    <div class="field">${L('name font')}<div class="fonts" id="nf">${Object.entries(NAME_FONTS).map(([id, f]) => `<button type="button" data-n="${id}" class="${(P.nameFont || 'auto') === id ? 'on' : ''}" style="${f.f ? `font-family:${f.f};font-weight:${f.w || 400}` : 'font-size:.8rem;font-family:var(--f-mono)'}">${esc(f.label)}</button>`).join('')}</div></div>
    <div class="field">${L('name colour')}<div class="swatches" id="nc"><button type="button" class="btn small" data-c="">match theme</button>${NAME_COLORS.map((c) => `<button type="button" class="sw ${cur(P.nameColor) === c ? 'on' : ''}" data-c="${c}" style="background:${c}"></button>`).join('')}<input type="color" id="ncc" value="${cur(P.nameColor) || '#8f1f64'}" title="any colour"></div></div>
    <label class="field"><span>little bio <small>(optional)</small></span><input type="text" id="pb" maxlength="160" value="${esc(P.bio)}" placeholder="aries · loves flowers · wants everything pink"></label>
    <div class="field">${L('profile picture')}
      <div class="upl"><div class="prev" id="pp" style="${P.pfp ? `background-image:url(${esc(P.pfp)})` : ''}">${P.pfp ? '' : 'none'}</div>
      <button type="button" class="btn small" id="pu">upload photo</button><button type="button" class="btn small ghost" id="pr">remove</button></div></div>
    <div class="field">${L('banner')}
      <div class="swatches" id="bc"><button type="button" class="btn small ${P.banner.type === 'color' && P.banner.value === 'theme' ? 'solid' : ''}" data-c="theme">theme colour</button>${BANNER_COLORS.map((c) => `<button type="button" class="sw ${P.banner.type === 'color' && P.banner.value === c ? 'on' : ''}" data-c="${c}" style="background:${c}"></button>`).join('')}
      <input type="color" id="bcc" value="${P.banner.type === 'color' && P.banner.value[0] === '#' ? P.banner.value : '#cdd8b4'}" title="any colour"><button type="button" class="btn small" id="bu">upload image</button></div></div>
    <label class="field"><span>currency symbol</span><input type="text" id="pc" maxlength="3" value="${esc(P.currency)}" style="width:90px"></label>
    <div class="foot"><button class="btn ghost" id="mc">cancel</button><button class="btn solid" id="ms">save</button></div>`, (bg, close) => {
    const mark = (sel, attr, val) => $$(sel, bg).forEach((x) => x.classList.toggle('on', x.dataset[attr] === val));
    const live = () => { applyTheme(P); const n = $('.who .name'); if (n) { n.setAttribute('style', nameStyle(P)); } };
    $$('#th button', bg).forEach((b) => b.onclick = () => { P.colorTheme = b.dataset.t; mark('#th button', 't', P.colorTheme); live(); });
    $$('#fs button', bg).forEach((b) => b.onclick = () => { P.fontTheme = b.dataset.f; mark('#fs button', 'f', P.fontTheme); live(); });
    $$('#nf button', bg).forEach((b) => b.onclick = () => { P.nameFont = b.dataset.n; mark('#nf button', 'n', P.nameFont); live(); });
    $$('#nc [data-c]', bg).forEach((b) => b.onclick = () => { P.nameColor = b.dataset.c; if (b.dataset.c) $('#ncc', bg).value = b.dataset.c; mark('#nc .sw', 'c', P.nameColor); live(); });
    $('#ncc', bg).oninput = (e) => { P.nameColor = e.target.value; mark('#nc .sw', 'c', ''); live(); };
    $$('#bc [data-c]', bg).forEach((b) => b.onclick = () => { P.banner = { type: 'color', value: b.dataset.c }; mark('#bc .sw', 'c', b.dataset.c); $$('#bc .btn[data-c]', bg).forEach((x) => x.classList.toggle('solid', b.dataset.c === 'theme')); const bn = $('.banner'); if (bn) { bn.style.backgroundImage = ''; bn.style.backgroundColor = b.dataset.c === 'theme' ? 'var(--sage)' : b.dataset.c; } });
    $('#bcc', bg).oninput = (e) => { P.banner = { type: 'color', value: e.target.value }; mark('#bc .sw', 'c', ''); const bn = $('.banner'); if (bn) { bn.style.backgroundImage = ''; bn.style.backgroundColor = e.target.value; } };
    $('#bu', bg).onclick = async () => { const u = await pickImage(1600); if (u) { P.banner = { type: 'image', value: u }; mark('#bc .sw', 'c', ''); toast('banner picked — hit save'); } };
    $('#pu', bg).onclick = async () => { const u = await pickImage(600); if (u) { P.pfp = u; const pp = $('#pp', bg); pp.style.backgroundImage = `url(${u})`; pp.textContent = ''; } };
    $('#pr', bg).onclick = () => { P.pfp = ''; const pp = $('#pp', bg); pp.style.backgroundImage = ''; pp.textContent = 'none'; };
    $('#mc', bg).onclick = () => close(true);
    $('#ms', bg).onclick = async () => {
      P.displayName = $('#pn', bg).value.trim() || me.username; P.bio = $('#pb', bg).value; P.currency = $('#pc', bg).value || '$';
      await persist({ profile: P }); close(); drawProfile(); toast('saved ♡');
    };
  }, () => { applyTheme(me.profile); drawProfile(); });
}

function itemModal(item) {
  const it = item ? JSON.parse(JSON.stringify(item)) : { id: rid(), name: '', image: '', links: [{ label: '', url: '' }], min: null, max: null, note: '', want: 2 };
  if (!it.links.length) it.links.push({ label: '', url: '' });
  const cur = me.profile.currency;
  modal(`<h2>${item ? 'edit wish' : 'a new wish'}</h2>
    <label class="field"><span>what is it?</span><input type="text" id="in" maxlength="80" value="${esc(it.name)}" placeholder="e.g. pink film camera"></label>
    <div class="field"><span style="display:block;font-family:var(--f-mono);font-size:.72rem;text-transform:uppercase;letter-spacing:.08em;color:var(--ink);margin-bottom:4px">photo</span>
      <div class="upl"><div class="prev" id="ip" style="${it.image ? `background-image:url(${esc(it.image)})` : ''}">${it.image ? '' : 'no photo'}</div>
      <button type="button" class="btn small" id="iu">upload photo</button><button type="button" class="btn small ghost" id="ir">remove</button></div></div>
    <div class="field"><span style="display:block;font-family:var(--f-mono);font-size:.72rem;text-transform:uppercase;letter-spacing:.08em;color:var(--ink);margin-bottom:4px">price range (${esc(cur)})</span>
      <div class="pricegrid"><input type="number" id="pmin" min="0" step="any" placeholder="from" value="${it.min ?? ''}"><span>to</span><input type="number" id="pmax" min="0" step="any" placeholder="up to" value="${it.max ?? ''}"></div></div>
    <div class="field"><span style="display:block;font-family:var(--f-mono);font-size:.72rem;text-transform:uppercase;letter-spacing:.08em;color:var(--ink);margin-bottom:4px">where to buy <small>(up to 5 links)</small></span>
      <div id="lk"></div><button type="button" class="btn small" id="la">+ another link</button></div>
    <div class="field"><span style="display:block;font-family:var(--f-mono);font-size:.72rem;text-transform:uppercase;letter-spacing:.08em;color:var(--ink);margin-bottom:4px">how much do you want it?</span>
      <div class="wantpick">${[1, 2, 3].map((n) => `<label style="position:relative"><input type="radio" name="w" value="${n}" ${it.want === n ? 'checked' : ''}><span>${WANT[n]}</span></label>`).join('')}</div></div>
    <label class="field"><span>a note <small>(color, size, why you love it…)</small></span><textarea id="inote" maxlength="240">${esc(it.note)}</textarea></label>
    <div class="err" id="ierr"></div>
    <div class="foot"><button class="btn ghost" id="mc">cancel</button><button class="btn solid" id="ms">save wish</button></div>`, (bg, close) => {
    const drawLinks = () => {
      $('#lk', bg).innerHTML = it.links.map((l, i) => `<div class="linkrow"><input type="text" data-k="label" data-i="${i}" placeholder="store" maxlength="30" value="${esc(l.label)}"><input type="url" data-k="url" data-i="${i}" placeholder="https://…" value="${esc(l.url)}"><button type="button" class="btn small ghost" data-rm="${i}">✕</button></div>`).join('');
      $$('#lk input', bg).forEach((x) => x.oninput = () => { it.links[x.dataset.i][x.dataset.k] = x.value; });
      $$('#lk [data-rm]', bg).forEach((b) => b.onclick = () => { it.links.splice(b.dataset.rm, 1); if (!it.links.length) it.links.push({ label: '', url: '' }); drawLinks(); });
      $('#la', bg).classList.toggle('hidden', it.links.length >= 5);
    };
    drawLinks();
    $('#la', bg).onclick = () => { it.links.push({ label: '', url: '' }); drawLinks(); };
    $('#iu', bg).onclick = async () => { const u = await pickImage(1000); if (u) { it.image = u; const p = $('#ip', bg); p.style.backgroundImage = `url(${u})`; p.textContent = ''; } };
    $('#ir', bg).onclick = () => { it.image = ''; const p = $('#ip', bg); p.style.backgroundImage = ''; p.textContent = 'no photo'; };
    $('#mc', bg).onclick = close;
    $('#ms', bg).onclick = async () => {
      it.name = $('#in', bg).value.trim(); if (!it.name) { $('#ierr', bg).textContent = 'give your wish a name ♡'; return; }
      const mn = $('#pmin', bg).value, mx = $('#pmax', bg).value;
      it.min = mn === '' ? null : +mn; it.max = mx === '' ? null : +mx;
      if (it.min != null && it.max != null && it.min > it.max) [it.min, it.max] = [it.max, it.min];
      it.note = $('#inote', bg).value; it.want = +($('input[name=w]:checked', bg) || { value: 2 }).value;
      it.links = it.links.filter((l) => l.url.trim()).map((l) => ({ label: l.label, url: /^https?:\/\//i.test(l.url.trim()) ? l.url.trim() : 'https://' + l.url.trim() }));
      const items = item ? me.items.map((x) => (x.id === it.id ? it : x)) : [...me.items, it];
      await persist({ items }); close(); drawProfile(); toast('wish saved ♡');
    };
  });
}

function occModal() {
  const list = JSON.parse(JSON.stringify(me.occasions));
  list.push({ id: rid(), title: '', date: '' });
  modal(`<h2>occasions</h2><p style="margin-top:-8px">birthday, wedding, graduation… the date is optional.</p>
    <div id="ol"></div><div class="err" id="oerr"></div>
    <div class="foot"><button class="btn ghost" id="mc">cancel</button><button class="btn solid" id="ms">save</button></div>`, (bg, close) => {
    const draw = () => {
      $('#ol', bg).innerHTML = list.map((o, i) => `<div class="occ-edit"><input type="text" data-i="${i}" data-k="title" maxlength="50" placeholder="e.g. my birthday" value="${esc(o.title)}"><input type="date" data-i="${i}" data-k="date" value="${esc(o.date)}"><button type="button" class="btn small ghost" data-rm="${i}">✕</button></div>`).join('')
        + '<button type="button" class="btn small" id="oa">+ another</button>';
      $$('#ol input', bg).forEach((x) => x.oninput = () => { list[x.dataset.i][x.dataset.k] = x.value; });
      $$('#ol [data-rm]', bg).forEach((b) => b.onclick = () => { list.splice(b.dataset.rm, 1); draw(); });
      $('#oa', bg).onclick = () => { list.push({ id: rid(), title: '', date: '' }); draw(); };
    };
    draw(); $('#mc', bg).onclick = close;
    $('#ms', bg).onclick = async () => {
      await persist({ occasions: list.filter((o) => o.title.trim()) }); close(); drawProfile(); toast('saved ♡');
    };
  });
}

/* ---------- music player ---------- */
const music = { list: [], i: 0, on: false, audio: new Audio() };
music.audio.volume = 0.55;
async function initMusic() {
  try { music.list = await (await fetch('/music/playlist.json', { cache: 'no-cache' })).json(); } catch (e) { music.list = []; }
  const saved = JSON.parse(localStorage.getItem('mp') || '{}');
  music.i = Math.min(saved.i || 0, Math.max(0, music.list.length - 1));
  music.audio.addEventListener('ended', () => next());
  music.audio.addEventListener('error', () => toast('couldn’t play that song — check the file name in playlist.json'));
  drawMusic();
  if (saved.on && music.list.length) { // browsers need a tap before sound; resume on the first one
    const resume = () => { play(); window.removeEventListener('pointerdown', resume); };
    window.addEventListener('pointerdown', resume);
  }
}
const track = () => music.list[music.i];
function loadTrack() { const t = track(); if (t) { music.audio.src = '/music/' + encodeURIComponent(t.file); } }
async function play() {
  if (!music.list.length) return toast('add songs to the public/music folder, then list them in playlist.json ♪');
  if (!music.audio.src) loadTrack();
  try { await music.audio.play(); music.on = true; } catch (e) { music.on = false; }
  save(); drawMusic();
}
function pause() { music.audio.pause(); music.on = false; save(); drawMusic(); }
function next() { if (!music.list.length) return; music.i = (music.i + 1) % music.list.length; loadTrack(); play(); }
const save = () => localStorage.setItem('mp', JSON.stringify({ on: music.on, i: music.i }));
function drawMusic() {
  const t = track();
  $('#music').className = music.on ? 'playing' : '';
  $('#music').innerHTML = `<button class="mbtn" id="mtoggle" aria-label="${music.on ? 'pause music' : 'play music'}"><span class="disc"></span>
    <svg viewBox="0 0 24 24">${music.on ? '<rect x="6" y="5" width="4" height="14"/><rect x="14" y="5" width="4" height="14"/>' : '<path d="M7 4.5v15l12-7.5z"/>'}</svg></button>
    <div class="mmeta"><span class="t">♪ ${t ? esc(t.title + (t.artist ? ' — ' + t.artist : '')) : 'no songs yet'}</span>${music.list.length > 1 ? '<button id="mnext" title="next">next ⏭</button>' : ''}</div>`;
  $('#mtoggle').onclick = () => { music.on ? pause() : play(); $('#music').classList.add('open'); clearTimeout(drawMusic.t); drawMusic.t = setTimeout(() => $('#music').classList.remove('open'), 2500); };
  const n = $('#mnext'); if (n) n.onclick = next;
}

/* ---------- boot ---------- */
async function loadMe() { try { me = (await api('GET', '/api/me')).user; } catch (e) { me = null; } }
(async () => { await loadMe(); initMusic(); route(); })();
