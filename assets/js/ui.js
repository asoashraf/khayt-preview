// ui.js : shared building blocks used by several screens.
import { html, raw, t, L, lang, href, egp, icon, store, toast, announce, openDialog, reducedMotion, nf, normDigits, addStrings } from './core.js';
import { COLORS, DISTRICTS, GOVS, getDistrict, ratingOf, curPrice, getProduct, CREATORS, sizeLabel } from './data.js';
import { available, productAvailable, isSaved, districtId } from './shop.js';
import { garmentSVG, lookArt } from './art.js';

addStrings({
  'm.chest': ['Chest, all the way around', 'محيط الصدر كامل'], 'm.chestFlat': ['Chest laid flat, pit to pit', 'عرض الصدر مفرود'],
  'm.length': ['Length, shoulder to hem', 'الطول من الكتف للذيل'], 'm.shoulder': ['Shoulder, seam to seam', 'عرض الكتف من الخياطة للخياطة'],
  'm.sleeve': ['Sleeve, from shoulder seam', 'طول الكم من خياطة الكتف'], 'm.sleeveOpen': ['Sleeve opening, around', 'محيط فتحة الكم'],
  'm.hem': ['Hem, around', 'محيط الذيل'], 'm.waist': ['Waist, around, not stretched', 'محيط الوسط من غير شد'], 'm.hip': ['Hip, around', 'محيط الأرداف'],
  'm.rise': ['Front rise', 'طول الحجر من قدام'], 'm.inseam': ['Inside leg', 'طول الرجل من جوه'], 'm.thigh': ['Thigh, around', 'محيط الفخذ'],
  'm.legOpen': ['Leg opening, around', 'محيط فتحة الرجل'], 'm.width': ['Width', 'العرض'], 'm.height': ['Height', 'الارتفاع'], 'm.depth': ['Depth', 'العمق'],
  'm.circumference': ['Inside band, around', 'المحيط من جوه'],
  'm.caption': ['Garment measurements in cm, taken on the garment itself, not the body. Allow about 1 cm either way.', 'قياسات القطعة نفسها بالسنتيمتر، مش قياسات الجسم. ممكن فرق حوالي 1 سم.'],
  'm.measure': ['Measurement', 'القياس'], 'm.none': ['This batch has not been measured yet, so we show no table and make no size suggestion.', 'الدفعة دي لسه ما اتقاستش، فمفيش جدول ولا ترشيح مقاس.'],
  'm.stretchW': ['Elastic waist: stretches about {n} cm more.', 'وسط بأستك: بيتمط حوالي {n} سم زيادة.'],
  'look.pieces': ['{n} pieces', '{n} قطع'], 'look.by': ['Styled by {name}', 'تنسيق {name}'], 'look.paid': ['Paid partnership', 'شراكة مدفوعة'],
});

/* ---------- prices and ratings ---------- */
export function priceLine(p) {
  if (!p.saleP) return html`<span class="price"><span class="price-now">${egp(p.priceP)}</span></span>`;
  const off = Math.round((1 - p.saleP / p.priceP) * 100);
  return html`<span class="price price-sale"><span class="price-now"><span class="sr-only">${t('c.now')} </span>${egp(p.saleP)}</span>
    <s class="price-was"><span class="sr-only">${t('c.was')} </span>${egp(p.priceP)}</s> <span class="price-off">${t('card.off', { n: off })}</span></span>`;
}
export function ratingLine(p, showEmpty = false) {
  const r = ratingOf(p);
  if (!r) return showEmpty ? html`<span class="rating rating-none">${t('card.notEnough')}</span>` : '';
  return html`<span class="rating" role="img" aria-label="${t('card.rating', { avg: nf(r.avg), n: r.n })}">${icon('star', 'ic-s')}<span aria-hidden="true">${nf(r.avg)} <span class="muted">(${r.n})</span></span></span>`;
}

/* ---------- product card ---------- */
export function pickColor(p, wanted) {
  if (wanted && p.colors.includes(wanted)) return wanted;
  return p.colors.find((c) => p.variants.some((v) => v.color === c && available(v.sku) > 0)) || p.colors[0];
}
export function productCard(p, opts = {}) {
  const color = pickColor(p, opts.color);
  const link = href('product/' + p.slug, { color: color !== p.colors[0] || opts.color ? color : null, size: opts.size || null });
  const total = productAvailable(p);
  const sizes = p.variants.filter((v) => v.color === color && available(v.sku) > 0).map((v) => sizeLabel(v.size, lang()));
  const savedNow = isSaved(p.slug);
  const name = L(p.name);
  return html`<article class="pcard${total ? '' : ' is-out'}">
    <a class="pcard-media" href="${link}" tabindex="-1" aria-hidden="true">${garmentSVG(p, color, 'front', { decorative: true })}</a>
    <div class="badges">
      ${total ? '' : html`<span class="badge badge-out">${t('badge.soldout')}</span>`}
      ${p.three ? html`<span class="badge badge-3d">${icon('cube', 'ic-xs')}${t('badge.3d')}</span>` : ''}
      ${p.isNew && total ? html`<span class="badge">${t('badge.new')}</span>` : ''}
      ${p.saleP && total ? html`<span class="badge badge-sale">${t('badge.sale')}</span>` : ''}
    </div>
    <button type="button" class="pcard-save${savedNow ? ' is-on' : ''}" data-save="${p.slug}" data-color="${color}" data-name="${name}" aria-pressed="${savedNow ? 'true' : 'false'}" aria-label="${t(savedNow ? 'card.unsave' : 'card.save', { name })}">${icon('heart')}</button>
    <div class="pcard-body">
      <a class="pcard-brand" href="${href('brands/' + p.brand)}">${L(p.brandObj.n)}</a>
      <h3 class="pcard-name"><a href="${link}">${name}</a></h3>
      <div class="pcard-price">${priceLine(p)}</div>
      <div class="pcard-meta">
        <span class="dots" aria-hidden="true">${p.colors.slice(0, 5).map((c) => raw(`<i style="background:${COLORS[c].hex}"></i>`))}</span>
        <span>${p.colors.length === 1 ? t('card.color1') : t('card.colors', { n: p.colors.length })}</span>
        ${ratingLine(p)}
      </div>
      ${total && p.sizes.length > 1 ? html`<div class="pcard-sizes">${t('card.sizes', { list: sizes.join(' · ') })}</div>` : ''}
    </div>
  </article>`;
}
export const productGrid = (list, opts = {}) => html`<div class="pgrid${opts.cls ? ' ' + opts.cls : ''}">${list.map((p) => productCard(p, opts.cardOpts ? opts.cardOpts(p) : {}))}</div>`;

/* ---------- looks ---------- */
export function lookTotal(look) { return look.pieces.reduce((s, pc) => s + curPrice(getProduct(pc.slug)), 0); }
export function lookCard(look, big = false) {
  const cr = CREATORS[look.creator];
  return html`<article class="lcard${big ? ' lcard-big' : ''}">
    <a class="lcard-media" href="${href('looks/' + look.slug)}" tabindex="-1" aria-hidden="true">${lookVisual(look)}</a>
    <div class="lcard-body">
      <h3 class="lcard-name"><a href="${href('looks/' + look.slug)}">${L(look.n)}</a></h3>
      <p class="lcard-meta">${t('look.by', { name: L(cr.n) })} · ${t('look.pieces', { n: look.pieces.length })} · ${egp(lookTotal(look))}</p>
    </div>
  </article>`;
}
// Posters rendered from the real 3D avatar are used when they exist; the flat lay is the fallback.
export const POSTERS = new Set();
export function lookVisual(look) {
  if (POSTERS.has(look.slug)) return html`<span class="look-poster" style="background:${look.tone}"><img src="assets/img/looks/${look.slug}.webp" alt="${L(look.n)}" loading="lazy" width="800" height="1000"></span>`;
  return lookArt(look, getProduct);
}

/* ---------- small pieces ---------- */
export function brandMark(b, cls = '') {
  const init = b.n.en.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase();
  return html`<span class="brandmark ${cls}" style="background:${b.tone}" aria-hidden="true">${init}</span>`;
}
export const sectionHead = (title, link, linkLabel, kicker) => html`<div class="sec-head">
  <div>${kicker ? html`<p class="kicker">${kicker}</p>` : ''}<h2 class="sec-title">${title}</h2></div>
  ${link ? html`<a class="link-more" href="${link}">${linkLabel || t('c.viewAll')}${icon('chevron', 'ic-s')}</a>` : ''}</div>`;
// top: true makes the title the page heading (pages that have no other h1).
export const emptyState = ({ ic = 'info', title, body, actions, top = false }) => html`<div class="empty">
  <span class="empty-ic">${icon(ic)}</span>${top ? html`<h1 class="empty-title">${title}</h1>` : html`<h2 class="empty-title">${title}</h2>`}${body ? html`<p class="empty-body">${body}</p>` : ''}
  ${actions ? html`<div class="empty-actions">${actions}</div>` : ''}</div>`;
export const crumbs = (list) => html`<nav class="crumbs" aria-label="Breadcrumb"><ol>${list.map((c, i) => html`<li>${c.href && i < list.length - 1 ? html`<a href="${c.href}">${c.label}</a>` : html`<span aria-current="page">${c.label}</span>`}</li>`)}</ol></nav>`;
export const note = (text, kind = 'info') => html`<p class="note note-${kind}">${icon(kind === 'warn' ? 'alert' : kind === 'ok' ? 'check' : 'info', 'ic-s')}<span>${text}</span></p>`;
export const exampleTag = () => html`<span class="tag-example">${t('c.example')}</span>`;

/* ---------- form field ---------- */
export function field({ id, label, value = '', type = 'text', inputmode, autocomplete, error, hint, optional, ltr, attrs = '', textarea }) {
  const desc = [hint ? id + '-hint' : '', error ? id + '-err' : ''].filter(Boolean).join(' ');
  const common = raw(`id="${id}" name="${id}" ${desc ? `aria-describedby="${desc}"` : ''} ${error ? 'aria-invalid="true"' : ''} ${ltr ? 'dir="ltr"' : ''} ${autocomplete ? `autocomplete="${autocomplete}"` : ''} ${inputmode ? `inputmode="${inputmode}"` : ''} ${attrs}`);
  return html`<div class="field${error ? ' has-error' : ''}">
    <label for="${id}">${label}${optional ? html` <span class="muted">(${t('c.optional')})</span>` : ''}</label>
    ${textarea ? html`<textarea ${common} rows="3">${value}</textarea>` : html`<input type="${type}" value="${value}" ${common}>`}
    ${hint ? html`<p class="hint" id="${id}-hint">${hint}</p>` : ''}
    ${error ? html`<p class="error" id="${id}-err">${icon('alert', 'ic-xs')}<span>${error}</span></p>` : ''}
  </div>`;
}
// Egyptian mobile: accepts 010/011/012/015 with or without +20, in Arabic or Western digits.
export function normPhone(s) {
  let d = normDigits(s).replace(/[^\d+]/g, '');
  if (d.startsWith('+20')) d = '0' + d.slice(3); else if (d.startsWith('0020')) d = '0' + d.slice(4); else if (d.startsWith('20') && d.length === 12) d = '0' + d.slice(2);
  return /^01[0125]\d{8}$/.test(d) ? d : null;
}
export const maskPhone = (p) => (p ? p.slice(0, 3) + ' •••• ' + p.slice(-3) : '');

/* ---------- measurement table ---------- */
const ORDER = ['chest', 'waist', 'hip', 'length', 'shoulder', 'sleeve', 'sleeveOpen', 'hem', 'rise', 'inseam', 'thigh', 'legOpen', 'width', 'height', 'depth', 'circumference'];
export function measureTable(p, hiSize) {
  if (!p.measured) return note(t('m.none'), 'warn');
  const sizes = [...new Map(p.variants.map((v) => [v.size, v])).values()];
  const keys = ORDER.filter((k) => p.base[k] != null && p.base[k] !== 0);
  const rows = [];
  for (const k of keys) {
    rows.push({ k, label: t('m.' + k), val: (v) => v.meas[k] });
    if (k === 'chest') rows.push({ k: 'chestFlat', label: t('m.chestFlat'), val: (v) => v.meas.chest / 2, sub: true });
  }
  return html`<div class="table-wrap" tabindex="0" role="region" aria-label="${t('m.caption')}">
    <table class="mtable"><caption>${t('m.caption')}</caption>
      <thead><tr><th scope="col">${t('m.measure')}</th>${sizes.map((v) => html`<th scope="col" class="${v.size === hiSize ? 'is-hi' : ''}">${sizeLabel(v.size, lang())}</th>`)}</tr></thead>
      <tbody>${rows.map((r) => html`<tr class="${r.sub ? 'is-sub' : ''}"><th scope="row">${r.label}</th>${sizes.map((v) => html`<td class="${v.size === hiSize ? 'is-hi' : ''}">${nf(r.val(v))}</td>`)}</tr>`)}</tbody>
    </table></div>
    ${p.wStretch ? html`<p class="hint">${t('m.stretchW', { n: p.wStretch })}</p>` : ''}`;
}

/* ---------- district picker ---------- */
export function districtLabel() { const d = getDistrict(districtId()); return d ? L(d.n) : null; }
export function openDistrictDialog(after) {
  const cur = districtId();
  const body = html`<p class="muted">${t('dist.note')}</p>
    <form id="dist-form">${GOVS.map((g) => html`<fieldset class="dist-group"><legend>${L(g.n)}</legend>
      ${DISTRICTS.filter((d) => d.gov === g.id).map((d) => html`<label class="radio-row"><input type="radio" name="district" value="${d.id}" ${d.id === cur ? 'checked data-autofocus' : ''}>
        <span class="radio-main">${L(d.n)}</span><span class="radio-side ${d.zone ? 'ok' : 'muted'}">${d.zone ? t('dist.covered') : t('dist.notCovered')}</span></label>`)}
    </fieldset>`)}</form>
    <p class="hint">${exampleTag()} ${t('dist.exampleNote')}</p>`;
  openDialog({
    title: t('dist.title'), body, id: 'dist-dialog',
    onMount(el, close) {
      el.querySelector('#dist-form').addEventListener('change', (e) => {
        const id = e.target.value;
        store.set('district', id);
        const d = getDistrict(id);
        close();
        toast(t('dist.set', { name: L(d.n) }));
        if (after) after(id);
      });
    },
  });
}

/* ---------- add-to-bag motion: a short flight to the bag icon, skipped when motion is reduced ---------- */
export function flyToBag(fromEl) {
  const bag = [...document.querySelectorAll('.hdr-bag')].find((b) => b.offsetParent !== null);
  if (!bag) return;
  const bump = () => { bag.classList.remove('bump'); void bag.offsetWidth; bag.classList.add('bump'); };
  if (reducedMotion() || !fromEl || !fromEl.animate) { bump(); return; }
  const a = fromEl.getBoundingClientRect(), b = bag.getBoundingClientRect();
  const dot = document.createElement('div');
  dot.className = 'fly-dot';
  dot.style.left = a.left + a.width / 2 - 9 + 'px';
  dot.style.top = a.top + a.height / 2 - 9 + 'px';
  document.body.appendChild(dot);
  const dx = b.left + b.width / 2 - (a.left + a.width / 2), dy = b.top + b.height / 2 - (a.top + a.height / 2);
  dot.animate([{ transform: 'translate(0,0) scale(1)', opacity: 1 }, { transform: `translate(${dx}px,${dy}px) scale(.35)`, opacity: 0.85 }], { duration: 200, easing: 'cubic-bezier(.2,.7,.2,1)' })
    .onfinish = () => { dot.remove(); bump(); };
}
export async function copyText(text) {
  try { await navigator.clipboard.writeText(text); toast(t('c.linkCopied')); announce(t('c.linkCopied')); return true; }
  catch { window.prompt(t('c.copyLink'), text); return false; }
}
export const promiseStrip = () => html`<section class="promise" aria-labelledby="promise-h">
  <h2 id="promise-h" class="sr-only">${t('promise.title')}</h2>
  <ol class="promise-list">
    ${[['cube', 1], ['box', 2], ['swap', 3]].map(([ic, n]) => html`<li><span class="promise-n" aria-hidden="true">0${n}</span>${icon(ic)}<h3>${t(`promise.${n}.t`)}</h3><p>${t(`promise.${n}.b`)}</p></li>`)}
  </ol>
  <a class="link-more" href="${href('help/delivery')}">${t('promise.how')}${icon('chevron', 'ic-s')}</a>
</section>`;
