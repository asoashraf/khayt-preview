// pages/shop.js : product lists for Shop, a category, New In and search results.
// Filters live in the URL so a list can be shared and the back button returns to the same view.
import { html, t, L, lang, addStrings, href, go, on, icon, hash, parseNum, nf, openDialog, announce, egpText } from '../core.js';
import { liveProducts, CATEGORIES, DEPTS, FITS, BRANDS, COLOR_FAMILIES, COLORS, getCategory, getBrand, brandRating, ratingOf, curPrice, sizeLabel } from '../data.js';
import { available, productAvailable } from '../shop.js';
import { productCard, emptyState, crumbs } from '../ui.js';
import { searchProducts, relatedTerms, suggest, attachSuggest } from '../search.js';

addStrings({
  'pl.all': ['Shop all', 'كل المنتجات'], 'pl.new': ['New in', 'وصل جديد'], 'pl.results': ['Results for “{q}”', 'نتايج «{q}»'], 'pl.search': ['Search', 'بحث'],
  'pl.count': ['{n} styles', '{n} موديل'], 'pl.count1': ['1 style', 'موديل واحد'], 'pl.showing': ['Showing {a} of {b}', 'معروض {a} من {b}'],
  'pl.filter': ['Filter', 'فلتر'], 'pl.filters': ['Filters', 'الفلاتر'], 'pl.filterN': ['Filter ({n})', 'فلتر ({n})'], 'pl.sort': ['Sort by', 'الترتيب'],
  'pl.s.relevance': ['Relevance', 'الأقرب للبحث'], 'pl.s.featured': ['Featured', 'مختارات'], 'pl.s.newest': ['Newest', 'الأحدث'], 'pl.s.priceasc': ['Price, low to high', 'السعر من الأقل'],
  'pl.s.pricedesc': ['Price, high to low', 'السعر من الأعلى'], 'pl.s.best': ['Best selling', 'الأكتر مبيعاً'], 'pl.s.rating': ['Verified rating', 'التقييم الموثّق'],
  'pl.f.dept': ['Department', 'القسم'], 'pl.f.cat': ['Category', 'النوع'], 'pl.f.brand': ['Brand', 'البراند'], 'pl.f.price': ['Price in EGP', 'السعر بالجنيه'],
  'pl.f.min': ['From', 'من'], 'pl.f.max': ['To', 'لحد'], 'pl.f.sale': ['On sale', 'عليه تخفيض'], 'pl.f.color': ['Color', 'اللون'], 'pl.f.size': ['Size in stock', 'مقاس متوفر'],
  'pl.f.fit': ['Fit', 'القصّة'], 'pl.f.three': ['3D-ready', 'جاهز 3D'], 'pl.f.more': ['More', 'تاني'], 'pl.f.rating': ['Brand rated 4.0 and up', 'براند تقييمه 4.0 أو أعلى'],
  'pl.f.ratingNote': ['From verified reviews, shown once a brand has at least {n}.', 'من تقييمات موثّقة، وبتظهر لما البراند يبقى عنده {n} على الأقل.'],
  'pl.f.sizeNote': ['Color and size are matched on the same item: black + M only shows styles with a black M in stock.', 'اللون والمقاس بيتطابقوا على نفس القطعة: أسود + M بيظهر بس الموديلات اللي فيها أسود M متوفر.'],
  'pl.apply': ['Show {n} styles', 'اعرض {n} موديل'], 'pl.apply0': ['No styles match', 'مفيش موديلات مطابقة'],
  'pl.chip.rm': ['Remove filter: {name}', 'شيل الفلتر: {name}'], 'pl.chip.sale': ['On sale', 'تخفيض'], 'pl.chip.three': ['3D-ready', 'جاهز 3D'], 'pl.chip.rating': ['Brand 4.0+', 'براند 4.0+'],
  'pl.chip.min': ['From {v}', 'من {v}'], 'pl.chip.max': ['Up to {v}', 'لحد {v}'], 'pl.chips': ['Active filters', 'الفلاتر المفعّلة'],
  'pl.none.t': ['No styles match', 'مفيش موديلات مطابقة'], 'pl.none.q': ['Nothing found for “{q}”', 'مفيش نتايج لـ«{q}»'],
  'pl.none.b': ['Remove a filter above, or clear them all.', 'شيل فلتر من فوق أو امسحهم كلهم.'], 'pl.none.qb': ['Check the spelling, try a shorter word, or browse a category.', 'راجع الكتابة أو جرّب كلمة أقصر أو اتفرج على قسم.'],
  'pl.none.try': ['Try instead', 'جرّب كمان'], 'pl.none.human': ['Ask our team', 'اسأل الفريق'], 'pl.none.qkeep': ['Your search “{q}” is kept. Without these filters it has {n} results.', 'بحثك «{q}» زي ما هو. من غير الفلاتر دي فيه {n} نتيجة.'],
  'pl.search.t': ['Search the shop', 'دوّر في المتجر'], 'pl.search.b': ['Products, brands and looks, in Arabic or English.', 'منتجات وبراندات ولوكات، بالعربي أو الإنجليزي.'], 'pl.search.pop': ['Popular searches', 'الأكتر بحثاً'],
  'pl.also.brands': ['Brands', 'براندات'], 'pl.also.looks': ['Looks', 'لوكات'], 'pl.loaded': ['{n} more styles loaded', 'اتحمّل {n} موديل كمان'],
  'pl.sizes.alpha': ['Tops and dresses', 'علوي وفساتين'], 'pl.sizes.waist': ['Waist sizes and one size', 'مقاسات الوسط والمقاس الواحد'],
});

const PAGE = 12;
const SIZE_ALPHA = ['XS', 'S', 'M', 'L', 'XL', 'XXL'], SIZE_WAIST = ['30', '32', '34', '36'];
const POPULAR = [['hoodie', 'هودي'], ['oversized', 'أوفرسايز'], ['linen', 'كتان'], ['abaya', 'عباية'], ['cargo', 'كارجو']];

function readState(ctx) {
  const q = ctx.query;
  const list = (k) => (q.get(k) || '').split(',').filter(Boolean);
  return {
    key: ctx.key, cat: ctx.key === 'shop' ? (ctx.parts[1] || '') : (q.get('cat') || ''), q: (q.get('q') || '').trim(),
    dept: list('dept'), brand: list('brand'), color: list('color'), size: list('size'), fit: list('fit'),
    sale: q.get('sale') === '1', three: q.get('three') === '1', rating: q.get('rating') === '1',
    min: parseNum(q.get('min')), max: parseNum(q.get('max')), sort: q.get('sort') || '', n: Math.max(1, parseInt(q.get('n') || '1', 10) || 1),
  };
}
function toRoute(st) {
  const path = st.key === 'shop' ? 'shop' + (st.cat ? '/' + st.cat : '') : st.key;
  return [path, {
    q: st.key === 'search' ? st.q : null, cat: st.key !== 'shop' ? st.cat : null, dept: st.dept, brand: st.brand, color: st.color, size: st.size, fit: st.fit,
    sale: st.sale ? 1 : null, three: st.three ? 1 : null, rating: st.rating ? 1 : null, min: st.min, max: st.max, sort: st.sort || null, n: st.n > 1 ? st.n : null,
  }];
}
const activeCount = (st) => st.dept.length + st.brand.length + st.color.length + st.size.length + st.fit.length + (st.sale ? 1 : 0) + (st.three ? 1 : 0) + (st.rating ? 1 : 0) + (st.min != null ? 1 : 0) + (st.max != null ? 1 : 0) + (st.cat && st.key !== 'shop' ? 1 : 0);

// A style matches colour and size filters only when ONE purchasable variant satisfies both.
function matchVariants(p, st) {
  return p.variants.filter((v) => (!st.color.length || st.color.includes(COLORS[v.color].f)) && (!st.size.length || (st.size.includes(v.size) && available(v.sku) > 0)));
}
function baseList(st) {
  if (st.key === 'search') return st.q ? searchProducts(st.q) : [];
  const all = liveProducts();
  return st.key === 'new' ? all.filter((p) => p.isNew) : all;
}
function applyFilters(list, st) {
  return list.filter((p) => {
    if (st.cat && p.cat !== st.cat) return false;
    if (st.dept.length && !st.dept.includes(p.dept) && !(p.dept === 'unisex' && (st.dept.includes('men') || st.dept.includes('women')))) return false;
    if (st.brand.length && !st.brand.includes(p.brand)) return false;
    if (st.fit.length && !st.fit.includes(p.fit)) return false;
    if (st.sale && !p.saleP) return false;
    if (st.three && !p.three) return false;
    if (st.rating) { const r = brandRating(p.brand); if (!r || r.avg < 4) return false; }
    const price = curPrice(p) / 100;
    if (st.min != null && price < st.min) return false;
    if (st.max != null && price > st.max) return false;
    if ((st.color.length || st.size.length) && !matchVariants(p, st).length) return false;
    return true;
  });
}
const ratingCoverage = () => { const all = liveProducts(); return all.filter((p) => ratingOf(p)).length / all.length; };
function sortList(list, st) {
  const sort = st.sort || (st.key === 'search' ? 'relevance' : st.key === 'new' ? 'newest' : 'featured');
  const inStock = (p) => (productAvailable(p) > 0 ? 1 : 0);
  const feat = (p) => (p.three ? 40 : 0) + (p.isNew ? 30 : 0) + (hash(p.slug) % 25);
  const out = [...list];
  if (sort === 'featured') out.sort((a, b) => inStock(b) - inStock(a) || feat(b) - feat(a));
  else if (sort === 'newest') out.sort((a, b) => b.day - a.day);
  else if (sort === 'priceasc') out.sort((a, b) => curPrice(a) - curPrice(b));
  else if (sort === 'pricedesc') out.sort((a, b) => curPrice(b) - curPrice(a));
  else if (sort === 'best') out.sort((a, b) => b.sold - a.sold);
  else if (sort === 'rating') out.sort((a, b) => ((ratingOf(b) || { avg: 0 }).avg - (ratingOf(a) || { avg: 0 }).avg) || b.rev - a.rev);
  return { list: out, sort };
}

function filterForm(st, pre) {
  const cb = (name, value, label, checked, extra) => html`<label class="fopt"><input type="checkbox" id="${pre}${name}-${value}" name="${name}" value="${value}" ${checked ? 'checked' : ''}><span>${label}</span>${extra || ''}</label>`;
  const sizeCb = (s) => html`<label class="size-opt"><input type="checkbox" id="${pre}size-${s}" name="size" value="${s}" ${st.size.includes(s) ? 'checked' : ''}><span>${sizeLabel(s, lang())}</span></label>`;
  return html`<form class="filters" id="${pre}form" novalidate>
    <fieldset class="fgroup"><legend>${t('pl.f.dept')}</legend>${DEPTS.map((d) => cb('dept', d.id, L(d.n), st.dept.includes(d.id)))}</fieldset>
    <div class="fgroup"><label for="${pre}cat">${t('pl.f.cat')}</label>
      <select id="${pre}cat" name="cat"><option value="">${t('c.all')}</option>${CATEGORIES.map((c) => html`<option value="${c.id}" ${st.cat === c.id ? 'selected' : ''}>${L(c.n)}</option>`)}</select></div>
    <fieldset class="fgroup"><legend>${t('pl.f.size')}</legend>
      <p class="fgroup-sub">${t('pl.sizes.alpha')}</p><div class="size-row size-row-s">${SIZE_ALPHA.map(sizeCb)}</div>
      <p class="fgroup-sub">${t('pl.sizes.waist')}</p><div class="size-row size-row-s">${SIZE_WAIST.map(sizeCb)}${sizeCb('OS')}</div>
    </fieldset>
    <fieldset class="fgroup"><legend>${t('pl.f.color')}</legend><div class="fcolors">${COLOR_FAMILIES.map((c) => html`<label class="fcolor"><input type="checkbox" id="${pre}color-${c.id}" name="color" value="${c.id}" ${st.color.includes(c.id) ? 'checked' : ''}><i style="background:${c.hex}" aria-hidden="true"></i><span>${L(c.n)}</span></label>`)}</div>
      <p class="hint">${t('pl.f.sizeNote')}</p></fieldset>
    <fieldset class="fgroup"><legend>${t('pl.f.brand')}</legend>${BRANDS.map((b) => { const r = brandRating(b.id); return cb('brand', b.id, L(b.n), st.brand.includes(b.id), r ? html`<span class="fopt-side">${icon('star', 'ic-xs')}${nf(r.avg)}</span>` : ''); })}
      ${cb('rating', '1', t('pl.f.rating'), st.rating)}<p class="hint">${t('pl.f.ratingNote', { n: 5 })}</p></fieldset>
    <fieldset class="fgroup"><legend>${t('pl.f.price')}</legend>
      <div class="fprice"><div><label for="${pre}min">${t('pl.f.min')}</label><input id="${pre}min" name="min" type="text" inputmode="numeric" dir="ltr" value="${st.min ?? ''}"></div>
        <div><label for="${pre}max">${t('pl.f.max')}</label><input id="${pre}max" name="max" type="text" inputmode="numeric" dir="ltr" value="${st.max ?? ''}"></div></div>
      ${cb('sale', '1', t('pl.f.sale'), st.sale)}</fieldset>
    <fieldset class="fgroup"><legend>${t('pl.f.fit')}</legend>${FITS.map((f) => cb('fit', f.id, L(f.n), st.fit.includes(f.id)))}</fieldset>
    <fieldset class="fgroup"><legend>${t('pl.f.more')}</legend>${cb('three', '1', html`${t('pl.f.three')} ${icon('cube', 'ic-xs')}`, st.three)}</fieldset>
  </form>`;
}
function readForm(form, st) {
  const fd = new FormData(form);
  return { ...st, cat: fd.get('cat') || '', dept: fd.getAll('dept'), brand: fd.getAll('brand'), color: fd.getAll('color'), size: fd.getAll('size'), fit: fd.getAll('fit'),
    sale: fd.get('sale') === '1', three: fd.get('three') === '1', rating: fd.get('rating') === '1', min: parseNum(fd.get('min')), max: parseNum(fd.get('max')), n: 1 };
}
function chipList(st) {
  const out = [];
  const add = (key, value, label) => out.push({ key, value, label });
  if (st.cat && st.key !== 'shop') add('cat', st.cat, L(getCategory(st.cat)?.n) || st.cat);
  st.dept.forEach((d) => add('dept', d, L(DEPTS.find((x) => x.id === d)?.n) || d));
  st.size.forEach((s) => add('size', s, `${t('c.size')} ${sizeLabel(s, lang())}`));
  st.color.forEach((c) => add('color', c, L(COLOR_FAMILIES.find((x) => x.id === c)?.n) || c));
  st.brand.forEach((b) => add('brand', b, L(getBrand(b)?.n) || b));
  st.fit.forEach((f) => add('fit', f, L(FITS.find((x) => x.id === f)?.n) || f));
  if (st.sale) add('sale', '1', t('pl.chip.sale'));
  if (st.three) add('three', '1', t('pl.chip.three'));
  if (st.rating) add('rating', '1', t('pl.chip.rating'));
  if (st.min != null) add('min', '1', t('pl.chip.min', { v: egpText(st.min * 100) }));
  if (st.max != null) add('max', '1', t('pl.chip.max', { v: egpText(st.max * 100) }));
  return out;
}
function without(st, key, value) {
  const s = { ...st, n: 1 };
  if (Array.isArray(s[key])) s[key] = s[key].filter((x) => x !== value);
  else if (key === 'min' || key === 'max') s[key] = null;
  else if (key === 'cat') s.cat = '';
  else s[key] = false;
  return s;
}
const cleared = (st) => ({ ...st, cat: st.key === 'shop' ? st.cat : '', dept: [], brand: [], color: [], size: [], fit: [], sale: false, three: false, rating: false, min: null, max: null, n: 1 });

export default function (ctx) {
  const st = readState(ctx);
  if (st.cat && !getCategory(st.cat)) return null;
  const cat = st.cat ? getCategory(st.cat) : null;
  const base = baseList(st);
  const filtered = applyFilters(base, st);
  const { list, sort } = sortList(filtered, st);
  const shown = list.slice(0, st.n * PAGE);
  const chips = chipList(st);
  const nActive = activeCount(st);
  const title = st.key === 'search' ? (st.q ? t('pl.results', { q: st.q }) : t('pl.search.t')) : st.key === 'new' ? t('pl.new') : cat ? L(cat.n) : t('pl.all');
  const sorts = [st.key === 'search' ? 'relevance' : 'featured', 'newest', 'priceasc', 'pricedesc', 'best'].concat(ratingCoverage() >= 0.5 ? ['rating'] : []);
  const cardOpts = (p) => {
    if (!st.color.length && !st.size.length) return {};
    const mv = matchVariants(p, st);
    const v = mv.find((x) => available(x.sku) > 0) || mv[0];
    return { color: v ? v.color : undefined, size: st.size.length === 1 ? st.size[0] : null };
  };
  const also = st.key === 'search' && st.q ? suggest(st.q) : null;
  const searchBox = st.key === 'search' ? html`<form class="home-search list-search" role="search" id="list-search" autocomplete="off">
      <label class="sr-only" for="list-q">${t('nav.search')}</label>${icon('search', 'ic-s')}
      <input id="list-q" name="q" type="search" value="${st.q}" placeholder="${t('nav.searchPh')}" enterkeyhint="search"><button type="submit" class="btn-text">${t('pl.search')}</button>
      <div class="suggest" id="list-suggest" hidden></div></form>` : '';
  const catChips = html`<div class="chips">${CATEGORIES.map((c) => html`<a class="chip" href="${href('shop/' + c.id)}">${L(c.n)}</a>`)}</div>`;

  let body;
  if (st.key === 'search' && !st.q) {
    body = html`<div class="search-start"><p class="muted">${t('pl.search.b')}</p>
      <h2 class="h-small">${t('pl.search.pop')}</h2><div class="chips">${POPULAR.map(([en, ar]) => html`<a class="chip" href="${href('search', { q: lang() === 'ar' ? ar : en })}">${lang() === 'ar' ? ar : en}</a>`)}</div>
      <h2 class="h-small">${t('pl.f.cat')}</h2>${catChips}</div>`;
  } else if (!list.length) {
    const related = st.q ? relatedTerms(st.q) : [];
    const unfiltered = st.q && nActive ? base.length : 0;
    body = html`<div class="list-none">${emptyState({
      ic: 'search', title: st.q && !base.length ? t('pl.none.q', { q: st.q }) : t('pl.none.t'),
      body: st.q && !base.length ? t('pl.none.qb') : (unfiltered ? t('pl.none.qkeep', { q: st.q, n: unfiltered }) : t('pl.none.b')),
      actions: html`${nActive ? html`<button type="button" class="btn btn-primary" data-clear="1">${t('c.clearAll')}</button>` : ''}<a class="btn" href="${href('shop')}">${t('pl.all')}</a><a class="btn-text" href="${href('help/contact')}">${t('pl.none.human')}</a>`,
    })}
      ${related.length ? html`<div class="list-related"><h2 class="h-small">${t('pl.none.try')}</h2><div class="chips">${related.map((w) => html`<a class="chip" href="${href('search', { q: w })}">${w}</a>`)}</div></div>` : ''}
      <div class="list-related"><h2 class="h-small">${t('pl.f.cat')}</h2>${catChips}</div></div>`;
  } else {
    body = html`<div class="pgrid pgrid-3" id="list-grid">${shown.map((p) => productCard(p, cardOpts(p)))}</div>
      <div class="list-more"><p class="muted small" id="list-progress">${t('pl.showing', { a: shown.length, b: list.length })}</p>
        ${shown.length < list.length ? html`<button type="button" class="btn" id="list-more">${t('c.loadMore')}</button>` : ''}</div>`;
  }
  const showTools = !(st.key === 'search' && !st.q);

  return {
    title, cls: 'page-list',
    html: html`<div class="container">
      ${crumbs([{ label: t('c.home'), href: href('') }, ...(cat && st.key === 'shop' ? [{ label: t('nav.shop'), href: href('shop') }, { label: L(cat.n) }] : [{ label: st.key === 'new' ? t('pl.new') : st.key === 'search' ? t('pl.search') : t('nav.shop') }])])}
      <header class="list-head"><h1 class="page-title">${title}</h1>
        ${showTools ? html`<p class="list-count" id="list-count">${list.length === 1 ? t('pl.count1') : t('pl.count', { n: list.length })}</p>` : ''}</header>
      ${searchBox}
      ${also && (also.brands.length || also.looks.length) ? html`<div class="list-also">
        ${also.brands.length ? html`<span class="muted small">${t('pl.also.brands')}</span>${also.brands.map((b) => html`<a class="chip" href="${href('brands/' + b.id)}">${L(b.n)}</a>`)}` : ''}
        ${also.looks.length ? html`<span class="muted small">${t('pl.also.looks')}</span>${also.looks.map((l) => html`<a class="chip" href="${href('looks/' + l.slug)}">${L(l.n)}</a>`)}` : ''}</div>` : ''}
      ${st.key === 'shop' && !st.cat ? html`<nav class="cat-tabs" aria-label="${t('pl.f.cat')}">${catChips}</nav>` : ''}
      ${showTools ? html`<div class="list-layout">
        <aside class="list-side" aria-label="${t('pl.filters')}"><h2 class="list-side-title">${t('pl.filters')}</h2>${filterForm(st, 'f-')}</aside>
        <div class="list-main">
          <div class="list-tools">
            <button type="button" class="btn btn-s list-filter-btn" id="list-filter-btn">${icon('filter', 'ic-s')}${nActive ? t('pl.filterN', { n: nActive }) : t('pl.filter')}</button>
            <div class="list-sort"><label for="list-sort">${t('pl.sort')}</label>
              <select id="list-sort">${sorts.map((s) => html`<option value="${s}" ${s === sort ? 'selected' : ''}>${t('pl.s.' + s)}</option>`)}</select></div>
          </div>
          ${chips.length ? html`<div class="list-chips" role="group" aria-label="${t('pl.chips')}">
            ${chips.map((c) => html`<button type="button" class="chip is-on" data-rm="${c.key}:${c.value}" aria-label="${t('pl.chip.rm', { name: c.label })}">${c.label}${icon('x', 'ic-xs')}</button>`)}
            ${chips.length > 1 ? html`<button type="button" class="btn-text" data-clear="1">${t('c.clearAll')}</button>` : ''}</div>` : ''}
          ${body}
        </div></div>` : body}
    </div>`,
    mount(el) {
      const nav = (next) => { const [p, q] = toRoute(next); go(p, q, { replace: true }); };
      on(el, 'change', '#f-form', (e, form) => nav(readForm(form, st)));
      on(el, 'submit', '#f-form', (e) => e.preventDefault());
      on(el, 'change', '#list-sort', (e, sel) => nav({ ...st, sort: sel.value, n: 1 }));
      on(el, 'click', '[data-rm]', (e, b) => { const [k, v] = b.dataset.rm.split(':'); nav(without(st, k, v)); });
      on(el, 'click', '[data-clear]', () => nav(cleared(st)));
      on(el, 'click', '#list-more', () => { nav({ ...st, n: st.n + 1 }); announce(t('pl.loaded', { n: Math.min(PAGE, list.length - shown.length) })); });
      on(el, 'submit', '#list-search', (e, form) => { e.preventDefault(); go('search', { q: form.querySelector('input').value.trim() }); });
      const sq = el.querySelector('#list-q');
      if (sq) { attachSuggest(sq, el.querySelector('#list-suggest'), () => window.dispatchEvent(new Event('app:nav'))); if (!st.q) sq.focus({ preventScroll: true }); }
      on(el, 'click', '#list-filter-btn', () => {
        let draft = st;
        const count = (s) => applyFilters(baseList(s), s).length;
        const label = (n) => (n ? t('pl.apply', { n }) : t('pl.apply0'));
        openDialog({
          title: t('pl.filters'), kind: 'drawer', id: 'filter-drawer', body: filterForm(st, 'd-'),
          footer: html`<button type="button" class="btn" id="d-clear">${t('c.clearAll')}</button><button type="button" class="btn btn-primary" id="d-apply">${label(list.length)}</button>`,
          onMount(panel, close) {
            const form = panel.querySelector('#d-form');
            const apply = panel.querySelector('#d-apply');
            const update = () => { draft = readForm(form, st); apply.textContent = label(count(draft)); };
            form.addEventListener('change', update);
            form.addEventListener('input', (e) => { if (e.target.name === 'min' || e.target.name === 'max') update(); });
            form.addEventListener('submit', (e) => e.preventDefault());
            panel.querySelector('#d-clear').addEventListener('click', () => {
              form.querySelectorAll('input[type=checkbox]').forEach((i) => { i.checked = false; });
              form.querySelectorAll('input[type=text]').forEach((i) => { i.value = ''; });
              if (st.key !== 'shop') form.querySelector('select').value = '';
              update();
            });
            apply.addEventListener('click', () => { close(); nav(draft); });
          },
        });
      });
    },
  };
}
