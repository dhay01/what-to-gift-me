// whattogiftme — Cloudflare Worker: serves the API; static files come from ./public (Workers Assets).
// Bindings: DB (D1), UPLOADS (R2), ASSETS (static files).

const enc = new TextEncoder();
const json = (body, status = 200, headers = {}) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json', ...headers } });
const hexOf = (buf) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
const randHex = (n) => hexOf(crypto.getRandomValues(new Uint8Array(n)));

/* ---------- schema (created on first request, so there is no migration step) ---------- */
let ready;
function init(env) {
  return (ready ||= env.DB.batch([
    env.DB.prepare('CREATE TABLE IF NOT EXISTS users (username TEXT PRIMARY KEY, salt TEXT NOT NULL, hash TEXT NOT NULL, data TEXT NOT NULL, created INTEGER NOT NULL)'),
    env.DB.prepare('CREATE TABLE IF NOT EXISTS sessions (token TEXT PRIMARY KEY, username TEXT NOT NULL, created INTEGER NOT NULL)')
  ]));
}

/* ---------- passwords (PBKDF2; Workers cap iterations at 100k) ---------- */
async function hashPassword(pw, salt = randHex(16)) {
  const key = await crypto.subtle.importKey('raw', enc.encode(pw), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: enc.encode(salt), iterations: 100000 }, key, 256);
  return { salt, hash: hexOf(bits) };
}
function safeEqual(a, b) { if (a.length !== b.length) return false; let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i); return d === 0; }

/* ---------- sessions ---------- */
const cookies = (req) => Object.fromEntries((req.headers.get('Cookie') || '').split(';').map((s) => s.trim().split('=')).filter((a) => a[0]).map(([k, ...v]) => [k, decodeURIComponent(v.join('='))]));
async function currentUser(req, env) {
  const tok = cookies(req).sid; if (!tok) return null;
  const row = await env.DB.prepare('SELECT u.* FROM sessions s JOIN users u ON u.username = s.username WHERE s.token = ?').bind(tok).first();
  return row ? { ...row, data: JSON.parse(row.data) } : null;
}
async function startSession(env, url, username) {
  const tok = randHex(32);
  await env.DB.prepare('INSERT INTO sessions (token, username, created) VALUES (?, ?, ?)').bind(tok, username, Date.now()).run();
  return `sid=${tok}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${60 * 60 * 24 * 60}${url.protocol === 'https:' ? '; Secure' : ''}`;
}

/* ---------- sanitising user data ---------- */
const str = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
const num = (v, lo, hi, d) => { v = Number(v); return Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : d; };
const money = (v) => (v === '' || v === null || v === undefined || !Number.isFinite(Number(v)) || Number(v) < 0) ? null : Math.round(Number(v) * 100) / 100;
const okImg = (u) => typeof u === 'string' && /^\/uploads\/[a-f0-9]{24}\.(jpg|png|webp|gif)$/.test(u) ? u : '';
const okSticker = (u) => typeof u === 'string' && /^\/stickers\/[a-z-]{2,30}\.png$/.test(u) ? u : '';
const okUrl = (u) => { try { const x = new URL(u); return /^https?:$/.test(x.protocol) ? x.href.slice(0, 600) : ''; } catch (e) { return ''; } };
const slug = (v, d) => (typeof v === 'string' && /^[a-z0-9-]{2,20}$/.test(v)) ? v : d;
const hex = (v, d) => (typeof v === 'string' && /^#[0-9a-fA-F]{6}$/.test(v)) ? v : d;
const rid = () => randHex(6);

function cleanProfile(p, old) {
  p = p || {}; const b = p.banner || {};
  return {
    displayName: str(p.displayName, 40) || old.displayName,
    bio: str(p.bio, 160),
    pfp: okImg(p.pfp) || okSticker(p.pfp) || '',
    banner: { type: b.type === 'image' && okImg(b.value) ? 'image' : 'color', value: b.type === 'image' && okImg(b.value) ? b.value : (b.value === 'theme' ? 'theme' : hex(b.value, 'theme')) },
    colorTheme: slug(p.colorTheme, 'lucky'),
    fontTheme: slug(p.fontTheme, 'poster'),
    nameFont: slug(p.nameFont, 'auto'),
    nameColor: p.nameColor === '' ? '' : hex(p.nameColor, ''),
    currency: str(p.currency, 3) || '$',
    stickers: (Array.isArray(p.stickers) ? p.stickers : []).slice(0, 40).map((s) => ({
      id: str(s.id, 12) || rid(), src: okSticker(s.src), x: num(s.x, -10, 110, 50), y: num(s.y, -10, 110, 50),
      size: num(s.size, 4, 60, 16), rot: num(s.rot, -180, 180, 0), z: Math.round(num(s.z, 0, 999, 1))
    })).filter((s) => s.src)
  };
}
const cleanItems = (arr) => (Array.isArray(arr) ? arr : []).slice(0, 200).map((i) => ({
  id: str(i.id, 12) || rid(), name: str(i.name, 80) || 'a little something', image: okImg(i.image),
  links: (Array.isArray(i.links) ? i.links : []).slice(0, 5).map((l) => ({ label: str(l.label, 30), url: okUrl(l.url) })).filter((l) => l.url),
  min: money(i.min), max: money(i.max), note: str(i.note, 240), want: Math.round(num(i.want, 1, 3, 2))
}));
const cleanOccasions = (arr) => (Array.isArray(arr) ? arr : []).slice(0, 30).map((o) => ({
  id: str(o.id, 12) || rid(), title: str(o.title, 50) || 'something nice', date: /^\d{4}-\d{2}-\d{2}$/.test(o.date || '') ? o.date : ''
}));
const publicUser = (u) => ({ username: u.username, profile: u.data.profile, items: u.data.items, occasions: u.data.occasions });
const saveData = (env, username, data) => env.DB.prepare('UPDATE users SET data = ? WHERE username = ?').bind(JSON.stringify(data), username).run();

async function readJSON(req) {
  if (!(req.headers.get('Content-Type') || '').startsWith('application/json')) throw new Error('bad type');
  return await req.json();
}

/* ---------- routes ---------- */
async function api(req, env, url) {
  await init(env);
  const route = req.method + ' ' + url.pathname;
  try {
    if (route === 'POST /api/signup') {
      const b = await readJSON(req);
      const username = str(b.username, 20).toLowerCase();
      if (!/^[a-z0-9_]{3,20}$/.test(username)) return json({ error: 'username: 3–20 letters, numbers or _' }, 400);
      if (typeof b.password !== 'string' || b.password.length < 6) return json({ error: 'password needs at least 6 characters' }, 400);
      if (await env.DB.prepare('SELECT 1 FROM users WHERE username = ?').bind(username).first()) return json({ error: 'that username is taken' }, 409);
      const { salt, hash } = await hashPassword(b.password);
      const displayName = str(b.displayName, 40) || username;
      const data = {
        profile: cleanProfile({ displayName, stickers: [
          { src: '/stickers/sparkle.png', x: 88, y: 14, size: 9, rot: 10, z: 1 },
          { src: '/stickers/lily.png', x: 8, y: 20, size: 13, rot: -12, z: 1 }] }, { displayName }),
        items: [], occasions: []
      };
      try { await env.DB.prepare('INSERT INTO users (username, salt, hash, data, created) VALUES (?, ?, ?, ?, ?)').bind(username, salt, hash, JSON.stringify(data), Date.now()).run(); }
      catch (e) { return json({ error: 'that username is taken' }, 409); }
      return json({ ok: true, username }, 200, { 'Set-Cookie': await startSession(env, url, username) });
    }
    if (route === 'POST /api/login') {
      const b = await readJSON(req);
      const u = await env.DB.prepare('SELECT * FROM users WHERE username = ?').bind(str(b.username, 20).toLowerCase()).first();
      const attempt = typeof b.password === 'string' ? await hashPassword(b.password, u ? u.salt : '0'.repeat(32)) : null;
      if (!u || !attempt || !safeEqual(attempt.hash, u.hash)) return json({ error: 'wrong username or password' }, 401);
      return json({ ok: true, username: u.username }, 200, { 'Set-Cookie': await startSession(env, url, u.username) });
    }
    if (route === 'POST /api/logout') {
      const tok = cookies(req).sid; if (tok) await env.DB.prepare('DELETE FROM sessions WHERE token = ?').bind(tok).run();
      return json({ ok: true }, 200, { 'Set-Cookie': 'sid=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0' });
    }
    if (route === 'GET /api/me') {
      const u = await currentUser(req, env);
      return json({ user: u ? publicUser(u) : null });
    }
    if (route === 'PUT /api/me') {
      const u = await currentUser(req, env); if (!u) return json({ error: 'please log in' }, 401);
      const b = await readJSON(req);
      if (b.profile) u.data.profile = cleanProfile(b.profile, u.data.profile);
      if (b.items) u.data.items = cleanItems(b.items);
      if (b.occasions) u.data.occasions = cleanOccasions(b.occasions);
      await saveData(env, u.username, u.data);
      return json({ user: publicUser(u) });
    }
    if (route === 'POST /api/upload') {
      const u = await currentUser(req, env); if (!u) return json({ error: 'please log in' }, 401);
      const type = req.headers.get('Content-Type') || '';
      const ext = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/gif': 'gif' }[type];
      if (!ext) return json({ error: 'jpg, png, webp or gif only' }, 400);
      const buf = await req.arrayBuffer();
      if (buf.byteLength > 6e6) return json({ error: 'image too big' }, 413);
      const name = randHex(12) + '.' + ext;
      await env.UPLOADS.put(name, buf, { httpMetadata: { contentType: type } });
      return json({ url: '/uploads/' + name });
    }
    if (req.method === 'GET' && url.pathname.startsWith('/api/u/')) {
      const row = await env.DB.prepare('SELECT * FROM users WHERE username = ?').bind(decodeURIComponent(url.pathname.slice(7)).toLowerCase()).first();
      if (!row) return json({ error: 'no such wishlist' }, 404);
      return json({ user: publicUser({ ...row, data: JSON.parse(row.data) }) });
    }
    return json({ error: 'not found' }, 404);
  } catch (e) {
    return json({ error: 'bad request' }, 400);
  }
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (url.pathname.startsWith('/api/')) return api(req, env, url);
    if (url.pathname.startsWith('/uploads/') && req.method === 'GET') {
      const obj = await env.UPLOADS.get(decodeURIComponent(url.pathname.slice(9)));
      if (!obj) return new Response('not found', { status: 404 });
      return new Response(obj.body, { headers: { 'Content-Type': obj.httpMetadata?.contentType || 'application/octet-stream', 'Cache-Control': 'public, max-age=31536000, immutable', 'X-Content-Type-Options': 'nosniff' } });
    }
    return env.ASSETS.fetch(req);
  }
};
