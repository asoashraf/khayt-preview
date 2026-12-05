// pages/bag.js : the bag. Items are not held here; stock, price and delivery are rechecked when the order is placed.
import { html, raw, t, L, lang, addStrings, href, go, on, icon, store, toast, announce, openDialog, egp } from '../core.js';
import { COLORS, sizeLabel, CONFIG, curPrice } from '../data.js';
import { bagLines, setQty, removeLine, restoreLine, swapLine, quote, checkPromo, available, findVariant, MAX_QTY, district, isSaved, toggleSaved, deliveryQuote } from '../shop.js';
import { emptyState, note, exampleTag, openDistrictDialog } from '../ui.js';
import { garmentSVG } from '../art.js';
import { windowLabel } from '../orderui.js';

addStrings({
  'bg.title': ['Your bag', 'شنطتك'], 'bg.count': ['{n} items', '{n} قطع'], 'bg.count1': ['1 item', 'قطعة واحدة'],
  'bg.empty.t': ['Your bag is empty', 'شنطتك فاضية'], 'bg.empty.b': ['Pieces you add stay here on this device until you order or remove them.', 'القطع اللي بتضيفها بتفضل هنا على الجهاز ده لحد ما تطلب أو تشيلها.'],
  'bg.empty.shop': ['Go to the shop', 'روح للمحل'], 'bg.empty.looks': ['Shop a look', 'اتسوّق لوك'],
  'bg.nohold': ['Items in the bag are not reserved. We check stock again when you place the order.', 'القطع اللي في الشنطة مش محجوزة. بنراجع المخزون تاني لما تأكّد الطلب.'],
  'bg.line.each': ['{price} each', '{price} للقطعة'], 'bg.line.edit': ['Change color or size', 'غيّر اللون أو المقاس'], 'bg.line.editN': ['Change color or size of {name}', 'غيّر لون أو مقاس {name}'],
  'bg.line.remove': ['Remove {name} from the bag', 'شيل {name} من الشنطة'], 'bg.line.save': ['Save for later', 'احفظه لبعدين'], 'bg.line.saveN': ['Save {name} for later and remove it from the bag', 'احفظ {name} لبعدين وشيله من الشنطة'],
  'bg.line.removed': ['Removed: {name}', 'اتشال: {name}'], 'bg.line.moved': ['Moved to saved: {name}', 'اتنقل للمحفوظات: {name}'],
  'bg.qty.less': ['One less of {name}', 'نقّص واحدة من {name}'], 'bg.qty.more': ['One more of {name}', 'زوّد واحدة من {name}'], 'bg.qty.now': ['{name}: quantity {n}', '{name}: الكمية {n}'],
  'bg.qty.max': ['{n} is the most we can sell of this item right now.', '{n} هو أقصى عدد نقدر نبيعه من القطعة دي دلوقتي.'],
  'bg.stock.ok': ['In stock', 'متوفر'], 'bg.stock.low': ['Only {n} left', 'باقي {n} بس'],
  'bg.stock.out': ['Sold out in this color and size. Change it or remove it to check out.', 'خلص في اللون والمقاس ده. غيّره أو شيله عشان تكمّل.'],
  'bg.stock.short': ['Only {n} left, and you have {q} in the bag.', 'باقي {n} بس، وإنت حاطط {q} في الشنطة.'], 'bg.stock.fix': ['Set quantity to {n}', 'خلّي الكمية {n}'],
  'bg.price.changed': ['Price changed since you added it. Was {was}, now {now}.', 'السعر اتغيّر من ساعة ما ضفته. كان {was} ودلوقتي {now}.'],
  'bg.policy.exchange': ['Example rule: exchange only unless faulty.', 'قاعدة كمثال: تبديل بس إلا لو فيه عيب.'], 'bg.policy.swap': ['Size swap in one visit where a replacement and a window are available.', 'تبديل المقاس في زيارة واحدة لو البديل والمعاد متاحين.'],
  'bg.sum.title': ['Order summary', 'ملخص الطلب'], 'bg.sum.est': ['Estimated total', 'الإجمالي التقريبي'], 'bg.sum.items': ['Items ({n})', 'القطع ({n})'],
  'bg.sum.del.est': ['Delivery to {name}, estimate', 'التوصيل لـ{name}، تقريبي'], 'bg.sum.del.unknown': ['Delivery', 'التوصيل'], 'bg.sum.del.choose': ['Choose district', 'اختار المنطقة'], 'bg.sum.del.atcheckout': ['Shown at checkout', 'بيظهر في خطوة الطلب'],
  'bg.sum.note': ['The delivery fee and window are confirmed at checkout, after you choose a window. Nothing here is a booking.', 'رسوم ومعاد التوصيل بيتأكدوا في خطوة الطلب بعد ما تختار المعاد. مفيش حاجة هنا تعتبر حجز.'],
  'bg.sum.first': ['Earliest window now: {w}', 'أقرب معاد دلوقتي: {w}'], 'bg.sum.excl': ['Totals leave out the items marked unavailable.', 'الإجمالي من غير القطع اللي عليها علامة مش متوفرة.'],
  'bg.sum.tax': ['Example prices. Tax display is still to be agreed with finance.', 'أسعار كمثال. طريقة عرض الضريبة لسه هتتحدد مع الحسابات.'],
  'bg.promo.label': ['Promo code', 'كود الخصم'], 'bg.promo.apply': ['Apply', 'طبّق'], 'bg.promo.remove': ['Remove code {code}', 'شيل الكود {code}'],
  'bg.promo.ok': ['{code} applied: {name}', 'الكود {code} اتطبّق: {name}'], 'bg.promo.unknown': ['We don’t recognise the code {code}. Check the spelling.', 'الكود {code} مش معروف عندنا. راجع الكتابة.'],
  'bg.promo.min': ['{code} needs {min} of items. It is kept and applies when your bag reaches that.', 'الكود {code} محتاج قطع بـ{min}. هيفضل محفوظ ويتطبّق لما الشنطة توصل للمبلغ ده.'],
  'bg.promo.empty': ['Type a code first.', 'اكتب الكود الأول.'], 'bg.promo.hint': ['Preview codes: PREVIEW10, WELCOME160', 'أكواد المعاينة: PREVIEW10 و WELCOME160'], 'bg.promo.removed': ['Code removed', 'الكود اتشال'],
  'bg.checkout': ['Checkout', 'كمّل الطلب'], 'bg.checkout.guest': ['No account needed.', 'مش محتاج حساب.'], 'bg.continue': ['Keep shopping', 'كمّل تسوّق'],
  'bg.block.lines': ['Fix the items marked below before checkout.', 'ظبّط القطع اللي عليها علامة تحت قبل ما تكمّل الطلب.'],
  'bg.block.cover': ['We don’t deliver to {name} yet, so checkout is closed for this area. Your bag is kept.', 'لسه ما بنوصّلش لـ{name}، فالطلب مقفول للمنطقة دي. شنطتك محفوظة.'], 'bg.block.wait': ['Join the waitlist', 'سجّل في قايمة الانتظار'],
  'bg.block.paused': ['New orders are paused for a short while. Your bag is kept, and tracking and support still work.', 'الطلبات الجديدة متوقفة شوية. شنطتك محفوظة، والتتبع والدعم شغالين.'],
  'bg.block.offline': ['You are offline. This is the bag as it was last loaded. Reconnect to check out.', 'إنت أوفلاين. دي الشنطة زي آخر مرة اتحمّلت. ارجع أونلاين عشان تكمّل الطلب.'],
  'bg.edit.title': ['Change color or size', 'غيّر اللون أو المقاس'], 'bg.edit.save': ['Update bag', 'حدّث الشنطة'], 'bg.edit.out': ['That color and size is sold out. Choose another.', 'اللون والمقاس ده خلص. اختار غيره.'],
  'bg.edit.done': ['Bag updated: {name}, {color}, {size}', 'الشنطة اتحدّثت: {name}، {color}، {size}'], 'bg.edit.color': ['Color: {name}', 'اللون: {name}'], 'bg.edit.size': ['Size', 'المقاس'], 'bg.edit.sizeOut': ['{size}, sold out', '{size}، خلص'],
  'bg.sold': ['Sold by Khayt for {brands}. One box, one delivery.', 'البيع من خيط لحساب {brands}. كرتونة واحدة وتوصيلة واحدة.'],
});

const ui = { code: '', codeErr: '', maxMsg: null };

export default function (ctx) {
  const lines = bagLines();
  const flags = store.get('flags', {});
  const d = district();
  const q = quote();
  const dq = deliveryQuote();
  const firstWin = dq.covered ? dq.windows.find((w) => w.state === 'open') : null;
  const bad = lines.filter((l) => !l.ok);
  const count = lines.reduce((s, l) => s + l.qty, 0);
  const offline = !navigator.onLine;
  const stored = store.get('promo', '');
  const brands = [...new Set(q.lines.map((l) => L(l.product.brandObj.n)))];
  const blocked = bad.length || (q.districtKnown && !q.covered) || flags.pauseCheckout || offline || !q.lines.length;

  if (!lines.length) {
    return { title: t('bg.title'), cls: 'page-bag', html: html`<div class="container narrow"><h1 class="page-title">${t('bg.title')}</h1>
      ${emptyState({ ic: 'bag', title: t('bg.empty.t'), body: t('bg.empty.b'), actions: html`<a class="btn btn-primary" href="${href('shop')}">${t('bg.empty.shop')}</a><a class="btn" href="${href('looks')}">${t('bg.empty.looks')}</a>` })}</div>` };
  }

  const lineHtml = (l) => {
    const p = l.product, v = l.variant, name = L(p.name), cap = Math.min(MAX_QTY, Math.max(1, l.avail));
    const priceChanged = l.wasP != null && l.wasP !== l.unitP;
    return html`<li class="bline${l.ok ? '' : ' is-bad'}" id="bl-${l.sku}">
      <a class="bline-thumb" href="${href('product/' + p.slug, { color: v.color, size: p.sizes.length > 1 ? v.size : null })}" tabindex="-1" aria-hidden="true">${garmentSVG(p, v.color, 'front', { decorative: true })}</a>
      <div class="bline-main">
        <p class="bline-brand">${L(p.brandObj.n)}</p>
        <h2 class="bline-name"><a href="${href('product/' + p.slug, { color: v.color, size: p.sizes.length > 1 ? v.size : null })}">${name}</a></h2>
        <p class="bline-meta">${L(COLORS[v.color].n)} · <bdi>${sizeLabel(v.size, lang())}</bdi> · ${raw(t('bg.line.each', { price: egp(l.unitP).s }))}</p>
        ${l.avail === 0 ? html`<p class="stock stock-out">${icon('alert', 'ic-s')}${t('bg.stock.out')}</p>`
          : l.avail < l.qty ? html`<p class="stock stock-out">${icon('alert', 'ic-s')}${t('bg.stock.short', { n: l.avail, q: l.qty })} <button type="button" class="btn-text btn-inline" id="fix-${l.sku}" data-fix="${l.sku}" data-n="${l.avail}">${t('bg.stock.fix', { n: l.avail })}</button></p>`
            : l.avail <= 2 ? html`<p class="stock stock-low">${icon('info', 'ic-s')}${t('bg.stock.low', { n: l.avail })}</p>` : html`<p class="stock stock-in">${icon('check', 'ic-s')}${t('bg.stock.ok')}</p>`}
        ${priceChanged ? html`<p class="note note-warn">${icon('info', 'ic-s')}<span>${raw(t('bg.price.changed', { was: egp(l.wasP).s, now: egp(l.unitP).s }))}</span></p>` : ''}
        <p class="muted small">${p.policy === 'exchange' ? t('bg.policy.exchange') : t('bg.policy.swap')} ${exampleTag()}</p>
        <div class="bline-actions">
          <div class="qty" role="group" aria-label="${t('c.qty')}">
            <button type="button" id="qm-${l.sku}" data-qty="-1" data-sku="${l.sku}" aria-label="${t('bg.qty.less', { name })}" ${l.qty <= 1 ? 'disabled' : ''}>${icon('minus', 'ic-s')}</button>
            <output id="qo-${l.sku}">${l.qty}</output>
            <button type="button" id="qp-${l.sku}" data-qty="1" data-sku="${l.sku}" aria-label="${t('bg.qty.more', { name })}" ${l.qty >= cap || l.avail === 0 ? 'disabled' : ''}>${icon('plus', 'ic-s')}</button>
          </div>
          <button type="button" class="btn-text" id="ed-${l.sku}" data-edit="${l.sku}" aria-label="${t('bg.line.editN', { name })}">${icon('edit', 'ic-s')}${t('c.edit')}</button>
          <button type="button" class="btn-text" id="sv-${l.sku}" data-later="${l.sku}" aria-label="${t('bg.line.saveN', { name })}">${icon('heart', 'ic-s')}${t('bg.line.save')}</button>
          <button type="button" class="btn-text" id="rm-${l.sku}" data-remove="${l.sku}" aria-label="${t('bg.line.remove', { name })}">${icon('trash', 'ic-s')}${t('c.remove')}</button>
        </div>
        ${ui.maxMsg === l.sku ? html`<p class="hint" role="status">${t('bg.qty.max', { n: cap })}</p>` : ''}
      </div>
      <p class="bline-total">${egp(l.lineP)}</p>
    </li>`;
  };

  const promoBox = html`<form class="promo" id="promo-form" novalidate>
      <label for="promo-code">${t('bg.promo.label')}</label>
      <div class="promo-row"><input type="text" id="promo-code" name="code" dir="ltr" autocomplete="off" autocapitalize="characters" spellcheck="false" value="${ui.code || (q.promo.valid ? '' : stored)}" aria-describedby="promo-msg promo-hint">
        <button type="submit" class="btn btn-s" id="promo-apply">${t('bg.promo.apply')}</button></div>
      <div id="promo-msg" role="status">
        ${ui.codeErr ? html`<p class="error">${icon('alert', 'ic-xs')}<span>${ui.codeErr}</span></p>` : ''}
        ${q.promo.valid ? html`<p class="promo-ok">${icon('check', 'ic-s')}<span>${t('bg.promo.ok', { code: q.promo.code, name: L(q.promo.promo.n) })}</span>
          <button type="button" class="btn-text btn-inline" id="promo-remove" aria-label="${t('bg.promo.remove', { code: q.promo.code })}">${t('c.remove')}</button></p>` : ''}
        ${!ui.codeErr && stored && q.promo.reason === 'min' ? html`<p class="note note-warn">${icon('info', 'ic-s')}<span>${raw(t('bg.promo.min', { code: q.promo.code, min: egp(q.promo.minP).s }))} <button type="button" class="btn-text btn-inline" id="promo-remove" aria-label="${t('bg.promo.remove', { code: q.promo.code })}">${t('c.remove')}</button></span></p>` : ''}
      </div>
      <p class="hint" id="promo-hint">${exampleTag()} ${t('bg.promo.hint')}</p>
    </form>`;

  const blocks = html`${flags.pauseCheckout ? note(t('bg.block.paused'), 'warn') : ''}
    ${offline ? note(t('bg.block.offline'), 'warn') : ''}
    ${bad.length ? html`<p class="note note-warn" id="bag-block">${icon('alert', 'ic-s')}<span>${t('bg.block.lines')}</span></p>` : ''}
    ${q.districtKnown && !q.covered ? html`<p class="note note-warn">${icon('pin', 'ic-s')}<span>${t('bg.block.cover', { name: L(d.n) })} <a href="${href('help/delivery')}">${t('bg.block.wait')}</a> · <button type="button" class="btn-text btn-inline" data-district="1" id="bag-dist-2">${t('dist.change')}</button></span></p>` : ''}`;

  const checkoutBtn = (id) => (blocked ? html`<button type="button" class="btn btn-primary btn-block" id="${id}" disabled>${t('bg.checkout')}</button>`
    : html`<a class="btn btn-primary btn-block" id="${id}" href="${href('checkout')}">${icon('lock', 'ic-s')}${t('bg.checkout')}</a>`);

  const summary = html`<aside class="bag-sum" aria-labelledby="sum-h">
    <h2 class="h-small" id="sum-h">${t('bg.sum.title')}</h2>
    <dl class="kv totals">
      <dt>${t('bg.sum.items', { n: q.lines.reduce((s, l) => s + l.qty, 0) })}</dt><dd>${egp(q.subtotalP)}</dd>
      ${q.discountP ? html`<dt>${t('c.discount')} <bdi class="sku">${q.promo.code}</bdi></dt><dd>${egp(-q.discountP)}</dd>` : ''}
      <dt>${q.covered ? html`${t('bg.sum.del.est', { name: L(d.n) })} ${exampleTag()}` : t('bg.sum.del.unknown')}</dt>
      <dd>${q.covered ? egp(q.deliveryP) : !q.districtKnown ? html`<button type="button" class="btn-text btn-inline" data-district="1" id="bag-dist">${t('bg.sum.del.choose')}</button>` : html`<span class="muted">${t('dist.notCovered')}</span>`}</dd>
      <dt class="totals-main">${t('bg.sum.est')}</dt><dd class="totals-main">${egp(q.totalP)}</dd>
    </dl>
    ${bad.length ? html`<p class="muted small">${t('bg.sum.excl')}</p>` : ''}
    ${firstWin ? html`<p class="small">${icon('clock', 'ic-xs')} ${raw(t('bg.sum.first', { w: windowLabel(firstWin).s }))} ${exampleTag()}</p>` : ''}
    <p class="muted small">${t('bg.sum.note')}</p>
    ${promoBox}
    ${blocks}
    ${checkoutBtn('bag-checkout')}
    <p class="muted small bag-guest">${t('bg.checkout.guest')} ${brands.length ? t('bg.sold', { brands: brands.join(lang() === 'ar' ? ' و' : ', ') }) : ''}</p>
    <p class="muted small">${t('bg.sum.tax')}</p>
    <a class="link-more" href="${href('shop')}">${t('bg.continue')}</a>
  </aside>`;

  return {
    title: t('bg.title'), cls: 'page-bag has-bagbar',
    html: html`<div class="container">
      <h1 class="page-title">${t('bg.title')} <span class="bag-count muted">${count === 1 ? t('bg.count1') : t('bg.count', { n: count })}</span></h1>
      ${note(t('bg.nohold'))}
      <div class="bag-layout">
        <ul class="blines">${lines.map(lineHtml)}</ul>
        ${summary}
      </div>
    </div>
    <div class="bagbar"><div class="container bagbar-row"><div class="bagbar-info"><span class="muted small">${t('bg.sum.est')}</span><strong>${egp(q.totalP)}</strong></div>${checkoutBtn('bag-checkout-2')}</div></div>`,
    mount(el) {
      const nameOf = (sku) => { const l = lines.find((x) => x.sku === sku); return l ? L(l.product.name) : ''; };
      on(el, 'click', '[data-qty]', (e, b) => {
        const sku = b.dataset.sku, l = lines.find((x) => x.sku === sku); if (!l) return;
        const cap = Math.min(MAX_QTY, Math.max(1, l.avail)), next = l.qty + parseInt(b.dataset.qty, 10);
        ui.maxMsg = next >= cap && parseInt(b.dataset.qty, 10) > 0 ? sku : null;
        setQty(sku, next);
        announce(t('bg.qty.now', { name: nameOf(sku), n: Math.max(1, Math.min(next, cap)) }));
        ctx.refresh();
        const again = document.getElementById(b.id); if (again && again.disabled) { const o = document.getElementById((b.dataset.qty === '1' ? 'qm-' : 'qp-') + sku); if (o && !o.disabled) o.focus({ preventScroll: true }); }
      });
      on(el, 'click', '[data-fix]', (e, b) => { setQty(b.dataset.fix, parseInt(b.dataset.n, 10)); ctx.refresh(); });
      const drop = (sku, textKey) => {
        const name = nameOf(sku), gone = removeLine(sku); if (!gone) return;
        ctx.refresh();
        const text = t(textKey, { name });
        toast(text, { action: { label: t('c.undo'), fn: () => { restoreLine(gone); ctx.refresh(); } } }); announce(text);
        const h = document.querySelector('.page-bag .page-title'); if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); }
      };
      on(el, 'click', '[data-remove]', (e, b) => drop(b.dataset.remove, 'bg.line.removed'));
      on(el, 'click', '[data-later]', (e, b) => {
        const l = lines.find((x) => x.sku === b.dataset.later); if (!l) return;
        if (!isSaved(l.product.slug)) toggleSaved(l.product.slug, l.variant.color);
        drop(l.sku, 'bg.line.moved');
      });
      on(el, 'click', '[data-district]', () => openDistrictDialog(() => ctx.refresh()));
      on(el, 'click', '[data-edit]', (e, b) => openEdit(lines.find((x) => x.sku === b.dataset.edit), ctx));
      on(el, 'input', '#promo-code', (e, input) => { ui.code = input.value; });
      on(el, 'submit', '#promo-form', (e, form) => {
        e.preventDefault();
        const code = form.querySelector('#promo-code').value.trim();
        if (!code) { ui.codeErr = t('bg.promo.empty'); ctx.refresh(); return; }
        const res = checkPromo(code, quote(undefined, '').subtotalP);
        if (res.reason === 'unknown') { ui.code = code; ui.codeErr = t('bg.promo.unknown', { code: res.code }); announce(ui.codeErr); }
        else { store.set('promo', res.code); ui.code = ''; ui.codeErr = ''; if (res.valid) announce(t('bg.promo.ok', { code: res.code, name: L(res.promo.n) })); }
        ctx.refresh();
      });
      on(el, 'click', '#promo-remove', () => { store.del('promo'); ui.code = ''; ui.codeErr = ''; ctx.refresh(); toast(t('bg.promo.removed')); const i = document.getElementById('promo-code'); if (i) i.focus({ preventScroll: true }); });
      this._net = () => ctx.refresh();
      window.addEventListener('online', this._net); window.addEventListener('offline', this._net);
    },
    unmount() { window.removeEventListener('online', this._net); window.removeEventListener('offline', this._net); ui.maxMsg = null; },
  };
}

// Edit sheet: the shopper chooses the new color and size; nothing is swapped without that choice.
function openEdit(line, ctx) {
  if (!line) return;
  const p = line.product; let color = line.variant.color, size = line.variant.size;
  const bodyHtml = () => html`<form id="edit-form" novalidate>
    <p class="muted">${L(p.brandObj.n)} · ${L(p.name)} · ${egp(curPrice(p))}</p>
    <fieldset class="opt-group"><legend>${t('bg.edit.color', { name: L(COLORS[color].n) })}</legend><div class="swatch-row">${p.colors.map((c) => html`<label class="swatch" title="${L(COLORS[c].n)}">
      <input type="radio" name="color" id="ed-c-${c}" value="${c}" ${c === color ? 'checked' : ''}><span class="sw" style="background:${COLORS[c].hex}"></span><span class="sr-only">${L(COLORS[c].n)}</span></label>`)}</div></fieldset>
    ${p.sizes.length > 1 ? html`<fieldset class="opt-group"><legend>${t('bg.edit.size')}: ${size}</legend><div class="size-row">${p.sizes.map((s) => { const v = findVariant(p, color, s), out = !v || (available(v.sku) === 0 && v.sku !== line.sku);
      return html`<label class="size-opt${out ? ' is-out' : ''}"><input type="radio" name="size" id="ed-s-${s}" value="${s}" ${s === size ? 'checked' : ''}><span>${s}</span>${out ? html`<span class="sr-only">${t('bg.edit.sizeOut', { size: s })}</span>` : ''}</label>`; })}</div></fieldset>` : ''}
    <p class="error" id="edit-err" role="alert" hidden>${icon('alert', 'ic-xs')}<span>${t('bg.edit.out')}</span></p>
  </form>`;
  openDialog({
    title: t('bg.edit.title'), id: 'edit-dialog', body: bodyHtml(),
    footer: html`<button type="button" class="btn" data-close="1">${t('c.cancel')}</button><button type="submit" form="edit-form" class="btn btn-primary">${t('bg.edit.save')}</button>`,
    onMount(panel, close) {
      const body = panel.querySelector('.overlay-body');
      body.addEventListener('change', (e) => {
        if (e.target.name === 'color') color = e.target.value; else if (e.target.name === 'size') size = e.target.value; else return;
        const id = e.target.id; body.innerHTML = String(bodyHtml()); const again = body.querySelector('#' + id); if (again) again.focus();
      });
      body.addEventListener('submit', (e) => {
        e.preventDefault();
        const v = findVariant(p, color, size);
        if (!v || (v.sku !== line.sku && available(v.sku) === 0)) { const err = body.querySelector('#edit-err'); err.hidden = false; return; }
        if (v.sku !== line.sku) swapLine(line.sku, v.sku);
        close(); ctx.refresh();
        const text = t('bg.edit.done', { name: L(p.name), color: L(COLORS[color].n), size: sizeLabel(size, lang()) });
        toast(text); announce(text);
      });
    },
  });
}
