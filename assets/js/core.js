// core.js : small helpers shared by every screen: templating, language, routing,
// on-device storage, dialogs and status messages. No framework, no build step.

/* ---------------- templating ---------------- */
export class Raw { constructor(s) { this.s = s; } toString() { return this.s; } }
export const raw = (s) => new Raw(String(s ?? ''));
const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ESC[c]);
function val(v) {
  if (v == null || v === false || v === true) return '';
  if (v instanceof Raw) return v.s;
  if (Array.isArray(v)) return v.map(val).join('');
  return esc(v);
}
// html`...` escapes every interpolated value unless it is Raw (another html`` result or raw()).
export function html(strings, ...vals) {
  let out = '';
  for (let i = 0; i < strings.length; i++) { out += strings[i]; if (i < vals.length) out += val(vals[i]); }
  return new Raw(out);
}

/* ---------------- language ---------------- */
let _lang = 'en';
const STR = {};
export function addStrings(dict) { Object.assign(STR, dict); }
export const lang = () => _lang;
export const isAr = () => _lang === 'ar';
export function setLang(l) {
  _lang = l === 'ar' ? 'ar' : 'en';
  document.documentElement.lang = _lang;
  document.documentElement.dir = _lang === 'ar' ? 'rtl' : 'ltr';
}
export function t(key, vars) {
  const e = STR[key];
  if (!e) { console.warn('[i18n] missing string:', key); return key; }
  let s = e[_lang === 'ar' ? 1 : 0];
  if (vars) s = s.replace(/\{(\w+)\}/g, (m, k) => (vars[k] ?? m));
  return s;
}
export const hasString = (k) => !!STR[k];
export const allStrings = () => STR;
// L() picks the current language from a { en, ar } data object.
export const L = (o) => (o == null ? '' : (typeof o === 'string' ? o : (o[_lang] ?? o.en ?? '')));

/* ---------------- numbers, money, dates ---------------- */
export const nf = (n) => Number(n).toLocaleString('en-US', { maximumFractionDigits: 2 });
// Amounts are integer piastres everywhere; only this function turns them into text.
const egpNum = (p) => (Math.abs(p) / 100).toLocaleString('en-US', { minimumFractionDigits: p % 100 ? 2 : 0, maximumFractionDigits: 2 });
export function egpText(p) {
  const sign = p < 0 ? '-' : '';
  return _lang === 'ar' ? `${sign}${egpNum(p)} ج.م` : `${sign}EGP ${egpNum(p)}`;
}
// A negative amount in Arabic keeps its minus on the left of the digits.
export const egp = (p) => raw(`<bdi class="money">${p < 0 && _lang === 'ar' ? `<span dir="ltr">-${egpNum(p)}</span> ج.م` : esc(egpText(p))}</bdi>`);
const TZ = 'Africa/Cairo';
const loc = () => (_lang === 'ar' ? 'ar-EG-u-nu-latn' : 'en-GB');
export function fmtDate(d, opts = { weekday: 'short', day: 'numeric', month: 'short' }) {
  return new Intl.DateTimeFormat(loc(), { timeZone: TZ, ...opts }).format(new Date(d));
}
export function fmtDateTime(d) {
  return new Intl.DateTimeFormat(loc(), { timeZone: TZ, day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', hour12: false }).format(new Date(d));
}
// Arabic-Indic and Persian digits typed by a shopper become Western digits before parsing.
export function normDigits(s) {
  return String(s ?? '').replace(/[\u0660-\u0669]/g, (d) => d.charCodeAt(0) - 0x660)
    .replace(/[\u06F0-\u06F9]/g, (d) => d.charCodeAt(0) - 0x6F0).replace(/[\u066B\u060C]/g, '.');
}
export function parseNum(s) {
  const v = parseFloat(normDigits(s).replace(',', '.').replace(/[^\d.\-]/g, ''));
  return Number.isFinite(v) ? v : null;
}

/* ---------------- routing (hash based so it works on static hosting) ---------------- */
export function parseHash(h = location.hash) {
  const s = h.replace(/^#\/?/, '');
  const qi = s.indexOf('?');
  const path = qi >= 0 ? s.slice(0, qi) : s;
  const qs = qi >= 0 ? s.slice(qi + 1) : '';
  const parts = path.split('/').filter(Boolean).map((p) => { try { return decodeURIComponent(p); } catch { return p; } });
  let lg = null;
  if (parts[0] === 'en' || parts[0] === 'ar') lg = parts.shift();
  return { lang: lg, parts, query: new URLSearchParams(qs), path: parts.join('/'), qs };
}
export function buildQuery(q) {
  if (!q) return '';
  const sp = new URLSearchParams();
  for (const [k, v] of Object.entries(q)) {
    if (v == null || v === '' || v === false) continue;
    if (Array.isArray(v)) { if (v.length) sp.set(k, v.join(',')); } else sp.set(k, String(v));
  }
  const s = sp.toString();
  return s ? '?' + s : '';
}
export function href(path = '', query, forLang) {
  const p = String(path).replace(/^\/+/, '');
  return `#/${forLang || _lang}/${p}${buildQuery(query)}`;
}
export function go(path, query, opts = {}) {
  const h = href(path, query);
  if (opts.replace) { history.replaceState(history.state, '', h); window.dispatchEvent(new Event('app:route')); }
  else if (location.hash === h) window.dispatchEvent(new Event('app:route'));
  else { window.dispatchEvent(new Event('app:nav')); location.hash = h; }
}

/* ---------------- on-device storage ---------------- */
const PREFIX = 'khayt:';
let ls = null;
try { ls = window.localStorage; ls.setItem(PREFIX + '_t', '1'); ls.removeItem(PREFIX + '_t'); } catch { ls = null; }
const mem = {};
const subs = new Set();
export const store = {
  get(k, d) {
    try { const v = ls ? ls.getItem(PREFIX + k) : mem[k]; return v == null ? d : JSON.parse(v); } catch { return d; }
  },
  set(k, v) {
    const s = JSON.stringify(v);
    try { if (ls) ls.setItem(PREFIX + k, s); else mem[k] = s; } catch { mem[k] = s; }
    subs.forEach((fn) => fn(k));
  },
  del(k) { try { if (ls) ls.removeItem(PREFIX + k); } catch { /* ignore */ } delete mem[k]; subs.forEach((fn) => fn(k)); },
  keys() {
    const out = [];
    if (ls) { for (let i = 0; i < ls.length; i++) { const k = ls.key(i); if (k && k.startsWith(PREFIX)) out.push(k.slice(PREFIX.length)); } }
    return out.concat(Object.keys(mem).filter((k) => !out.includes(k)));
  },
  on(fn) { subs.add(fn); return () => subs.delete(fn); },
};
export function uid(n = 20) {
  const a = new Uint8Array(n);
  (window.crypto || window.msCrypto).getRandomValues(a);
  const abc = 'abcdefghijkmnpqrstuvwxyz23456789';
  return Array.from(a, (b) => abc[b % abc.length]).join('');
}
// Small deterministic hash + PRNG so example stock and reviews are the same on every visit.
export function hash(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
export function rng(seed) {
  let s = seed >>> 0;
  return () => { s |= 0; s = (s + 0x6D2B79F5) | 0; let x = Math.imul(s ^ (s >>> 15), 1 | s); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
}

/* ---------------- motion preference ---------------- */
export const reducedMotion = () => store.get('reduceMotion', false) || window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------------- status messages ---------------- */
export function announce(msg) {
  const el = document.getElementById('sr-status');
  if (!el) return;
  el.textContent = '';
  setTimeout(() => { el.textContent = msg; }, 40);
}
let toastTimer = null;
export function toast(msg, opts = {}) {
  const root = document.getElementById('toast-root');
  if (!root) return;
  clearTimeout(toastTimer);
  root.innerHTML = html`<div class="toast" role="status">
      <span>${msg}</span>
      ${opts.action ? html`<button type="button" class="toast-action" id="toast-action">${opts.action.label}</button>` : ''}
    </div>`.s;
  if (opts.action) root.querySelector('#toast-action').addEventListener('click', () => { root.innerHTML = ''; opts.action.fn(); });
  toastTimer = setTimeout(() => { root.innerHTML = ''; }, opts.timeout || (opts.action ? 7000 : 3200));
}

/* ---------------- dialogs: one at a time, focus trapped, Escape closes, focus returns ---------------- */
let current = null;
const FOCUSABLE = 'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';
export function openDialog({ title, body, kind = 'sheet', onMount, onClose, footer, wide = false, id = 'dialog' }) {
  if (current) current.close(true);
  const opener = document.activeElement;
  const root = document.getElementById('overlay-root');
  const wrap = document.createElement('div');
  wrap.className = `overlay overlay-${kind}${wide ? ' overlay-wide' : ''}`;
  wrap.innerHTML = html`
    <div class="overlay-backdrop" data-close="1"></div>
    <div class="overlay-panel" role="dialog" aria-modal="true" aria-labelledby="${id}-title" id="${id}">
      <div class="overlay-head">
        <h2 id="${id}-title" class="overlay-title">${title}</h2>
        <button type="button" class="icon-btn" data-close="1" aria-label="${t('c.close')}">${icon('x')}</button>
      </div>
      <div class="overlay-body">${body}</div>
      ${footer ? html`<div class="overlay-foot">${footer}</div>` : ''}
    </div>`.s;
  root.appendChild(wrap);
  document.body.classList.add('has-overlay');
  const panel = wrap.querySelector('.overlay-panel');
  const close = (silent) => {
    if (!wrap.isConnected) return;
    wrap.remove();
    document.removeEventListener('keydown', onKey, true);
    if (current && current.wrap === wrap) current = null;
    if (!document.querySelector('.overlay')) document.body.classList.remove('has-overlay');
    if (onClose) onClose();
    if (!silent && opener && opener.isConnected && opener.focus) opener.focus();
    else if (!silent && opener && opener.id) { const again = document.getElementById(opener.id); if (again) again.focus(); }
  };
  const onKey = (e) => {
    if (e.key === 'Escape') { e.preventDefault(); close(); return; }
    if (e.key !== 'Tab') return;
    const f = [...panel.querySelectorAll(FOCUSABLE)].filter((x) => x.offsetParent !== null);
    if (!f.length) return;
    const first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    else if (!panel.contains(document.activeElement)) { e.preventDefault(); first.focus(); }
  };
  document.addEventListener('keydown', onKey, true);
  wrap.addEventListener('click', (e) => { if (e.target.closest('[data-close]')) close(); });
  current = { wrap, close };
  if (onMount) onMount(panel, close);
  const auto = panel.querySelector('[data-autofocus]') || panel.querySelector('.overlay-head .icon-btn');
  if (auto) auto.focus();
  return { el: panel, close };
}
export const closeDialog = () => { if (current) current.close(); };

/* ---------------- event delegation scoped to one rendered screen ---------------- */
export function on(root, type, selector, fn) {
  root.addEventListener(type, (e) => {
    const target = e.target.closest ? e.target.closest(selector) : null;
    if (target && root.contains(target)) fn(e, target);
  });
}

/* ---------------- icons (inline, stroke based, follow text colour) ---------------- */
const P = {
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.6-3.6"/>',
  bag: '<path d="M5 8h14l-1 12H6L5 8Z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>',
  heart: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.600-7 10-7 10Z"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.500-6 8-6s6.500 2 8 6"/>',
  shop: '<path d="M4 9h16l-1.200 11H5.200L4 9Z"/><path d="M4 9l2-5h12l2 5"/><path d="M10 13h4"/>',
  looks: '<rect x="4" y="4" width="7" height="9"/><rect x="13" y="4" width="7" height="5"/><rect x="13" y="11" width="7" height="9"/><rect x="4" y="15" width="7" height="5"/>',
  cube: '<path d="m12 3 8 4.500v9L12 21l-8-4.500v-9L12 3Z"/><path d="m4 7.500 8 4.500 8-4.500M12 12v9"/>',
  x: '<path d="M6 6l12 12M18 6 6 18"/>',
  check: '<path d="m5 12.500 4.500 4.500L19 7"/>',
  chevron: '<path d="m9 5 7 7-7 7"/>',
  back: '<path d="m15 5-7 7 7 7"/>',
  down: '<path d="m5 9 7 7 7-7"/>',
  filter: '<path d="M4 6h16M7 12h10M10 18h4"/>',
  truck: '<path d="M3 6h11v10H3zM14 10h4l3 3v3h-7"/><circle cx="7" cy="18" r="2"/><circle cx="17" cy="18" r="2"/>',
  swap: '<path d="M7 7h12l-3-3M17 17H5l3 3"/>',
  box: '<path d="m12 3 8 4v10l-8 4-8-4V7l8-4Z"/><path d="m4 7 8 4 8-4M12 11v10"/>',
  pin: '<path d="M12 21s-6-5.500-6-11a6 6 0 0 1 12 0c0 5.500-6 11-6 11Z"/><circle cx="12" cy="10" r="2.200"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.200 3 14.800 0 18M12 3c-3 3.200-3 14.800 0 18"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  minus: '<path d="M5 12h14"/>',
  trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
  rotl: '<path d="M4 12a8 8 0 1 0 2.600-5.900"/><path d="M4 4v5h5"/>',
  rotr: '<path d="M20 12a8 8 0 1 1-2.600-5.900"/><path d="M20 4v5h-5"/>',
  zoomin: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.600-3.600M8 11h6M11 8v6"/>',
  zoomout: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.600-3.600M8 11h6"/>',
  reset: '<path d="M12 5a7 7 0 1 1-6.600 4.600"/><path d="M5 4v6h6"/>',
  ruler: '<path d="m3 16 13-13 5 5L8 21l-5-5Z"/><path d="m7 12 2 2M10 9l2 2M13 6l2 2"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.500v.500"/>',
  alert: '<path d="M12 3 2 20h20L12 3Z"/><path d="M12 10v5M12 17.500v.500"/>',
  share: '<path d="M12 15V3M8 7l4-4 4 4M5 12v8h14v-8"/>',
  download: '<path d="M12 3v12M8 11l4 4 4-4M5 20h14"/>',
  edit: '<path d="m4 20 4-1L20 7l-3-3L5 16l-1 4Z"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  phone: '<path d="M6 3h4l1 5-2.500 1.500a12 12 0 0 0 6 6L16 13l5 1v4a2 2 0 0 1-2 2A16 16 0 0 1 4 5a2 2 0 0 1 2-2Z"/>',
  receipt: '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2V3Z"/><path d="M9 8h6M9 12h6"/>',
  star: '<path d="m12 3 2.700 5.800 6.300.800-4.600 4.300 1.200 6.300L12 17.200 6.400 20.200l1.200-6.300L3 9.600l6.300-.800L12 3Z"/>',
  layers: '<path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="m3 12 9 5 9-5M3 16l9 5 9-5"/>',
  eye: '<path d="M2 12s3.600-7 10-7 10 7 10 7-3.600 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
  palette: '<path d="M12 3a9 9 0 1 0 0 18c1.500 0 2-1 2-2 0-1.500 1-2 2-2h2a3 3 0 0 0 3-3c0-5-4-9-9-9Z"/><circle cx="7.500" cy="11" r="1"/><circle cx="10.500" cy="7.500" r="1"/><circle cx="15" cy="7.500" r="1"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  lock: '<rect x="5" y="11" width="14" height="9"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  wifi: '<path d="M2 9a15 15 0 0 1 20 0M5 12.500a10 10 0 0 1 14 0M8.500 16a5 5 0 0 1 7 0"/><circle cx="12" cy="19" r="1"/>',
};
const FLIP = new Set(['chevron', 'back', 'truck']);
export function icon(name, cls = '') {
  const p = P[name] || P.info;
  const filled = name === 'star';
  return raw(`<svg class="ic${FLIP.has(name) ? ' dir-flip' : ''}${cls ? ' ' + cls : ''}" viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" focusable="false" fill="${filled ? 'currentColor' : 'none'}" stroke="${filled ? 'none' : 'currentColor'}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`);
}
