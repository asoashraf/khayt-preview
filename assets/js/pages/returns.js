// pages/returns.js : size swap, return for refund, or problem report for a delivered order.
// The confirmation is shown only after shop.js accepts the request, and it describes the state the request is really in.
import { html, raw, t, L, lang, addStrings, href, go, on, icon, announce, egp, uid, fmtDate } from '../core.js';
import { CONFIG, GOVS, getDistrict, getProduct, getVariant, sizeLabel, COLORS } from '../data.js';
import { getOrder, available, deliveryQuote, returnWindowOpen, returnableQty, lineRefundP, startReturn } from '../shop.js';
import { emptyState, note, exampleTag, field, measureTable } from '../ui.js';
import { garmentSVG } from '../art.js';
import { windowLabel, statusPill, retStateLabel, retKindLabel } from '../orderui.js';

addStrings({
  'rt.title': ['Swap or return', 'تبديل أو استرجاع'], 'rt.for': ['Order {ref}, delivered {when}', 'الطلب {ref}، اتسلّم {when}'], 'rt.until': ['Open until {until}', 'متاح لحد {until}'],
  'rt.back': ['Back to the order', 'ارجع للطلب'],
  'rt.q.what': ['What would you like to do?', 'عايز تعمل إيه؟'],
  'rt.res.exchange': ['Swap for another size', 'بدّل بمقاس تاني'], 'rt.res.exchange.d': ['Our rider brings the new size and takes the original in the same visit.', 'المندوب بيجيب المقاس الجديد وياخد القطعة الأصلية في نفس الزيارة.'],
  'rt.res.refund': ['Return for a refund', 'رجّع واسترد المبلغ'], 'rt.res.refund.d': ['We collect the item, check it, then send the refund request.', 'بنستلم القطعة ونفحصها وبعدين نبعت طلب الاسترداد.'],
  'rt.res.problem': ['Report a problem', 'بلّغ عن مشكلة'], 'rt.res.problem.d': ['Wrong, damaged or missing item. Support looks at it first.', 'قطعة غلط أو فيها عيب أو ناقصة. الدعم بيراجع الأول.'],
  'rt.q.item': ['Which item?', 'أنهي قطعة؟'], 'rt.q.items': ['Which items?', 'أنهي قطع؟'],
  'rt.item.one': ['One piece per swap. For more, book another swap after this one.', 'قطعة واحدة في كل تبديل. لو عايز أكتر، احجز تبديل تاني بعد ده.'],
  'rt.item.qty': ['How many of {name}', 'كام قطعة من {name}'], 'rt.item.none': ['Already in a swap or return', 'داخلة في تبديل أو استرجاع بالفعل'],
  'rt.item.exch': ['Exchange only unless faulty. If it is faulty, choose Report a problem.', 'تبديل بس إلا لو فيها عيب. لو فيها عيب اختار بلّغ عن مشكلة.'],
  'rt.item.onesize': ['Comes in one size, so it cannot be swapped.', 'مقاس واحد بس، فما ينفعش تتبدّل.'], 'rt.item.left': ['{n} can be sent back', '{n} ممكن ترجع'],
  'rt.q.reason': ['Why?', 'ليه؟'], 'rt.reason': ['Reason', 'السبب'], 'rt.reason.ph': ['Choose a reason', 'اختار السبب'],
  'rt.rsn.small': ['Too small', 'صغير عليا'], 'rt.rsn.big': ['Too big', 'كبير عليا'], 'rt.rsn.look': ['Not what I expected', 'مش زي ما توقعت'], 'rt.rsn.mind': ['Changed my mind', 'غيّرت رأيي'],
  'rt.rsn.faulty': ['Faulty or damaged', 'فيها عيب أو تلف'], 'rt.rsn.wrong': ['Wrong item or size sent', 'اتبعتت قطعة أو مقاس غلط'], 'rt.rsn.missing': ['Item missing from the box', 'قطعة ناقصة من الكرتونة'], 'rt.rsn.other': ['Something else', 'سبب تاني'],
  'rt.note': ['Anything we should know', 'حاجة محتاجين نعرفها'], 'rt.note.problem': ['Describe the problem', 'اوصف المشكلة'], 'rt.note.hint': ['Please do not include card or payment details.', 'من فضلك ما تكتبش بيانات كارت أو دفع.'],
  'rt.q.size': ['Which size do you want instead?', 'عايز أنهي مقاس بداله؟'], 'rt.size.cur': ['You have {size}.', 'معاك مقاس {size}.'], 'rt.size.out': ['Sold out', 'خلص'], 'rt.size.left': ['{n} left', 'باقي {n}'], 'rt.size.in': ['In stock', 'متوفر'],
  'rt.size.same': ['Same style, same color, no price difference. Stock is checked again when you book.', 'نفس الموديل واللون ومن غير فرق سعر. المخزون بيتراجع تاني وقت الحجز.'],
  'rt.size.none': ['No other size is in stock right now, so a swap cannot be booked.', 'مفيش مقاس تاني متوفر دلوقتي، فالتبديل ما ينفعش يتحجز.'], 'rt.size.toRefund': ['Return it for a refund instead', 'رجّعها واسترد المبلغ بدل كده'],
  'rt.size.table': ['Compare garment measurements', 'قارن مقاسات القطعة'],
  'rt.q.refund': ['Refund estimate', 'المبلغ المتوقع استرداده'], 'rt.refund.line': ['{name}, quantity {n}', '{name}، الكمية {n}'], 'rt.refund.total': ['Estimated refund', 'الاسترداد المتوقع'],
  'rt.refund.note': ['This is what you paid for these items after any order discount. The delivery fee is not included.', 'ده اللي دفعته في القطع دي بعد أي خصم على الطلب. رسوم التوصيل مش داخلة.'],
  'rt.refund.after': ['The amount is confirmed after the item is checked.', 'المبلغ بيتأكد بعد فحص القطعة.'],
  'rt.refund.how.paid': ['It goes back through your payment provider.', 'بيرجع عن طريق مقدم خدمة الدفع.'], 'rt.refund.how.cod': ['For cash orders the refund method is agreed with support.', 'في طلبات الكاش طريقة الاسترداد بتتحدد مع الدعم.'],
  'rt.q.window': ['When should we come?', 'نيجي إمتى؟'], 'rt.window.addr': ['We come to the delivery address: {addr}.', 'هنيجي على عنوان التوصيل: {addr}.'],
  'rt.window.full': ['Full', 'اتملّى'], 'rt.window.closed': ['Closed', 'اتقفل'], 'rt.window.range': ['{from} to {to}', 'من {from} لـ{to}'],
  'rt.window.none': ['There is no open window right now. Try again later or contact support.', 'مفيش معاد متاح دلوقتي. جرّب بعد شوية أو كلّم الدعم.'],
  'rt.window.free': ['Pickup is free in this example policy.', 'الاستلام من غير رسوم في السياسة دي كمثال.'],
  'rt.review': ['Check and send', 'راجع وابعت'],
  'rt.sum.exchange': ['Swap {name} from {from} to {to}.', 'تبديل {name} من مقاس {from} لمقاس {to}.'], 'rt.sum.refund': ['Return {n} for an estimated refund of {amt}.', 'استرجاع {n} واسترداد متوقع {amt}.'],
  'rt.sum.problem': ['Report a problem with {n}.', 'بلاغ بمشكلة في {n}.'], 'rt.sum.window': ['Pickup: {w}', 'الاستلام: {w}'], 'rt.sum.pending': ['Make your choices above to see the summary.', 'كمّل اختياراتك فوق عشان الملخص يظهر.'],
  'rt.n.items': ['{n} items', '{n} قطع'], 'rt.n.item1': ['1 item', 'قطعة واحدة'],
  'rt.submit.exchange': ['Book the swap', 'احجز التبديل'], 'rt.submit.refund': ['Book the return pickup', 'احجز استلام المرتجع'], 'rt.submit.problem': ['Send the report', 'ابعت البلاغ'], 'rt.submit.none': ['Continue', 'كمّل'],
  'rt.submit.note.exchange': ['The new size and the pickup window are reserved together, or nothing is booked.', 'المقاس الجديد ومعاد الاستلام بيتحجزوا مع بعض، يا إما ما يتحجزش حاجة.'],
  'rt.submit.note.refund': ['No refund is started until the item is collected and checked.', 'الاسترداد ما بيبدأش غير بعد استلام القطعة وفحصها.'],
  'rt.submit.note.problem': ['Nothing is collected or refunded until support has reviewed the report.', 'مفيش استلام أو استرداد غير بعد ما الدعم يراجع البلاغ.'],
  'rt.err.sum': ['Check these before you continue', 'راجع دول قبل ما تكمّل'], 'rt.err.res': ['Choose what you would like to do.', 'اختار عايز تعمل إيه.'], 'rt.err.item': ['Choose an item.', 'اختار قطعة.'],
  'rt.err.reason': ['Choose a reason.', 'اختار السبب.'], 'rt.err.note': ['Describe the problem in a few words.', 'اوصف المشكلة في كلمتين.'], 'rt.err.size': ['Choose the size you want instead.', 'اختار المقاس اللي عايزه بداله.'],
  'rt.err.window': ['Choose a pickup window.', 'اختار معاد الاستلام.'], 'rt.err.slot': ['That pickup window just filled up. Choose another time.', 'معاد الاستلام ده اتملّى. اختار معاد تاني.'],
  'rt.err.replacement': ['That size just sold out, so nothing was booked. Choose another size, or a refund.', 'المقاس ده لسه خالص، فما اتحجزش حاجة. اختار مقاس تاني أو استرداد.'],
  'rt.err.qty': ['That is more than can be sent back for this item. The list is updated, so please check it.', 'ده أكتر من اللي ينفع يرجع من القطعة دي. القايمة اتحدّثت، راجعها.'],
  'rt.none.t': ['We can’t find that order on this device', 'مش لاقيين الطلب ده على الجهاز ده'], 'rt.none.b': ['In this preview, orders are kept only in the browser that placed them.', 'في المعاينة دي الطلبات بتتحفظ بس في المتصفح اللي اتطلبت منه.'],
  'rt.none.track': ['Track an order', 'تتبّع طلب'],
  'rt.no.notyet.t': ['This order is not delivered yet', 'الطلب ده لسه ما اتسلّمش'], 'rt.no.notyet.b': ['Swaps and returns open once the order is delivered.', 'التبديل والاسترجاع بيتفتحوا بعد ما الطلب يتسلّم.'],
  'rt.no.closed.t': ['The swap and return window has closed', 'مدة التبديل والاسترجاع خلصت'],
  'rt.no.closed.b': ['It closed on {until}. If an item is faulty, contact support. Example rule: faults can be reported up to {n} days after delivery.', 'خلصت يوم {until}. لو فيه قطعة فيها عيب كلّم الدعم. قاعدة كمثال: العيوب ممكن يتبلّغ عنها لحد {n} يوم من الاستلام.'],
  'rt.no.all.t': ['Nothing left to send back', 'مفيش حاجة باقية ترجع'], 'rt.no.all.b': ['Every item in this order is already in a swap or return.', 'كل قطع الطلب ده داخلة في تبديل أو استرجاع بالفعل.'],
  'rt.no.support': ['Contact support', 'كلّم الدعم'],
  'rt.done.exchange.t': ['Swap booked', 'التبديل اتحجز'], 'rt.done.exchange': ['Your replacement is reserved. We’ll collect the original at the same visit.', 'حجزنا المقاس البديل. هنستلم القطعة الأصلية في نفس الزيارة.'],
  'rt.done.refund.t': ['Return pickup booked', 'استلام المرتجع اتحجز'], 'rt.done.refund': ['Pickup is booked. The refund starts after we collect and check the item.', 'الاستلام اتحجز. الاسترداد بيبدأ بعد ما نستلم القطعة ونفحصها.'],
  'rt.done.refund.sent': ['We’ve sent the refund request to your payment provider.', 'بعتنا طلب استرداد المبلغ لمقدم خدمة الدفع.'],
  'rt.done.problem.t': ['Report sent', 'البلاغ اتبعت'], 'rt.done.problem': ['Support will review your report and reply on your mobile number.', 'الدعم هيراجع البلاغ ويرد عليك على رقم موبايلك.'],
  'rt.done.ref': ['Request', 'رقم المرتجع'], 'rt.l.items': ['Items', 'القطع'], 'rt.l.size': ['New size', 'المقاس الجديد'], 'rt.l.pickup': ['Pickup window', 'معاد الاستلام'], 'rt.done.now': ['Current status', 'الحالة دلوقتي'],
  'rt.done.prep': ['Please keep the item unworn, with its tags, and ready for the rider.', 'يا ريت القطعة تفضل من غير لبس وبالتيكت بتاعها وجاهزة للمندوب.'],
  'rt.done.another': ['Start another swap or return', 'ابدأ تبديل أو استرجاع تاني'],
});

const STATE = {};
const blank = () => ({ res: '', items: {}, pick: null, reason: '', note: '', size: '', windowId: '', actionId: '', errs: {}, focus: null });
const REASONS = { exchange: ['small', 'big', 'look', 'other'], refund: ['small', 'big', 'look', 'mind', 'other'], problem: ['faulty', 'wrong', 'missing', 'other'] };
const sep = () => (lang() === 'ar' ? '، ' : ', ');
const dayOnly = (ts) => fmtDate(ts, { weekday: 'long', day: 'numeric', month: 'long' });
const pName = (l) => { const p = getProduct(l.slug); return p ? L(p.name) : l.slug; };
const nItems = (n) => (n === 1 ? t('rt.n.item1') : t('rt.n.items', { n }));

// Which lines can be chosen for each kind of request, and why not when they cannot.
function lineRule(l, res) {
  const p = getProduct(l.slug);
  const left = returnableQty(l);
  if (left < 1) return { ok: false, why: t('rt.item.none') };
  if (res === 'exchange' && (!p || p.sizes.length < 2)) return { ok: false, why: t('rt.item.onesize') };
  if (res === 'refund' && p && p.policy === 'exchange') return { ok: false, why: t('rt.item.exch') };
  return { ok: true, left };
}
function chosen(o, S) {
  if (S.res === 'exchange') return S.pick != null && lineRule(o.lines[S.pick], 'exchange').ok ? [{ line: S.pick, qty: 1 }] : [];
  return Object.keys(S.items).map(Number).filter((i) => S.items[i] > 0 && o.lines[i] && lineRule(o.lines[i], S.res).ok)
    .map((i) => ({ line: i, qty: Math.min(S.items[i], returnableQty(o.lines[i])) }));
}
function sizeOptions(l) {
  const p = getProduct(l.slug);
  if (!p) return [];
  return p.variants.filter((v) => v.color === l.color && v.size !== l.size).map((v) => ({ sku: v.sku, size: v.size, left: available(v.sku) }));
}

function blockedView(o, kind) {
  const map = {
    none: { ic: 'box', title: t('rt.none.t'), body: t('rt.none.b'), actions: html`<a class="btn btn-primary" href="${href('track')}">${t('rt.none.track')}</a>` },
    notyet: { ic: 'truck', title: t('rt.no.notyet.t'), body: t('rt.no.notyet.b') },
    closed: { ic: 'clock', title: t('rt.no.closed.t'), body: o && o.deliveredAt ? t('rt.no.closed.b', { until: dayOnly(o.deliveredAt + CONFIG.returns.days * 86400000), n: CONFIG.returns.defectDays }) : '' },
    all: { ic: 'check', title: t('rt.no.all.t'), body: t('rt.no.all.b') },
  }[kind];
  const actions = map.actions || html`<a class="btn btn-primary" href="${href('order/' + o.token)}">${t('rt.back')}</a><a class="btn" href="${href('help/contact', { order: o.token })}">${t('rt.no.support')}</a>`;
  return { title: t('rt.title'), cls: 'page-return', html: html`<div class="container narrow"><h1 class="page-title">${t('rt.title')}</h1>${emptyState({ ic: map.ic, title: map.title, body: map.body, actions })}</div>` };
}

function doneView(o, r) {
  const rep = r.replacementSku ? getVariant(r.replacementSku) : null;
  // The sentence follows the state the request is really in. The refund line appears only once the refund request has been sent.
  const msg = r.resolution === 'exchange' ? t('rt.done.exchange') : r.resolution === 'problem' ? t('rt.done.problem')
    : r.state === 'refund_initiated' ? t('rt.done.refund.sent') : r.state === 'booked' ? t('rt.done.refund') : '';
  return {
    title: t('rt.done.' + r.resolution + '.t'), cls: 'page-return',
    html: html`<div class="container narrow rt-done">
      <p class="rt-done-ic" aria-hidden="true">${icon('check')}</p>
      <h1 class="page-title">${t('rt.done.' + r.resolution + '.t')}</h1>
      ${msg ? html`<p class="rt-done-msg">${msg}</p>` : ''}
      <dl class="od-kv">
        <dt>${t('rt.done.ref')}</dt><dd><bdi class="sku">${r.id}</bdi> · ${retKindLabel(r)}</dd>
        <dt>${t('rt.done.now')}</dt><dd>${statusPill(retStateLabel(r), 'wait')}</dd>
        <dt>${t('rt.l.items')}</dt><dd>${r.items.map((it) => html`${t('rt.refund.line', { name: pName(o.lines[it.line]), n: it.qty })}<br>`)}</dd>
        ${rep ? html`<dt>${t('rt.l.size')}</dt><dd><bdi>${sizeLabel(rep.variant.size, lang())}</bdi></dd>` : ''}
        ${r.window ? html`<dt>${t('rt.l.pickup')}</dt><dd>${windowLabel(r.window)} ${exampleTag()}</dd>` : ''}
        ${r.resolution === 'refund' ? html`<dt>${t('rt.refund.total')}</dt><dd>${egp(r.refundP)}</dd>` : ''}
      </dl>
      ${r.resolution === 'refund' ? html`<p class="muted small">${t('rt.refund.after')} ${o.payment.method === 'cod' ? t('rt.refund.how.cod') : t('rt.refund.how.paid')}</p>` : ''}
      ${r.resolution !== 'problem' ? html`<p class="hint">${exampleTag()} ${t('rt.done.prep')}</p>` : html`<p class="muted small">${L(CONFIG.support.reply)}</p>`}
      <div class="row rt-done-actions"><a class="btn btn-primary" href="${href('order/' + o.token)}">${t('rt.back')}</a>
        ${returnWindowOpen(o) && o.lines.some((l) => returnableQty(l) > 0) ? html`<a class="btn" href="${href('return/' + o.token)}">${t('rt.done.another')}</a>` : ''}</div>
    </div>`,
  };
}

const lineArt = (l) => { const p = getProduct(l.slug); return html`<span class="rt-thumb" aria-hidden="true">${p ? garmentSVG(p, l.color, 'front', { decorative: true }) : ''}</span>`; };
const lineText = (l) => { const p = getProduct(l.slug);
  return html`<span class="rt-line-main"><span class="rt-line-brand">${p ? L(p.brandObj.n) : l.brand}</span><span class="rt-line-name">${pName(l)}</span>
    <span class="muted small">${L(COLORS[l.color].n)} · <bdi>${sizeLabel(l.size, lang())}</bdi></span></span>`; };
const sectionErr = (errs, id) => (errs[id] ? html`<p class="error" id="${id}-err">${icon('alert', 'ic-xs')}<span>${errs[id]}</span></p>` : '');

function formView(ctx, o, S) {
  const errs = S.errs;
  const keys = Object.keys(errs);
  const cod = o.payment.method === 'cod';
  const items = chosen(o, S);
  const dist = getDistrict(o.address.district);
  const dq = deliveryQuote(o.address.district);
  const days = [...new Set(dq.windows.map((w) => w.day))];
  const win = dq.windows.find((w) => w.id === S.windowId && w.state === 'open') || null;
  const pickLine = S.res === 'exchange' && S.pick != null ? o.lines[S.pick] : null;
  const sizes = pickLine ? sizeOptions(pickLine) : [];
  const sizeHit = sizes.find((s) => s.sku === S.size && s.left > 0) || null;
  const refundP = S.res === 'refund' ? items.reduce((s, it) => s + lineRefundP(o.lines[it.line], it.qty), 0) : 0;
  const count = items.reduce((s, it) => s + it.qty, 0);
  const canRefundPick = pickLine && lineRule(pickLine, 'refund').ok;

  const resOpts = ['exchange', 'refund', 'problem'].map((k) => html`<label class="radio-row co-method"><input type="radio" name="res" id="rt-res-${k}" value="${k}" ${S.res === k ? 'checked' : ''}>
    <span class="radio-main"><span class="co-method-l">${icon(k === 'exchange' ? 'swap' : k === 'refund' ? 'receipt' : 'alert', 'ic-s')}${t('rt.res.' + k)}</span><span class="muted small">${t('rt.res.' + k + '.d')}</span></span></label>`);

  const itemList = !S.res ? '' : S.res === 'exchange'
    ? html`<fieldset class="rt-sec${errs['rt-items'] ? ' has-error' : ''}" id="rt-items" tabindex="-1"><legend>${t('rt.q.item')}</legend>${sectionErr(errs, 'rt-items')}
        ${o.lines.map((l, i) => { const rule = lineRule(l, 'exchange');
          return html`<label class="radio-row rt-line"><input type="radio" name="pick" id="rt-pick-${i}" value="${i}" ${S.pick === i && rule.ok ? 'checked' : ''} ${rule.ok ? '' : 'disabled'}>
            ${lineArt(l)}${lineText(l)}${rule.ok ? '' : html`<span class="radio-side muted small">${rule.why}</span>`}</label>`; })}
        <p class="hint">${t('rt.item.one')}</p></fieldset>`
    : html`<fieldset class="rt-sec${errs['rt-items'] ? ' has-error' : ''}" id="rt-items" tabindex="-1"><legend>${t('rt.q.items')}</legend>${sectionErr(errs, 'rt-items')}
        ${o.lines.map((l, i) => { const rule = lineRule(l, S.res); const q = rule.ok ? Math.min(S.items[i] || 0, rule.left) : 0;
          return html`<div class="rt-line-row"><label class="radio-row rt-line"><input type="checkbox" id="rt-line-${i}" data-line="${i}" ${q > 0 ? 'checked' : ''} ${rule.ok ? '' : 'disabled'}>
              ${lineArt(l)}${lineText(l)}<span class="radio-side muted small">${rule.ok ? (l.qty > 1 ? t('rt.item.left', { n: rule.left }) : '') : rule.why}</span></label>
            ${rule.ok && q > 0 && rule.left > 1 ? html`<div class="rt-qty"><label for="rt-qty-${i}">${t('rt.item.qty', { name: pName(l) })}</label>
              <select id="rt-qty-${i}" data-qty="${i}">${Array.from({ length: rule.left }, (_, k) => k + 1).map((n) => html`<option value="${n}" ${n === q ? 'selected' : ''}>${n}</option>`)}</select></div>` : ''}</div>`; })}
      </fieldset>`;

  const reasonSec = !S.res ? '' : html`<div class="rt-sec" id="rt-why"><h2 class="rt-h">${t('rt.q.reason')}</h2>
    <div class="field${errs['rt-reason'] ? ' has-error' : ''}"><label for="rt-reason">${t('rt.reason')}</label>
      <select id="rt-reason" name="rt-reason" ${errs['rt-reason'] ? raw('aria-invalid="true" aria-describedby="rt-reason-err"') : ''}>
        <option value="" ${S.reason ? '' : 'selected'}>${t('rt.reason.ph')}</option>
        ${REASONS[S.res].map((k) => html`<option value="${k}" ${S.reason === k ? 'selected' : ''}>${t('rt.rsn.' + k)}</option>`)}
      </select>${sectionErr(errs, 'rt-reason')}</div>
    ${field({ id: 'rt-note', label: t(S.res === 'problem' ? 'rt.note.problem' : 'rt.note'), value: S.note, textarea: true, optional: S.res !== 'problem', hint: t('rt.note.hint'), error: errs['rt-note'], attrs: 'maxlength="400"' })}
  </div>`;

  const sizeSec = !pickLine ? '' : html`<fieldset class="rt-sec${errs['rt-size'] ? ' has-error' : ''}" id="rt-size" tabindex="-1"><legend>${t('rt.q.size')}</legend>${sectionErr(errs, 'rt-size')}
    <p class="muted small">${t('rt.size.cur', { size: sizeLabel(pickLine.size, lang()) })} ${t('rt.size.same')}</p>
    ${sizes.map((s) => html`<label class="radio-row"><input type="radio" name="size" id="rt-size-${s.sku}" value="${s.sku}" ${S.size === s.sku && s.left > 0 ? 'checked' : ''} ${s.left > 0 ? '' : 'disabled'}>
      <span class="radio-main"><bdi>${sizeLabel(s.size, lang())}</bdi></span>
      <span class="radio-side ${s.left > 0 ? 'ok' : 'muted'}">${s.left < 1 ? t('rt.size.out') : s.left <= 2 ? t('rt.size.left', { n: s.left }) : t('rt.size.in')}</span></label>`)}
    ${sizes.some((s) => s.left > 0) ? '' : html`<p class="note note-warn">${icon('alert', 'ic-s')}<span>${t('rt.size.none')} ${canRefundPick ? html`<button type="button" class="btn-text btn-inline" id="rt-to-refund">${t('rt.size.toRefund')}</button>` : ''}</span></p>`}
    ${getProduct(pickLine.slug) && getProduct(pickLine.slug).measured ? html`<details class="rt-mt"><summary>${icon('ruler', 'ic-s')}${t('rt.size.table')}</summary>${measureTable(getProduct(pickLine.slug), sizeHit ? sizeHit.size : pickLine.size)}</details>` : ''}
  </fieldset>`;

  const refundSec = S.res !== 'refund' || !items.length ? '' : html`<section class="rt-sec" aria-labelledby="rt-refund-h"><h2 class="rt-h" id="rt-refund-h">${t('rt.q.refund')}</h2>
    <dl class="kv totals" id="rt-refund" role="status">
      ${items.map((it) => html`<dt>${t('rt.refund.line', { name: pName(o.lines[it.line]), n: it.qty })}</dt><dd>${egp(lineRefundP(o.lines[it.line], it.qty))}</dd>`)}
      <dt class="totals-main">${t('rt.refund.total')}</dt><dd class="totals-main">${egp(refundP)}</dd>
    </dl>
    <p class="muted small">${exampleTag()} ${t('rt.refund.note')} ${t('rt.refund.after')} ${cod ? t('rt.refund.how.cod') : t('rt.refund.how.paid')}</p></section>`;

  const addr = [o.address.building, o.address.street, dist ? L(dist.n) : ''].filter(Boolean).join(sep());
  const winSec = !S.res || S.res === 'problem' ? '' : html`<div class="rt-sec${errs['rt-win'] ? ' has-error' : ''}" id="rt-win" tabindex="-1"><h2 class="rt-h">${t('rt.q.window')}</h2>${sectionErr(errs, 'rt-win')}
    <p class="muted small">${icon('pin', 'ic-xs')} ${t('rt.window.addr', { addr })}</p>
    ${dq.windows.some((w) => w.state === 'open') ? '' : note(t('rt.window.none'), 'warn')}
    ${days.map((day) => html`<fieldset class="co-day"><legend>${dayOnly(day + 'T12:00:00Z')}</legend>
      ${dq.windows.filter((w) => w.day === day).map((w, i) => html`<label class="radio-row"><input type="radio" name="rtwin" id="rt-w-${day}-${i}" value="${w.id}" ${S.windowId === w.id && w.state === 'open' ? 'checked' : ''} ${w.state === 'open' ? '' : 'disabled'}>
        <span class="radio-main">${raw(t('rt.window.range', { from: `<bdi>${w.from}</bdi>`, to: `<bdi>${w.to}</bdi>` }))}</span>
        <span class="radio-side muted">${w.state === 'full' ? t('rt.window.full') : w.state === 'closed' ? t('rt.window.closed') : ''}</span></label>`)}</fieldset>`)}
    <p class="hint">${exampleTag()} ${t('rt.window.free')}</p></div>`;

  let summary = '';
  if (S.res === 'exchange' && pickLine && sizeHit) summary = t('rt.sum.exchange', { name: pName(pickLine), from: sizeLabel(pickLine.size, lang()), to: sizeLabel(sizeHit.size, lang()) });
  else if (S.res === 'refund' && items.length) summary = raw(t('rt.sum.refund', { n: nItems(count), amt: egp(refundP).s }));
  else if (S.res === 'problem' && items.length) summary = t('rt.sum.problem', { n: nItems(count) });

  const review = !S.res ? '' : html`<section class="rt-sec rt-review" aria-labelledby="rt-review-h"><h2 class="rt-h" id="rt-review-h">${t('rt.review')}</h2>
    <div id="rt-summary" role="status">${summary ? html`<p class="rt-sum-line">${summary}</p>${win && S.res !== 'problem' ? html`<p class="small">${raw(t('rt.sum.window', { w: windowLabel(win).s }))} ${exampleTag()}</p>` : ''}` : html`<p class="muted">${t('rt.sum.pending')}</p>`}</div>
    <button type="submit" class="btn btn-primary btn-block" id="rt-submit">${t('rt.submit.' + S.res)}</button>
    <p class="muted small">${t('rt.submit.note.' + S.res)}</p></section>`;

  return {
    title: t('rt.title'), cls: 'page-return',
    html: html`<div class="container narrow rt">
      <a class="link-more rt-back" href="${href('order/' + o.token)}">${icon('back', 'ic-s dir-flip')}${t('rt.back')}</a>
      <h1 class="page-title">${t('rt.title')}</h1>
      <p class="muted">${raw(t('rt.for', { ref: `<bdi class="sku">${o.ref}</bdi>`, when: dayOnly(o.deliveredAt) }))} · ${t('rt.until', { until: dayOnly(o.deliveredAt + CONFIG.returns.days * 86400000) })} ${exampleTag()}</p>
      ${keys.length ? html`<div class="error-summary" id="rt-errsum" role="alert" tabindex="-1"><h2>${t('rt.err.sum')}</h2>
        <ul>${keys.map((k) => html`<li><button type="button" class="btn-text btn-inline" data-focus="${k}">${errs[k]}</button></li>`)}</ul></div>` : ''}
      <form id="rt-form" novalidate>
        <fieldset class="rt-sec${errs['rt-res'] ? ' has-error' : ''}" id="rt-res" tabindex="-1"><legend>${t('rt.q.what')}</legend>${sectionErr(errs, 'rt-res')}${resOpts}</fieldset>
        ${itemList}${sizeSec}${reasonSec}${refundSec}${winSec}${review}
        ${S.res ? '' : html`<button type="submit" class="btn btn-primary" id="rt-submit">${t('rt.submit.none')}</button>`}
      </form>
    </div>`,
    mount(el) {
      if (S.focus) { const id = S.focus; S.focus = null; setTimeout(() => { const f = document.getElementById(id); if (f) f.focus(); }, 0); }
      const clearErr = (k) => { delete S.errs[k]; };
      on(el, 'change', 'input[name="res"]', (e, f) => {
        S.res = f.value; S.reason = REASONS[S.res].includes(S.reason) ? S.reason : ''; S.size = ''; S.errs = {};
        if (S.res === 'exchange' && S.pick == null) { const only = o.lines.map((l, i) => i).filter((i) => lineRule(o.lines[i], 'exchange').ok); if (only.length === 1) S.pick = only[0]; }
        if (S.res !== 'exchange') { const only = o.lines.map((l, i) => i).filter((i) => lineRule(o.lines[i], S.res).ok); if (only.length === 1 && !S.items[only[0]]) S.items[only[0]] = 1; }
        ctx.refresh();
      });
      on(el, 'change', 'input[name="pick"]', (e, f) => { S.pick = Number(f.value); S.size = ''; clearErr('rt-items'); ctx.refresh(); });
      on(el, 'change', 'input[data-line]', (e, f) => { const i = Number(f.dataset.line); S.items[i] = f.checked ? (S.items[i] || 1) : 0; clearErr('rt-items'); ctx.refresh(); });
      on(el, 'change', 'select[data-qty]', (e, f) => { S.items[Number(f.dataset.qty)] = Number(f.value); ctx.refresh(); });
      on(el, 'change', '#rt-reason', (e, f) => { S.reason = f.value; clearErr('rt-reason'); });
      on(el, 'input', '#rt-note', (e, f) => { S.note = f.value; });
      on(el, 'change', 'input[name="size"]', (e, f) => { S.size = f.value; clearErr('rt-size'); ctx.refresh(); });
      on(el, 'change', 'input[name="rtwin"]', (e, f) => { S.windowId = f.value; clearErr('rt-win'); ctx.refresh(); });
      on(el, 'click', '#rt-to-refund', () => { const i = S.pick; S.res = 'refund'; S.items = { [i]: 1 }; S.reason = ''; S.errs = {}; S.focus = 'rt-res-refund'; ctx.refresh(); });
      on(el, 'click', '[data-focus]', (e, b) => {
        const f = document.getElementById(b.dataset.focus);
        if (f) { f.focus(); f.scrollIntoView({ block: 'center' }); }
      });
      on(el, 'submit', '#rt-form', (e) => {
        e.preventDefault();
        if (S.busy) return;
        const noteEl = el.querySelector('#rt-note');
        if (noteEl) S.note = noteEl.value;
        const found = {};
        const list = chosen(o, S);
        if (!S.res) found['rt-res'] = t('rt.err.res');
        else {
          if (!list.length) found['rt-items'] = t('rt.err.item');
          if (S.res === 'exchange' && list.length) {
            const hit = sizeOptions(o.lines[S.pick]).find((s) => s.sku === S.size);
            if (!hit) found['rt-size'] = t('rt.err.size');
            else if (hit.left < 1) { S.size = ''; found['rt-size'] = t('rt.err.replacement'); }
          }
          if (!S.reason) found['rt-reason'] = t('rt.err.reason');
          if (S.res === 'problem' && S.note.trim().length < 4) found['rt-note'] = t('rt.err.note');
          if (S.res !== 'problem') {
            const w = deliveryQuote(o.address.district).windows.find((x) => x.id === S.windowId);
            if (!w) found['rt-win'] = t('rt.err.window');
            else if (w.state !== 'open') { S.windowId = ''; found['rt-win'] = t('rt.err.slot'); }
          }
        }
        const failWith = (errsNow) => { S.errs = errsNow; S.focus = 'rt-errsum'; announce(Object.values(errsNow)[0]); ctx.refresh(); };
        if (Object.keys(found).length) { failWith(found); return; }

        // One action id per attempt: a double click or a retry of the same attempt can never book two requests.
        if (!S.actionId) S.actionId = uid();
        S.busy = true;
        let res;
        try {
          res = startReturn(o.token, {
            items: list, resolution: S.res, replacementSku: S.res === 'exchange' ? S.size : null, windowId: S.res === 'problem' ? null : S.windowId,
            note: [t('rt.rsn.' + S.reason), S.note.trim()].filter(Boolean).join('. '), actionId: S.actionId,
          });
        } finally { S.busy = false; }
        if (res.ok) { delete STATE[o.token]; go('return/' + o.token, { done: res.ret.id }, { replace: true }); return; }
        S.actionId = '';
        if (res.reason === 'replacement') { S.size = ''; failWith({ 'rt-size': t('rt.err.replacement') }); }
        else if (res.reason === 'slot') { S.windowId = ''; failWith({ 'rt-win': t('rt.err.slot') }); }
        else if (res.reason === 'qty') { S.items = {}; S.pick = null; failWith({ 'rt-items': t('rt.err.qty') }); }
        else ctx.refresh(); // order or window: the screen re-renders into the matching explanation
      });
    },
  };
}

export default function (ctx) {
  const o = ctx.parts[1] ? getOrder(ctx.parts[1]) : null;
  if (!o) return blockedView(null, 'none');
  const doneId = ctx.query.get('done');
  const doneRet = doneId ? o.returns.find((r) => r.id === doneId) : null;
  if (doneRet) return doneView(o, doneRet);
  if (o.state !== 'delivered') return blockedView(o, 'notyet');
  if (!returnWindowOpen(o)) return blockedView(o, 'closed');
  if (!o.lines.some((l) => returnableQty(l) > 0)) return blockedView(o, 'all');
  const S = STATE[o.token] || (STATE[o.token] = blank());
  return formView(ctx, o, S);
}
