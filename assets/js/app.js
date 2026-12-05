// app.js : boot, routing and the page frame (header, footer, bottom navigation).
import { html, raw, t, L, lang, setLang, href, go, parseHash, buildQuery, store, icon, toast, announce, on, closeDialog } from './core.js';
import './strings.js';
import { SITE } from './data.js';
import { bagCount, toggleSaved } from './shop.js';
import { ART_DEFS } from './art.js';
import { districtLabel, openDistrictDialog, emptyState, POSTERS } from './ui.js';

const ROUTES = {
  '': () => import('./pages/home.js'),
  shop: () => import('./pages/shop.js'), new: () => import('./pages/shop.js'), search: () => import('./pages/shop.js'),
  brands: () => import('./pages/brands.js'),
  looks: () => import('./pages/looks.js'),
  product: () => import('./pages/product.js'),
  'fitting-room': () => import('./pages/fitting.js'),
  saved: () => import('./pages/saved.js'),
  bag: () => import('./pages/bag.js'),
  checkout: () => import('./pages/checkout.js'), pay: () => import('./pages/checkout.js'),
  order: () => import('./pages/order.js'), track: () => import('./pages/order.js'),
  return: () => import('./pages/returns.js'),
  account: () => import('./pages/account.js'),
  help: () => import('./pages/help.js'),
  staff: () => import('./pages/staff.js'),
  preview: () => import('./pages/preview.js'),
};
const FLOW = new Set(['checkout', 'pay', 'return']);

const $ = (id) => document.getElementById(id);
const main = $('main');
let renderToken = 0, lastHash = location.hash, currentView = null, navIntent = false;
const scrollMem = new Map();

function prefLang() {
  const s = store.get('lang', null);
  if (s === 'ar' || s === 'en') return s;
  return (navigator.language || 'en').toLowerCase().startsWith('ar') ? 'ar' : 'en';
}

/* ---------------- page frame ---------------- */
function navLink(path, label, active) { return html`<a href="${href(path)}" ${active ? raw('aria-current="page"') : ''}>${label}</a>`; }
function renderChrome(r, flow) {
  const key = r.parts[0] || '';
  const other = lang() === 'ar' ? 'en' : 'ar';
  const switchHref = `#/${other}/${r.parts.map(encodeURIComponent).join('/')}${r.qs ? '?' + r.qs : ''}`;
  const n = bagCount();
  const dl = districtLabel();
  const name = L(SITE.name);
  document.body.classList.toggle('is-flow', flow);
  $('skip-link').textContent = t('nav.skip');

  $('banner').innerHTML = store.get('hideBanner', false) ? '' : html`<div class="preview-banner"><div class="container">
      <p>${t('banner.text')} <a href="${href('preview')}">${t('banner.guide')}</a></p>
      <button type="button" class="icon-btn icon-btn-s" id="banner-hide" aria-label="${t('banner.hide')}">${icon('x', 'ic-s')}</button></div></div>`.s;

  const logo = html`<a class="logo" href="${href('')}" aria-label="${t('nav.homeLabel', { name })}"><span>${lang() === 'ar' ? name : name.toUpperCase()}</span><i class="logo-dot" aria-hidden="true"></i></a>`;
  const langLink = html`<a class="hdr-lang" href="${switchHref}" lang="${other}" hreflang="${other}" data-keep-scroll="1" aria-label="${t('nav.langLabel')}">${t('nav.lang')}</a>`;
  $('header').innerHTML = flow
    ? html`<div class="container hdr-row hdr-flow">${logo}<span class="hdr-flow-title">${icon('lock', 'ic-s')}${t(key === 'return' ? 'foot.returns' : 'nav.secure')}</span>${langLink}</div>`.s
    : html`<div class="container hdr-row">
        ${logo}
        <nav class="hdr-nav" aria-label="${t('nav.primary')}">
          ${navLink('shop', t('nav.shop'), key === 'shop')}${navLink('new', t('nav.new'), key === 'new')}${navLink('looks', t('nav.looks'), key === 'looks')}
          ${navLink('brands', t('nav.brands'), key === 'brands')}${navLink('fitting-room', t('nav.fitting'), key === 'fitting-room')}
        </nav>
        <form class="hdr-search" role="search" id="hdr-search" autocomplete="off">
          <label class="sr-only" for="hdr-q">${t('nav.search')}</label>
          ${icon('search', 'ic-s')}<input id="hdr-q" name="q" type="search" placeholder="${t('nav.searchPh')}" value="${key === 'search' ? (r.query.get('q') || '') : ''}" enterkeyhint="search" aria-controls="hdr-suggest" aria-autocomplete="list">
          <div class="suggest" id="hdr-suggest" hidden></div>
        </form>
        <button type="button" class="hdr-district" id="hdr-district">${icon('pin', 'ic-s')}<span><span class="hdr-district-k">${dl ? t('dist.deliverTo') : ''}</span> <span class="hdr-district-v">${dl || t('dist.choose')}</span></span></button>
        ${langLink}
        <a class="icon-btn hdr-search-link" href="${href('search')}" aria-label="${t('nav.search')}">${icon('search')}</a>
        <a class="icon-btn hdr-account" href="${href('account')}" aria-label="${t('nav.account')}" ${key === 'account' ? raw('aria-current="page"') : ''}>${icon('user')}</a>
        <a class="icon-btn hdr-bag" href="${href('bag')}" aria-label="${t('nav.bagN', { n })}" id="hdr-bag">${icon('bag')}<span class="count" aria-hidden="true" ${n ? '' : raw('hidden')}>${n}</span></a>
      </div>`.s;

  const bn = [['shop', 'shop', 'nav.shop'], ['looks', 'looks', 'nav.looks'], ['fitting-room', 'cube', 'nav.fittingShort'], ['saved', 'heart', 'nav.saved'], ['account', 'user', 'nav.account']];
  $('bottomnav').setAttribute('aria-label', t('nav.primary'));
  $('bottomnav').innerHTML = flow ? '' : html`${bn.map(([p, ic, k]) => html`<a href="${href(p)}" ${key === p || (p === 'shop' && ['new', 'search', 'product', 'brands'].includes(key)) ? raw('aria-current="page"') : ''}>${icon(ic)}<span>${t(k)}</span></a>`)}`.s;

  const fl = (p, k) => html`<li><a href="${href(p)}">${t(k)}</a></li>`;
  $('footer').innerHTML = flow
    ? html`<div class="container foot-min"><a href="${href('help')}">${t('c.help')}</a><a href="${href('help/returns')}">${t('foot.returns')}</a><a href="${href('help/privacy')}">${t('foot.privacy')}</a></div>`.s
    : html`<div class="container">
      <div class="foot-grid">
        <div class="foot-brand"><p class="logo logo-foot"><span>${lang() === 'ar' ? name : name.toUpperCase()}</span><i class="logo-dot" aria-hidden="true"></i></p><p class="muted small">${t('foot.working')}</p>
          <p class="foot-promise">${t('promise.1.t')}. ${t('promise.2.t')}. ${t('promise.3.t')}.</p></div>
        <nav aria-label="${t('foot.shop')}"><h2>${t('foot.shop')}</h2><ul>${fl('shop', 'nav.shop')}${fl('new', 'nav.new')}${fl('looks', 'nav.looks')}${fl('brands', 'nav.brands')}${fl('fitting-room', 'nav.fitting')}</ul></nav>
        <nav aria-label="${t('foot.help')}"><h2>${t('foot.help')}</h2><ul>${fl('track', 'nav.track')}${fl('help/delivery', 'foot.delivery')}${fl('help/returns', 'foot.returns')}${fl('help/payments', 'foot.payments')}${fl('help/size-guide', 'foot.sizeguide')}${fl('help/how-3d-works', 'foot.how3d')}${fl('help/contact', 'foot.contact')}</ul></nav>
        <nav aria-label="${t('foot.about')}"><h2>${t('foot.about')}</h2><ul>${fl('help/our-story', 'foot.story')}${fl('help/sell-with-us', 'foot.sell')}${fl('help/terms', 'foot.terms')}${fl('help/privacy', 'foot.privacy')}${fl('help/accessibility', 'foot.access')}${fl('help/cookies', 'foot.cookies')}</ul></nav>
        <nav aria-label="${t('foot.work')}"><h2>${t('foot.work')}</h2><ul>${fl('staff', 'foot.staff')}${fl('preview', 'foot.guide')}</ul></nav>
      </div>
      <p class="foot-legal">${t('foot.legal')}</p></div>`.s;
}
function updateBagCount() {
  const n = bagCount();
  document.querySelectorAll('.hdr-bag').forEach((b) => {
    b.setAttribute('aria-label', t('nav.bagN', { n }));
    const c = b.querySelector('.count');
    if (c) { c.textContent = n; c.hidden = !n; }
  });
}

/* ---------------- render ---------------- */
function notFound() {
  return { title: t('err.404.t'), html: html`<div class="container narrow">${emptyState({ top: true, ic: 'search', title: t('err.404.t'), body: t('err.404.b'), actions: html`<a class="btn btn-primary" href="${href('shop')}">${t('err.404.shop')}</a><a class="btn" href="${href('')}">${t('err.404.home')}</a>` })}</div>` };
}
async function render(mode) {
  const r = parseHash();
  if (!r.lang) { history.replaceState(null, '', `#/${prefLang()}/${r.parts.map(encodeURIComponent).join('/')}${r.qs ? '?' + r.qs : ''}`); return render(mode); }
  if (r.lang !== lang() || !document.documentElement.dir) setLang(r.lang);
  store.get('lang') !== r.lang && store.set('lang', r.lang);
  const key = r.parts[0] || '';
  const token = ++renderToken;
  const keepFocusId = mode === 'refresh' && document.activeElement && document.activeElement.id ? document.activeElement.id : null;
  const y = window.scrollY;
  const ctx = { parts: r.parts, query: r.query, key, refresh: () => render('refresh'), go };
  let view;
  try {
    const loader = ROUTES[key];
    const mod = loader ? await loader() : null;
    view = mod ? await mod.default(ctx) : notFound();
    if (!view) view = notFound();
  } catch (e) {
    console.error(e);
    view = { title: t('err.load.t'), html: html`<div class="container narrow">${emptyState({ top: true, ic: 'alert', title: t('err.load.t'), body: t('err.load.b'), actions: html`<button type="button" class="btn btn-primary" onclick="location.reload()">${t('c.retry')}</button>` })}</div>` };
  }
  if (token !== renderToken) return;
  if (view.redirect) { go(view.redirect[0], view.redirect[1], { replace: true }); return; }
  if (currentView && currentView.unmount) { try { currentView.unmount(); } catch (e) { console.error(e); } }
  if (mode !== 'refresh') closeDialog();
  currentView = view;
  const flow = FLOW.has(key) || !!view.flow;
  renderChrome(r, flow);
  document.title = `${view.title ? view.title + ' · ' : ''}${L(SITE.name)}`;
  const el = document.createElement('div');
  el.className = 'page' + (view.cls ? ' ' + view.cls : '');
  el.innerHTML = String(view.html);
  main.replaceChildren(el);
  if (view.mount) view.mount(el, ctx);
  if (mode === 'refresh') {
    window.scrollTo(0, y);
    if (keepFocusId) { const f = document.getElementById(keepFocusId); if (f) f.focus({ preventScroll: true }); }
  } else if (mode === 'back' && scrollMem.has(location.hash)) {
    const sy = scrollMem.get(location.hash);
    requestAnimationFrame(() => window.scrollTo(0, sy));
  } else {
    window.scrollTo(0, 0);
    main.focus({ preventScroll: true });
  }
}

/* ---------------- global events ---------------- */
window.addEventListener('hashchange', () => {
  scrollMem.set(lastHash, window.scrollY);
  const keep = navIntent === 'keep';
  const mode = keep ? 'refresh' : navIntent ? 'nav' : 'back';
  navIntent = false; lastHash = location.hash;
  render(mode);
});
window.addEventListener('app:route', () => { lastHash = location.hash; render('refresh'); });
document.addEventListener('click', (e) => {
  const a = e.target.closest && e.target.closest('a[href^="#/"]');
  if (a) navIntent = a.dataset.keepScroll ? 'keep' : true;
}, true);

window.addEventListener('app:nav', () => { navIntent = true; });

on(document, 'click', '[data-save]', (e, btn) => {
  e.preventDefault();
  const nowOn = toggleSaved(btn.dataset.save, btn.dataset.color);
  document.querySelectorAll(`[data-save="${btn.dataset.save}"]`).forEach((b) => {
    b.classList.toggle('is-on', nowOn); b.setAttribute('aria-pressed', nowOn ? 'true' : 'false');
    if (b.dataset.name) b.setAttribute('aria-label', t(nowOn ? 'card.unsave' : 'card.save', { name: b.dataset.name }));
  });
  toast(t(nowOn ? 'card.savedToast' : 'card.unsavedToast')); announce(t(nowOn ? 'card.savedToast' : 'card.unsavedToast'));
  window.dispatchEvent(new CustomEvent('app:saved'));
});
on(document, 'click', '#banner-hide', () => { store.set('hideBanner', true); $('banner').innerHTML = ''; });
on(document, 'click', '#hdr-district', () => openDistrictDialog(() => render('refresh')));
on(document, 'submit', '#hdr-search', (e, form) => {
  e.preventDefault();
  const q = form.querySelector('input').value.trim();
  navIntent = true;
  go('search', { q });
});
let suggestMod = null;
on(document, 'focusin', '#hdr-q', async (e, input) => {
  if (!suggestMod) suggestMod = await import('./search.js');
  suggestMod.attachSuggest(input, document.getElementById('hdr-suggest'), () => { navIntent = true; });
});
store.on((k) => { if (k === 'bag') updateBagCount(); });
window.addEventListener('offline', () => { document.body.classList.add('is-offline'); toast(t('net.offline'), { timeout: 8000 }); announce(t('net.offline')); });
window.addEventListener('online', () => { document.body.classList.remove('is-offline'); toast(t('net.back')); });

/* ---------------- boot ---------------- */
document.body.insertAdjacentHTML('afterbegin', ART_DEFS);
if (!navigator.onLine) document.body.classList.add('is-offline');
fetch('assets/img/looks/manifest.json').then((r) => (r.ok ? r.json() : [])).then((list) => { list.forEach((s) => POSTERS.add(s)); if (list.length) render('refresh'); }).catch(() => {});
render('nav');

// The skip link must not change the hash (the hash is the route).
on(document, 'click', '[data-skip]', (e) => { e.preventDefault(); main.focus(); main.scrollIntoView(); });
