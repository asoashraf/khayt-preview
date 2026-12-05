// pages/product.js : one style. Photos first, then variant choice, size guidance, delivery summary and add to bag.
import { html, raw, t, L, lang, addStrings, href, go, on, icon, store, toast, announce, openDialog, egp, fmtDate, nf, parseNum } from '../core.js';
import { getProduct, COLORS, LOOKS, liveProducts, sizeLabel, reviewsFor, ratingOf, REVIEW_MIN, curPrice, CONFIG } from '../data.js';
import { available, productAvailable, colorAvailable, findVariant, addToBag, district, isCovered, deliveryQuote, measurements, fitPref, pushRecent, isSaved, RANGES } from '../shop.js';
import { recommend, explain, neededKeys, FIT_RULES } from '../fit.js';
import { priceLine, productCard, lookCard, crumbs, note, exampleTag, measureTable, openDistrictDialog, flyToBag, copyText, emptyState, pickColor, field } from '../ui.js';
import { garmentSVG } from '../art.js';
import { windowLabel } from '../orderui.js';

addStrings({
  'pd.views': ['Product photos', 'صور المنتج'], 'pd.view.front': ['Front', 'من قدام'], 'pd.view.back': ['Back', 'من الضهر'], 'pd.view.detail': ['Detail', 'تفاصيل'],
  'pd.view.show': ['Show {v} photo', 'اعرض صورة {v}'], 'pd.art': ['Illustration in place of studio photography for this preview.', 'رسم بدل تصوير الاستوديو في المعاينة دي.'],
  'pd.try': ['Try on your avatar', 'جرّب على الأفاتار بتاعك'], 'pd.try.sub': ['See the style in 3D. Check the size guide for measurements.', 'شوف شكل اللبس بالـ3D، وراجع دليل المقاسات عشان تعرف القياسات.'],
  'pd.no3d.queue': ['3D for this style is being prepared. Use the photos and the size table for now.', 'الـ3D للموديل ده بيتجهّز. استخدم الصور وجدول المقاسات دلوقتي.'],
  'pd.no3d.qa': ['The 3D model of this style is in quality check and is not shown until it passes.', 'موديل الـ3D للقطعة دي في مراجعة الجودة ومش هيظهر غير لما يعدّي.'],
  'pd.no3d.print': ['The print on this style is not mapped to 3D yet. Use the photos and the size table.', 'الطبعة اللي على الموديل ده لسه ما اتركّبتش 3D. استخدم الصور وجدول المقاسات.'],
  'pd.no3d.na': ['This type of item is not shown in 3D.', 'النوع ده من القطع ما بيتعرضش 3D.'],
  'pd.no3d.off': ['3D for this style is switched off while we fix it. Photos and the size table still work.', 'الـ3D للموديل ده مقفول لحد ما نصلّحه. الصور وجدول المقاسات شغالين.'],
  'pd.reviews.n': ['{n} verified reviews', '{n} تقييم موثّق'], 'pd.color': ['Color: {name}', 'اللون: {name}'], 'pd.color.out': ['{name}, sold out', '{name}، خلص'],
  'pd.size': ['Size', 'المقاس'], 'pd.size.none': ['Choose a size', 'اختار المقاس'], 'pd.size.out': ['{size}, sold out', '{size}، خلص'], 'pd.size.rec': ['{size}, suggested for you', '{size}، المقترح ليك'],
  'pd.size.guide': ['Size guide and measurements', 'دليل المقاسات والقياسات'], 'pd.size.one': ['One size', 'مقاس واحد'],
  'pd.stock.low': ['Only {n} left in this size', 'باقي {n} بس في المقاس ده'], 'pd.stock.in': ['In stock', 'متوفر'], 'pd.stock.out': ['Sold out in this size and color', 'خلص في المقاس واللون ده'],
  'pd.stock.note': ['Stock comes from the fulfilment centre count. Adding to the bag does not hold an item.', 'المخزون من جرد المخزن. الإضافة للشنطة مش بتحجز القطعة.'],
  'pd.rec.title': ['Size suggestion', 'ترشيح المقاس'], 'pd.rec.add': ['Add my measurements', 'ضيف قياساتي'], 'pd.rec.edit': ['Edit my measurements', 'عدّل قياساتي'],
  'pd.rec.pref': ['Fit preference', 'تحب اللبس إزاي'], 'pd.rec.local': ['Measurements stay on this device.', 'القياسات بتفضل على الجهاز ده.'],
  'pd.rec.notify': ['Tell me when {size} is back', 'بلّغني لما {size} يرجع'],
  'pd.meas.title': ['Your measurements', 'قياساتك'], 'pd.meas.intro': ['Only what this item needs. In cm, measured on your body. You can add the rest in the Fitting Room.', 'اللي القطعة دي محتاجاه بس. بالسنتيمتر ومتقاسة على جسمك. تقدر تكمّل الباقي في غرفة القياس.'],
  'pd.meas.chest': ['Chest, around the fullest part', 'محيط الصدر عند أعرض حتة'], 'pd.meas.waist': ['Waist, around the narrowest part', 'محيط الوسط عند أضيق حتة'], 'pd.meas.hips': ['Hips, around the fullest part', 'محيط الأرداف عند أعرض حتة'],
  'pd.meas.range': ['Enter a number between {a} and {b} cm.', 'اكتب رقم بين {a} و{b} سم.'], 'pd.meas.saved': ['Measurements saved on this device', 'القياسات اتحفظت على الجهاز ده'], 'pd.meas.help': ['How to measure', 'إزاي تقيس'],
  'pd.add': ['Add to bag', 'ضيف للشنطة'], 'pd.add.price': ['Add to bag · {price}', 'ضيف للشنطة · {price}'], 'pd.save': ['Save', 'احفظ'], 'pd.saved': ['Saved', 'محفوظ'],
  'pd.soldout': ['Sold out', 'خلص'], 'pd.soldout.b': ['Every size and color of this style is sold out right now.', 'كل المقاسات والألوان في الموديل ده خلصت دلوقتي.'],
  'pd.notify': ['Tell me when it is back', 'بلّغني لما يرجع'], 'pd.notify.done': ['Alert saved. One message when it is back, nothing else. Preview: no message is sent.', 'التنبيه اتحفظ. رسالة واحدة لما يرجع ومفيش غيرها. في المعاينة مفيش رسايل بتتبعت.'],
  'pd.notify.have': ['You already have an alert for this.', 'عندك تنبيه للقطعة دي بالفعل.'], 'pd.notify.manage': ['Manage alerts', 'إدارة التنبيهات'],
  'pd.archived.t': ['This style is no longer sold', 'الموديل ده مبقاش بيتباع'], 'pd.archived.b': ['{name} by {brand} was retired. Here are the closest pieces we have now.', '{name} من {brand} اتوقف. دي أقرب قطع عندنا دلوقتي.'],
  'pd.alt': ['Similar pieces in stock', 'قطع شبهه متوفرة'], 'pd.alt.brand': ['More from {name}', 'كمان من {name}'],
  'pd.del.title': ['Delivery and exchanges', 'التوصيل والتبديل'], 'pd.del.to': ['Delivery to {name}', 'التوصيل لـ{name}'], 'pd.del.fee': ['Delivery fee {fee}', 'رسوم التوصيل {fee}'],
  'pd.del.next': ['Earliest window: {w}', 'أقرب معاد: {w}'], 'pd.del.nowin': ['No open windows in the next days.', 'مفيش مواعيد فاضية الأيام الجاية.'], 'pd.del.unknown': ['Choose your district to see delivery windows and the fee.', 'اختار منطقتك عشان تشوف مواعيد ورسوم التوصيل.'],
  'pd.del.no': ['We don’t deliver to {name} yet. You can save this piece or join the waitlist.', 'لسه ما بنوصّلش لـ{name}. تقدر تحفظ القطعة أو تسجّل في قايمة الانتظار.'], 'pd.del.wait': ['Join the waitlist', 'سجّل في قايمة الانتظار'],
  'pd.del.onebox': ['Ships from our fulfilment centre in one box with your other pieces when stock allows.', 'بيطلع من مخزننا في كرتونة واحدة مع باقي قطعك لما المخزون يسمح.'],
  'pd.ret.standard': ['Return within {d} days of delivery. A size swap can be done in one visit where a replacement and a window are available.', 'ترجّعه خلال {d} يوم من الاستلام. تبديل المقاس ممكن في زيارة واحدة لو البديل والمعاد متاحين.'],
  'pd.ret.exchange': ['Example rule for this item type: exchange only unless faulty. Faults are covered for {d} days.', 'قاعدة كمثال للنوع ده: تبديل بس إلا لو فيه عيب. العيوب متغطية {d} يوم.'],
  'pd.ret.link': ['Exchange and return rules', 'قواعد التبديل والاسترجاع'], 'pd.del.link': ['Delivery details', 'تفاصيل التوصيل'],
  'pd.info.fabric': ['Fabric and care', 'الخامة والعناية'], 'pd.info.fit': ['Fit and construction', 'القصّة والتقفيل'], 'pd.info.material': ['Material', 'الخامة'], 'pd.info.care': ['Care', 'العناية'],
  'pd.info.cut': ['Cut', 'القصّة'], 'pd.info.stretch': ['Stretch', 'المطاطية'], 'pd.info.stretch.y': ['Gives about {n} cm at the chest', 'بيتمط حوالي {n} سم عند الصدر'], 'pd.info.stretch.n': ['Does not stretch', 'ما بيتمطش'],
  'pd.info.tip': ['Brand fit tip', 'نصيحة البراند للمقاس'], 'pd.info.code': ['Style code', 'كود الموديل'], 'pd.info.sku': ['SKU', 'كود القطعة'], 'pd.info.model': ['Model information is added when the brand supplies it.', 'بيانات الموديل بتتضاف لما البراند يبعتها.'],
  'pd.rv.title': ['Verified reviews', 'تقييمات موثّقة'], 'pd.rv.example': ['Example reviews written for this preview.', 'تقييمات كمثال مكتوبة للمعاينة دي.'],
  'pd.rv.none': ['Not enough reviews yet. We show a score once a style has {n} verified reviews. This one has {have}.', 'مفيش تقييمات كفاية لسه. بنعرض التقييم لما الموديل يبقى عنده {n} تقييم موثّق. الموديل ده عنده {have}.'],
  'pd.rv.fit': ['How it fits, from buyers', 'المقاس حسب اللي اشتروا'], 'pd.rv.small': ['Runs small', 'بييجي صغير'], 'pd.rv.true': ['True to size', 'المقاس مظبوط'], 'pd.rv.large': ['Runs large', 'بييجي واسع'],
  'pd.rv.bought': ['Bought {color}, {size}', 'اشترى {color}، {size}'], 'pd.rv.days': ['{n} days ago', 'من {n} يوم'], 'pd.rv.stars': ['{n} out of 5', '{n} من 5'], 'pd.rv.more': ['Show all {n} reviews', 'اعرض الـ{n} تقييم كلهم'],
  'pd.rv.method': ['Only buyers of a delivered order can review. Brands cannot remove negative reviews.', 'اللي استلم طلبه بس هو اللي يقدر يقيّم. البراندات ما تقدرش تشيل تقييم سلبي.'], 'pd.rv.report': ['Report a review', 'بلّغ عن تقييم'],
  'pd.looks': ['Shop it in a look', 'اشتريه ضمن لوك'], 'pd.recent': ['Recently viewed', 'شوفته قريب'], 'pd.sticky.pick': ['Choose size', 'اختار المقاس'], 'pd.tax': ['Example price. Tax display is still to be agreed with finance.', 'سعر كمثال. طريقة عرض الضريبة لسه هتتحدد مع الحسابات.'],
  'pd.err.out': ['This size and color is sold out. Choose another or ask for an alert.', 'المقاس واللون ده خلص. اختار غيره أو اطلب تنبيه.'],
});

const VIEWS = ['front', 'back', 'detail'];
let ui = { slug: null, view: 0, allReviews: false };

function alertsHas(slug, color, size) { return store.get('alerts', []).some((a) => a.slug === slug && a.color === color && a.size === size); }
function addAlert(slug, color, size) {
  if (alertsHas(slug, color, size)) return false;
  const a = store.get('alerts', []);
  a.unshift({ slug, color, size, at: Date.now() });
  store.set('alerts', a);
  return true;
}
const stars = (n) => html`<span class="stars" role="img" aria-label="${t('pd.rv.stars', { n })}">${[1, 2, 3, 4, 5].map((i) => icon('star', 'ic-xs' + (i <= n ? '' : ' star-off')))}</span>`;

function archivedView(p) {
  const alts = liveProducts().filter((x) => x.cat === p.cat && productAvailable(x) > 0).sort((a, b) => (b.brand === p.brand) - (a.brand === p.brand) || b.sold - a.sold).slice(0, 4);
  return {
    title: L(p.name), cls: 'page-product',
    html: html`<div class="container">${emptyState({ top: true, ic: 'box', title: t('pd.archived.t'), body: t('pd.archived.b', { name: L(p.name), brand: L(p.brandObj.n) }),
      actions: html`<a class="btn btn-primary" href="${href('shop/' + p.cat)}">${L(p.catObj.n)}</a><a class="btn" href="${href('brands/' + p.brand)}">${L(p.brandObj.n)}</a>` })}
      <section class="sec"><div class="sec-head"><h2 class="sec-title">${t('pd.alt')}</h2></div><div class="pgrid">${alts.map((x) => productCard(x))}</div></section></div>`,
  };
}

export default function (ctx) {
  const p = getProduct(ctx.parts[1]);
  if (!p) return null;
  if (p.archived) return archivedView(p);
  if (ui.slug !== p.slug) ui = { slug: p.slug, view: 0, allReviews: false };
  const oneSize = p.sizes.length === 1;
  const color = pickColor(p, ctx.query.get('color'));
  const qSize = ctx.query.get('size');
  const size = oneSize ? p.sizes[0] : (p.sizes.includes(qSize) ? qSize : null);
  const variant = size ? findVariant(p, color, size) : null;
  const avail = variant ? available(variant.sku) : null;
  const total = productAvailable(p);
  const col = COLORS[color];
  const flags = store.get('flags', {});
  const threeOff = (flags.off3d || []).includes(p.slug);
  const can3d = p.three && !threeOff;
  const body = measurements();
  const pref = fitPref();
  const rec = recommend(p, body, pref, color);
  const ex = explain(p, rec);
  const recSizes = rec.status === 'ok' ? [rec.size] : rec.status === 'between' ? [rec.a.size, rec.b.size] : [];
  const rating = ratingOf(p);
  const reviews = reviewsFor(p);
  const d = district();
  const dq = deliveryQuote();
  const firstWin = dq.covered ? dq.windows.find((w) => w.state === 'open') : null;
  const inLooks = LOOKS.filter((l) => l.pieces.some((pc) => pc.slug === p.slug));
  const alts = liveProducts().filter((x) => x.slug !== p.slug && x.cat === p.cat && productAvailable(x) > 0).sort((a, b) => b.sold - a.sold).slice(0, 4);
  const more = liveProducts().filter((x) => x.slug !== p.slug && x.brand === p.brand && productAvailable(x) > 0).sort((a, b) => b.sold - a.sold).slice(0, 4);
  const recent = store.get('recent', []).filter((s) => s !== p.slug).map(getProduct).filter((x) => x && !x.archived).slice(0, 4);
  const savedNow = isSaved(p.slug);
  const name = L(p.name);
  const fitUrl = href('fitting-room', { p: p.slug, color, size });
  const hasAlert = variant ? alertsHas(p.slug, color, size) : alertsHas(p.slug, color, '*');
  const view = VIEWS[ui.view] || 'front';

  const gallery = html`<div class="gal" id="gal">
    <div class="gal-stage" style="--tone:${col.hex}">
      <div class="gal-view" id="gal-view">${garmentSVG(p, color, view)}</div>
      <div class="badges">${total ? '' : html`<span class="badge badge-out">${t('badge.soldout')}</span>`}${can3d ? html`<span class="badge badge-3d">${icon('cube', 'ic-xs')}${t('badge.3d')}</span>` : ''}${p.isNew && total ? html`<span class="badge">${t('badge.new')}</span>` : ''}</div>
      <button type="button" class="icon-btn gal-arrow gal-prev" id="gal-prev" data-gal="-1" aria-label="${t('c.previous')}">${icon('back')}</button>
      <button type="button" class="icon-btn gal-arrow gal-next" id="gal-next" data-gal="1" aria-label="${t('c.next')}">${icon('chevron')}</button>
    </div>
    <div class="gal-thumbs" role="group" aria-label="${t('pd.views')}">
      ${VIEWS.map((v, i) => html`<button type="button" class="gal-thumb${i === ui.view ? ' is-on' : ''}" id="gal-t-${i}" data-view="${i}" aria-pressed="${i === ui.view ? 'true' : 'false'}" aria-label="${t('pd.view.show', { v: t('pd.view.' + v) })}">${garmentSVG(p, color, v, { decorative: true })}<span>${t('pd.view.' + v)}</span></button>`)}
    </div>
    <p class="muted small gal-note">${t('pd.art')}</p>
  </div>`;

  const swatches = html`<fieldset class="opt-group"><legend>${t('pd.color', { name: L(col.n) })}</legend>
    <div class="swatch-row">${p.colors.map((c) => { const out = colorAvailable(p, c) === 0; return html`<label class="swatch${out ? ' is-out' : ''}" title="${L(COLORS[c].n)}">
      <input type="radio" name="color" id="sw-${c}" value="${c}" ${c === color ? 'checked' : ''}><span class="sw" style="background:${COLORS[c].hex}"></span>
      <span class="sr-only">${out ? t('pd.color.out', { name: L(COLORS[c].n) }) : L(COLORS[c].n)}</span></label>`; })}</div></fieldset>`;

  const sizes = oneSize ? html`<p class="opt-one"><strong>${t('pd.size.one')}</strong></p>` : html`<fieldset class="opt-group" id="size-group" tabindex="-1"><legend>${t('pd.size')}${size ? html`: <span class="opt-val">${size}</span>` : ''}</legend>
    <div class="size-row">${p.sizes.map((s) => { const v = findVariant(p, color, s); const out = available(v.sku) === 0; const isRec = recSizes.includes(s);
      return html`<label class="size-opt${out ? ' is-out' : ''}${isRec ? ' is-rec' : ''}"><input type="radio" name="size" id="sz-${s}" value="${s}" ${s === size ? 'checked' : ''}>
        <span>${s}</span><span class="sr-only">${out ? t('pd.size.out', { size: s }) : isRec ? t('pd.size.rec', { size: s }) : ''}</span></label>`; })}</div>
    <p class="error" id="size-err" hidden>${icon('alert', 'ic-xs')}<span>${t('bag.err.size')}</span></p></fieldset>`;

  const stockLine = variant ? (avail === 0 ? html`<p class="stock stock-out">${icon('alert', 'ic-s')}${t('pd.stock.out')}</p>`
    : avail <= 2 ? html`<p class="stock stock-low">${icon('info', 'ic-s')}${t('pd.stock.low', { n: avail })}</p>` : html`<p class="stock stock-in">${icon('check', 'ic-s')}${t('pd.stock.in')}</p>`) : '';

  const recBox = oneSize && !p.layer ? '' : html`<section class="rec" aria-labelledby="rec-h">
    <h2 id="rec-h" class="rec-title">${icon('ruler', 'ic-s')}${t('pd.rec.title')}</h2>
    ${ex.head ? html`<p class="rec-head">${ex.head}</p>` : ''}
    ${ex.lines.map((l) => html`<p class="rec-line">${l}</p>`)}
    ${rec.status === 'ok' || rec.status === 'between' ? html`<p class="muted small">${t('fit.rules', { v: FIT_RULES.version })}</p>` : ''}
    <div class="row rec-actions">
      ${rec.status === 'need' || rec.status === 'ok' || rec.status === 'between' || rec.status === 'none' ? html`<button type="button" class="btn btn-s" id="rec-edit">${t(rec.status === 'need' ? 'pd.rec.add' : 'pd.rec.edit')}</button>` : ''}
      <button type="button" class="btn-text" id="open-guide">${t('pd.size.guide')}</button>
    </div>
    ${rec.inStock === false && rec.size ? html`<button type="button" class="btn-text" data-notify="${rec.size}">${icon('clock', 'ic-s')}${t('pd.rec.notify', { size: rec.size })}</button>` : ''}
  </section>`;

  const threeBox = can3d ? html`<div class="try3d-inline"><a class="btn btn-ink btn-block" id="try3d" href="${fitUrl}">${icon('cube', 'ic-s')}${t('pd.try')}</a><p class="muted small">${t('pd.try.sub')}</p></div>`
    : html`<p class="muted small no3d">${icon('cube', 'ic-s')} ${t('pd.no3d.' + (threeOff ? 'off' : (p.threeWhy || 'queue')))}</p>`;

  const delivery = html`<section class="pd-del" aria-labelledby="del-h"><h2 id="del-h" class="h-small">${t('pd.del.title')}</h2>
    ${!dq.known ? html`<p>${t('pd.del.unknown')}</p><button type="button" class="btn btn-s" id="pd-district">${icon('pin', 'ic-s')}${t('dist.choose')}</button>`
      : !dq.covered ? html`${note(t('pd.del.no', { name: L(d.n) }), 'warn')}<div class="row"><a class="btn btn-s" href="${href('help/delivery')}">${t('pd.del.wait')}</a><button type="button" class="btn-text" id="pd-district">${t('dist.change')}</button></div>`
        : html`<ul class="pd-del-list">
          <li>${icon('pin', 'ic-s')}<span>${t('pd.del.to', { name: L(d.n) })} · <button type="button" class="btn-text btn-inline" id="pd-district">${t('dist.change')}</button></span></li>
          <li>${icon('truck', 'ic-s')}<span>${raw(t('pd.del.fee', { fee: egp(dq.feeP).s }))} ${exampleTag()}</span></li>
          <li>${icon('clock', 'ic-s')}<span>${firstWin ? html`${raw(t('pd.del.next', { w: windowLabel(firstWin).s }))} ${exampleTag()}` : t('pd.del.nowin')}</span></li></ul>`}
    <ul class="pd-del-list">
      <li>${icon('box', 'ic-s')}<span>${t('pd.del.onebox')}</span></li>
      <li>${icon('swap', 'ic-s')}<span>${p.policy === 'exchange' ? t('pd.ret.exchange', { d: CONFIG.returns.defectDays }) : t('pd.ret.standard', { d: CONFIG.returns.days })} ${exampleTag()}</span></li>
    </ul>
    <p class="row"><a class="link-more" href="${href('help/delivery')}">${t('pd.del.link')}</a><a class="link-more" href="${href('help/returns')}">${t('pd.ret.link')}</a></p></section>`;

  const buy = total === 0 ? html`<div class="buy" id="buy">${note(t('pd.soldout.b'), 'warn')}
      <button type="button" class="btn btn-primary btn-block" data-notify="*" ${hasAlert ? 'disabled' : ''}>${icon('clock', 'ic-s')}${hasAlert ? t('pd.notify.have') : t('pd.notify')}</button>
      <button type="button" class="btn btn-block save-btn${savedNow ? ' is-on' : ''}" data-save="${p.slug}" data-color="${color}" data-name="${name}" aria-pressed="${savedNow ? 'true' : 'false'}" aria-label="${t(savedNow ? 'card.unsave' : 'card.save', { name })}">${icon('heart', 'ic-s')}<span>${t('pd.save')}</span></button></div>`
    : html`<div class="buy" id="buy">
      <p class="buy-msg error" id="buy-msg" role="alert" hidden></p>
      ${variant && avail === 0 ? html`<button type="button" class="btn btn-primary btn-block" data-notify="${size}" ${hasAlert ? 'disabled' : ''}>${icon('clock', 'ic-s')}${hasAlert ? t('pd.notify.have') : t('pd.rec.notify', { size })}</button>`
        : html`<button type="button" class="btn btn-primary btn-block" id="add-btn" data-add="1">${icon('bag', 'ic-s')}${raw(t('pd.add.price', { price: egp(curPrice(p)).s }))}</button>`}
      <button type="button" class="btn btn-block save-btn${savedNow ? ' is-on' : ''}" data-save="${p.slug}" data-color="${color}" data-name="${name}" aria-pressed="${savedNow ? 'true' : 'false'}" aria-label="${t(savedNow ? 'card.unsave' : 'card.save', { name })}">${icon('heart', 'ic-s')}<span>${t('pd.save')}</span></button>
      <p class="muted small">${t('pd.stock.note')}</p></div>`;

  const info = html`<div class="pd-info">
    <details class="acc" open><summary>${t('pd.info.fabric')}${icon('down', 'ic-s')}</summary><div class="acc-body"><dl class="kv kv-start">
      <dt>${t('pd.info.material')}</dt><dd>${L(p.material)}</dd><dt>${t('pd.info.care')}</dt><dd>${L(p.care)}</dd>
      <dt>${t('pd.info.stretch')}</dt><dd>${p.stretch ? t('pd.info.stretch.y', { n: p.stretch }) : t('pd.info.stretch.n')}</dd></dl></div></details>
    <details class="acc"><summary>${t('pd.info.fit')}${icon('down', 'ic-s')}</summary><div class="acc-body"><dl class="kv kv-start">
      <dt>${t('pd.info.cut')}</dt><dd>${t('fit.cut.' + p.fit)}</dd><dt>${t('pd.info.tip')}</dt><dd>${L(p.brandObj.fitTip)}</dd>
      <dt>${t('pd.info.code')}</dt><dd><bdi class="sku">${p.styleCode}</bdi></dd>${variant ? html`<dt>${t('pd.info.sku')}</dt><dd><bdi class="sku">${variant.sku}</bdi></dd>` : ''}</dl>
      <p class="small">${t('pd.info.model')}</p></div></details>
    <details class="acc"><summary>${t('pd.size.guide')}${icon('down', 'ic-s')}</summary><div class="acc-body">${measureTable(p, size)}<p><a href="${href('help/size-guide')}">${t('pd.meas.help')}</a></p></div></details>
  </div>`;

  const shownReviews = ui.allReviews ? reviews : reviews.slice(0, 4);
  const fitBar = (k) => { const n = rating.fit[k]; const pct = Math.round((n / rating.n) * 100); return html`<div class="fitbar"><span>${t('pd.rv.' + k)}</span><span class="fitbar-track" aria-hidden="true"><i style="inline-size:${pct}%"></i></span><span class="fitbar-n">${pct}%</span></div>`; };
  const reviewSec = html`<section class="sec" id="reviews" aria-labelledby="rv-h">
    <div class="sec-head"><div><p class="kicker">${exampleTag()} ${t('pd.rv.example')}</p><h2 id="rv-h" class="sec-title">${t('pd.rv.title')}</h2></div></div>
    ${!rating ? note(t('pd.rv.none', { n: REVIEW_MIN, have: p.rev })) : html`<div class="rv-grid">
      <div class="rv-sum"><p class="rv-avg">${nf(rating.avg)}<span class="rv-of">/5</span></p>${stars(Math.round(rating.avg))}<p class="muted">${t('pd.reviews.n', { n: rating.n })}</p>
        <h3 class="h-small">${t('pd.rv.fit')}</h3>${fitBar('small')}${fitBar('true')}${fitBar('large')}
        <p class="muted small">${t('pd.rv.method')}</p><a class="btn-text" href="${href('help/contact')}">${t('pd.rv.report')}</a></div>
      <div class="rv-list"><ul>${shownReviews.map((r) => html`<li class="rv"><div class="spread">${stars(r.stars)}<span class="muted small">${t('pd.rv.days', { n: r.daysAgo })}</span></div>
          <p class="rv-text" lang="${r.lang}" dir="auto">${r.text}</p>
          <p class="muted small"><bdi>${r.who}</bdi> · ${t('pd.rv.bought', { color: L(COLORS[r.color].n), size: sizeLabel(r.size, lang()) })} · ${t('pd.rv.' + r.fit)}</p></li>`)}</ul>
        ${!ui.allReviews && reviews.length > 4 ? html`<button type="button" class="btn btn-s" id="rv-more">${t('pd.rv.more', { n: reviews.length })}</button>` : ''}</div></div>`}
  </section>`;

  return {
    title: `${name} · ${L(p.brandObj.n)}`, cls: 'page-product has-buybar',
    html: html`<div class="container">
      ${crumbs([{ label: t('c.home'), href: href('') }, { label: L(p.catObj.n), href: href('shop/' + p.cat) }, { label: name }])}
      <div class="pd">
        ${gallery}
        <div class="pd-panel">
          <a class="pd-brand" href="${href('brands/' + p.brand)}">${L(p.brandObj.n)}</a>
          <h1 class="pd-name">${name}</h1>
          <div class="pd-rate">${rating ? html`<a href="#reviews" data-scroll="reviews" class="rating">${icon('star', 'ic-s')}${nf(rating.avg)} <span class="muted">· ${t('pd.reviews.n', { n: rating.n })}</span></a>` : html`<span class="rating rating-none">${t('card.notEnough')}</span>`}
            <button type="button" class="btn-text pd-share" id="pd-share">${icon('share', 'ic-s')}${t('c.share')}</button></div>
          <div class="pd-price">${priceLine(p)}</div>
          <p class="muted small">${t('pd.tax')}</p>
          <p class="pd-desc">${L(p.desc)}</p>
          <form id="pd-form" class="pd-form" novalidate>${swatches}${sizes}</form>
          ${stockLine}
          ${recBox}
          ${buy}
          ${threeBox}
          ${delivery}
          ${info}
        </div>
      </div>
      ${reviewSec}
      ${inLooks.length ? html`<section class="sec"><div class="sec-head"><h2 class="sec-title">${t('pd.looks')}</h2></div><div class="lgrid lgrid-3">${inLooks.slice(0, 3).map((l) => lookCard(l))}</div></section>` : ''}
      ${total === 0 && alts.length ? html`<section class="sec"><div class="sec-head"><h2 class="sec-title">${t('pd.alt')}</h2></div><div class="pgrid">${alts.map((x) => productCard(x))}</div></section>` : ''}
      ${more.length ? html`<section class="sec"><div class="sec-head"><h2 class="sec-title">${t('pd.alt.brand', { name: L(p.brandObj.n) })}</h2><a class="link-more" href="${href('brands/' + p.brand)}">${t('c.viewAll')}${icon('chevron', 'ic-s')}</a></div><div class="pgrid">${more.map((x) => productCard(x))}</div></section>` : ''}
      ${recent.length ? html`<section class="sec"><div class="sec-head"><h2 class="sec-title">${t('pd.recent')}</h2></div><div class="pgrid">${recent.map((x) => productCard(x))}</div></section>` : ''}
    </div>
    ${total ? html`<div class="buybar" id="buybar" hidden><div class="container buybar-row">
      <div class="buybar-info"><span class="buybar-name">${name}</span><span class="buybar-sub">${L(col.n)} · ${size ? sizeLabel(size, lang()) : t('pd.sticky.pick')} · ${egp(curPrice(p))}</span></div>
      ${variant && avail === 0 ? html`<button type="button" class="btn btn-primary" data-notify="${size}" ${hasAlert ? 'disabled' : ''}>${t('pd.notify')}</button>` : html`<button type="button" class="btn btn-primary" data-add="1">${t('pd.add')}</button>`}</div></div>` : ''}`,
    mount(el) {
      pushRecent(p.slug);
      const setSel = (c, s) => go('product/' + p.slug, { color: c, size: oneSize ? null : s }, { replace: true });
      on(el, 'change', '#pd-form', (e) => { if (e.target.name === 'color') setSel(e.target.value, size); else if (e.target.name === 'size') setSel(color, e.target.value); });
      const showView = (i) => { ui.view = (i + VIEWS.length) % VIEWS.length; ctx.refresh(); };
      on(el, 'click', '[data-view]', (e, b) => showView(parseInt(b.dataset.view, 10)));
      on(el, 'click', '[data-gal]', (e, b) => showView(ui.view + parseInt(b.dataset.gal, 10)));
      // swipe on the photo: a plain horizontal drag, with the arrows and thumbnails as the non-gesture route
      const stage = el.querySelector('.gal-stage'); let sx = null;
      stage.addEventListener('pointerdown', (e) => { if (e.pointerType === 'touch') sx = e.clientX; });
      stage.addEventListener('pointerup', (e) => { if (sx == null) return; const dx = e.clientX - sx; sx = null; if (Math.abs(dx) > 48) showView(ui.view + ((dx < 0) === (document.documentElement.dir !== 'rtl') ? 1 : -1)); });
      on(el, 'click', '#rv-more', () => { ui.allReviews = true; ctx.refresh(); });
      on(el, 'click', '[data-scroll]', (e, a) => { e.preventDefault(); el.querySelector('#' + a.dataset.scroll).scrollIntoView({ behavior: 'auto', block: 'start' }); });
      on(el, 'click', '#pd-share', () => copyText(location.href));
      on(el, 'click', '#pd-district', () => openDistrictDialog(() => ctx.refresh()));
      on(el, 'click', '#open-guide', () => openDialog({ title: t('pd.size.guide'), wide: true, id: 'guide-dialog', body: html`${measureTable(p, size)}<p class="small"><a href="${href('help/size-guide')}">${t('pd.meas.help')}</a></p>` }));
      on(el, 'click', '[data-add]', (e, btn) => {
        const msg = el.querySelector('#buy-msg');
        if (msg) msg.hidden = true;
        if (!variant) {
          const err = el.querySelector('#size-err'); const grp = el.querySelector('#size-group');
          if (err) err.hidden = false;
          if (grp) { grp.scrollIntoView({ block: 'center' }); const first = grp.querySelector('input:not(:disabled)'); if (first) first.focus({ preventScroll: true }); }
          announce(t('bag.err.size'));
          return;
        }
        const res = addToBag(variant.sku, 1);
        if (res.ok) {
          flyToBag(btn);
          const text = t('bag.added', { name, size: sizeLabel(size, lang()) });
          toast(text, { action: { label: t('bag.view'), fn: () => go('bag') } }); announce(text);
        } else {
          const text = res.reason === 'cap' ? t('bag.err.cap', { n: res.cap }) : t('bag.err.soldout');
          if (msg) { msg.textContent = text; msg.hidden = false; }
          announce(text);
          if (res.reason === 'soldout') ctx.refresh();
        }
      });
      on(el, 'click', '[data-notify]', (e, b) => {
        const s = b.dataset.notify;
        const fresh = addAlert(p.slug, color, s);
        toast(t(fresh ? 'pd.notify.done' : 'pd.notify.have'), { action: { label: t('pd.notify.manage'), fn: () => go('account/alerts') }, timeout: 8000 });
        ctx.refresh();
      });
      on(el, 'click', '#rec-edit', () => openMeasure(p, ctx));
      // The sticky bar shows only while the main buy area is off screen, so there is never a double bar.
      const bar = el.querySelector('#buybar'), buyEl = el.querySelector('#buy');
      if (bar && buyEl && 'IntersectionObserver' in window) {
        this._io = new IntersectionObserver(([en]) => { bar.hidden = en.isIntersecting; }, { rootMargin: '-80px 0px 0px 0px' });
        this._io.observe(buyEl);
      }
    },
    unmount() { if (this._io) this._io.disconnect(); },
  };
}

// A short form for only the measurements this garment needs. Typed values are kept as typed.
function openMeasure(p, ctx) {
  const keys = neededKeys(p);
  const cur = measurements() || {};
  const pref = fitPref();
  const body = html`<p class="muted">${t('pd.meas.intro')}</p>
    <form id="meas-form" novalidate>
      ${keys.map((k, i) => field({ id: 'meas-' + k, label: `${t('pd.meas.' + k)} (${t('c.cm')})`, value: cur[k] ?? '', inputmode: 'decimal', ltr: true, attrs: i === 0 ? 'data-autofocus' : '' }))}
      <fieldset class="opt-group"><legend>${t('pd.rec.pref')}</legend>${['closer', 'designed', 'roomier'].map((k) => html`<label class="radio-row"><input type="radio" name="pref" value="${k}" ${k === pref ? 'checked' : ''}><span class="radio-main">${t('fit.pref.' + k)}</span></label>`)}</fieldset>
      <p class="hint">${icon('lock', 'ic-xs')} ${t('pd.rec.local')} <a href="${href('help/size-guide')}">${t('pd.meas.help')}</a></p>
    </form>`;
  openDialog({
    title: t('pd.meas.title'), id: 'meas-dialog', body,
    footer: html`<button type="button" class="btn" data-close="1">${t('c.cancel')}</button><button type="submit" form="meas-form" class="btn btn-primary">${t('c.save')}</button>`,
    onMount(panel, close) {
      const form = panel.querySelector('#meas-form');
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const next = { ...cur }; let bad = null;
        form.querySelectorAll('.field .error').forEach((x) => x.remove());
        for (const k of keys) {
          const input = form.querySelector('#meas-' + k);
          const typed = input.value.trim();
          input.removeAttribute('aria-invalid');
          if (!typed) { delete next[k]; continue; }
          const v = parseNum(typed); const [lo, hi] = RANGES[k];
          if (v == null || v < lo || v > hi) {
            input.setAttribute('aria-invalid', 'true');
            input.insertAdjacentHTML('afterend', html`<p class="error" id="meas-${k}-err">${icon('alert', 'ic-xs')}<span>${t('pd.meas.range', { a: lo, b: hi })}</span></p>`.s);
            input.setAttribute('aria-describedby', `meas-${k}-err`);
            bad = bad || input;
          } else next[k] = v;
        }
        if (bad) { bad.focus(); return; }
        store.set('profile', next);
        store.set('fitPref', new FormData(form).get('pref') || 'designed');
        close(); toast(t('pd.meas.saved')); ctx.refresh();
      });
    },
  });
}
