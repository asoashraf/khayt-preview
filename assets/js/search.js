// search.js : on-device search for the preview. Handles Arabic and English, common Egyptian
// spellings, curated aliases and small typos. A real build would run this on the server.
import { html, t, L, lang, href, addStrings, normDigits, egp } from './core.js';
import { liveProducts, BRANDS, CATEGORIES, LOOKS, COLORS, curPrice } from './data.js';
import { productAvailable } from './shop.js';
import { garmentSVG } from './art.js';

addStrings({
  'sg.products': ['Products', 'منتجات'], 'sg.brands': ['Brands', 'براندات'], 'sg.cats': ['Categories', 'أقسام'], 'sg.looks': ['Looks', 'لوكات'],
  'sg.none': ['No matches yet. Press Enter to see search help.', 'مفيش نتايج لسه. دوس Enter عشان تشوف اقتراحات.'], 'sg.all': ['See all results for “{q}”', 'شوف كل نتايج «{q}»'],
});

export function norm(s) {
  return normDigits(String(s || '')).toLowerCase()
    .replace(/[\u064B-\u0652\u0670\u0640]/g, '')
    .replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي')
    .replace(/[^a-z0-9\u0600-\u06FF]+/g, ' ').trim();
}
// Each row: canonical token, then every spelling that should mean the same thing.
const ALIAS_ROWS = [
  ['hoodie', 'hoodie', 'hoody', 'hoodies', 'هودي', 'هوديز', 'هودى'], ['oversized', 'oversized', 'oversize', 'over size', 'اوفرسايز', 'اوفر سايز'],
  ['tee', 'tshirt', 't shirt', 'tee', 'tees', 'tshirts', 'تيشيرت', 'تي شيرت', 'تيشرت', 'تشيرت', 'تيشيرتات'],
  ['shirt', 'shirt', 'shirts', 'قميص', 'قمصان', 'amis', 'blouse', 'بلوزه'], ['polo', 'polo', 'بولو'],
  ['trousers', 'trousers', 'trouser', 'pants', 'pant', 'بنطلون', 'بناطيل', 'بنطلونات', 'bantalon'], ['jogger', 'jogger', 'joggers', 'sweatpants', 'جوجر', 'تريننج'],
  ['jacket', 'jacket', 'jackets', 'جاكيت', 'جاكت', 'جاكيتات', 'jaket'], ['overshirt', 'overshirt', 'shacket', 'اوفر شيرت', 'اوفرشيرت'], ['blazer', 'blazer', 'بليزر'],
  ['dress', 'dress', 'dresses', 'فستان', 'فساتين', 'fostan'], ['skirt', 'skirt', 'skirts', 'جيبه', 'جيب', 'جونله', 'جيبات'],
  ['shorts', 'shorts', 'short', 'شورت', 'شورتات'], ['abaya', 'abaya', 'abayas', 'عبايه', 'عبايات', 'عبايا'], ['kimono', 'kimono', 'كيمونو', 'cardigan', 'كارديجان'],
  ['sweatshirt', 'sweatshirt', 'sweat shirt', 'crewneck', 'سويت شيرت', 'سويتشيرت'], ['linen', 'linen', 'كتان'], ['cotton', 'cotton', 'قطن'],
  ['cap', 'cap', 'caps', 'hat', 'hats', 'كاب', 'طاقيه', 'باكيت'], ['tote', 'tote', 'bag', 'bags', 'شنطه', 'شنط'],
  ['wide', 'wide', 'wide leg', 'palazzo', 'واسع', 'بلازو'], ['sale', 'sale', 'discount', 'تخفيض', 'خصم', 'اوكازيون'], ['new', 'new', 'جديد'],
  ['women', 'women', 'woman', 'womens', 'ladies', 'حريمي', 'بنات', 'نسائي'], ['men', 'men', 'man', 'mens', 'رجالي', 'رجال', 'ولاد'],
  ['3d', '3d', 'ثري دي', 'افاتار', 'avatar'],
];
const ALIAS = new Map();
ALIAS_ROWS.forEach(([canon, ...forms]) => forms.forEach((f) => ALIAS.set(norm(f), canon)));
const TYPE_CANON = { tee: 'tee', longsleeve: 'tee', sweatshirt: 'sweatshirt', hoodie: 'hoodie', shirt: 'shirt', polo: 'polo', overshirt: 'overshirt', jacket: 'jacket', blazer: 'blazer', kimono: 'kimono', abaya: 'abaya', trousers: 'trousers', jogger: 'jogger', wide: 'wide', shorts: 'shorts', skirt: 'skirt', dress: 'dress', cap: 'cap', hat: 'cap', tote: 'tote' };

function canonTokens(text) {
  let s = ' ' + norm(text) + ' ';
  // multi-word aliases first, longest first
  [...ALIAS.keys()].filter((k) => k.includes(' ')).sort((a, b) => b.length - a.length).forEach((k) => { s = s.replace(' ' + k + ' ', ' ' + ALIAS.get(k) + ' '); });
  return s.trim().split(' ').filter(Boolean).map((w) => ALIAS.get(w) || w);
}
let INDEX = null;
function index() {
  if (INDEX) return INDEX;
  INDEX = liveProducts().map((p) => {
    const words = new Set();
    const add = (txt) => canonTokens(txt).forEach((w) => words.add(w));
    add(p.name.en); add(p.name.ar); add(p.brandObj.n.en); add(p.brandObj.n.ar); add(p.catObj.n.en); add(p.catObj.n.ar);
    words.add(TYPE_CANON[p.type]); add(p.fit); add(p.material.en); add(p.material.ar);
    if (p.fit === 'oversized') words.add('oversized');
    if (['trousers', 'jogger', 'wide'].includes(p.type)) words.add('trousers');
    if (p.type === 'longsleeve') add('long sleeve كم طويل');
    p.colors.forEach((c) => { add(COLORS[c].n.en); add(COLORS[c].n.ar); words.add(COLORS[c].f); });
    if (p.saleP) words.add('sale'); if (p.isNew) words.add('new'); if (p.three) words.add('3d');
    words.add(p.dept); if (p.dept === 'unisex') { words.add('men'); words.add('women'); }
    return { p, words: [...words], name: [norm(p.name.en), norm(p.name.ar)], brand: [norm(p.brandObj.n.en), norm(p.brandObj.n.ar)] };
  });
  return INDEX;
}
function lev(a, b) {
  if (Math.abs(a.length - b.length) > 2) return 3;
  const dp = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 1; j <= b.length; j++) dp[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return dp[a.length][b.length];
}
function tokenScore(tok, words) {
  let best = 0;
  for (const w of words) {
    if (w === tok) return 3;
    if (tok.length >= 2 && w.startsWith(tok)) best = Math.max(best, 2);
    else if (tok.length >= 4 && lev(tok, w) <= (tok.length >= 7 ? 2 : 1)) best = Math.max(best, 1);
  }
  return best;
}
// Every word of the query has to match something (no silent replacement of what was typed).
export function searchProducts(q) {
  const toks = canonTokens(q);
  const nq = norm(q);
  if (!toks.length) return [];
  const out = [];
  for (const e of index()) {
    let score = 0, ok = true;
    for (const tk of toks) { const s = tokenScore(tk, e.words); if (!s) { ok = false; break; } score += s; }
    if (!ok) continue;
    if (e.name.includes(nq) || e.brand.includes(nq)) score += 20;
    else if (e.name.some((n) => n.startsWith(nq))) score += 8;
    if (productAvailable(e.p) > 0) score += 1.5;
    out.push({ p: e.p, score: score + e.p.sold / 5000 });
  }
  return out.sort((a, b) => b.score - a.score).map((x) => x.p);
}
export function relatedTerms(q) {
  const toks = canonTokens(q);
  const vocab = new Set();
  index().forEach((e) => e.words.forEach((w) => vocab.add(w)));
  const out = [];
  for (const tk of toks) {
    let best = null, bd = 3;
    vocab.forEach((w) => { const d = lev(tk, w); if (d < bd && d > 0) { bd = d; best = w; } });
    if (best && bd <= 2) out.push(best);
  }
  return [...new Set(out)].slice(0, 3);
}
export function suggest(q) {
  const nq = norm(q);
  if (nq.length < 2) return null;
  const toks = canonTokens(q);
  const hit = (obj) => [obj.en, obj.ar].some((s) => { const n = norm(s); return n.includes(nq) || canonTokens(s).some((w) => toks.includes(w)); });
  return {
    products: searchProducts(q).slice(0, 4),
    brands: BRANDS.filter((b) => hit(b.n)).slice(0, 3),
    cats: CATEGORIES.filter((c) => hit(c.n) || c.types.some((ty) => toks.includes(TYPE_CANON[ty]))).slice(0, 3),
    looks: LOOKS.filter((l) => hit(l.n)).slice(0, 2),
  };
}
export function suggestHTML(q) {
  const s = suggest(q);
  if (!s) return '';
  const any = s.products.length + s.brands.length + s.cats.length + s.looks.length;
  if (!any) return html`<p class="suggest-empty">${t('sg.none')}</p>`.s;
  const grp = (title, items) => (items.length ? html`<h3>${title}</h3>${items}` : '');
  return html`
    ${grp(t('sg.products'), s.products.map((p) => html`<a href="${href('product/' + p.slug)}"><span class="sg-thumb">${garmentSVG(p, null, 'front', { decorative: true })}</span><span><span>${L(p.name)}</span><br><span class="sg-sub">${L(p.brandObj.n)} · ${egp(curPrice(p))}</span></span></a>`))}
    ${grp(t('sg.brands'), s.brands.map((b) => html`<a href="${href('brands/' + b.id)}">${L(b.n)}</a>`))}
    ${grp(t('sg.cats'), s.cats.map((c) => html`<a href="${href('shop/' + c.id)}">${L(c.n)}</a>`))}
    ${grp(t('sg.looks'), s.looks.map((l) => html`<a href="${href('looks/' + l.slug)}">${L(l.n)}</a>`))}
    <a href="${href('search', { q })}"><strong>${t('sg.all', { q })}</strong></a>`.s;
}
// Wires a search input to a suggestion panel: typing, arrow keys, Escape and click-away.
export function attachSuggest(input, panel, onNav) {
  if (input.dataset.sg) return;
  input.dataset.sg = '1';
  let active = -1;
  const links = () => [...panel.querySelectorAll('a')];
  const close = () => { panel.hidden = true; active = -1; input.setAttribute('aria-expanded', 'false'); };
  const open = () => { const h = suggestHTML(input.value); panel.innerHTML = h; panel.hidden = !h; input.setAttribute('aria-expanded', h ? 'true' : 'false'); active = -1; };
  input.setAttribute('role', 'combobox'); input.setAttribute('aria-expanded', 'false');
  input.addEventListener('input', open);
  input.addEventListener('focus', open);
  input.addEventListener('keydown', (e) => {
    const ls = links();
    if (e.key === 'Escape') { close(); return; }
    if (!ls.length || panel.hidden) return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      active = (active + (e.key === 'ArrowDown' ? 1 : -1) + ls.length) % ls.length;
      ls.forEach((a, i) => a.classList.toggle('is-active', i === active));
      ls[active].scrollIntoView({ block: 'nearest' });
    } else if (e.key === 'Enter' && active >= 0) { e.preventDefault(); if (onNav) onNav(); location.hash = ls[active].getAttribute('href'); close(); }
  });
  panel.addEventListener('click', (e) => { if (e.target.closest('a')) close(); });
  document.addEventListener('click', (e) => { if (!panel.contains(e.target) && e.target !== input) close(); });
}
