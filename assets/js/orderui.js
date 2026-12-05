// orderui.js : shared wording for orders, payments, returns and timelines.
// Used by the shopper order page and by the staff workspaces so both describe a state the same way.
import { html, raw, t, L, lang, addStrings, fmtDate, fmtDateTime, egp, icon } from './core.js';
import { getProduct, COLORS, sizeLabel, getBrand } from './data.js';
import { garmentSVG } from './art.js';

addStrings({
  // shopper-facing order state
  'st.payment_pending': ['Waiting for payment', 'مستنيين الدفع'], 'st.payment_checking': ['Checking payment', 'بنتأكد من الدفع'],
  'st.payment_failed': ['Payment didn’t go through', 'الدفع ما تمّش'], 'st.confirmed': ['Order confirmed', 'الطلب اتأكد'],
  'st.packing': ['Getting your order ready', 'بنجهّز طلبك'], 'st.packed': ['Getting your order ready', 'بنجهّز طلبك'],
  'st.dispatched': ['Out for delivery', 'الطلب في الطريق'], 'st.attempted': ['We couldn’t reach you', 'ما عرفناش نوصلّك'],
  'st.delivered': ['Delivered', 'اتسلّم'], 'st.cancelled': ['Cancelled', 'اتلغى'],
  // staff-facing (exact) order state
  'sst.payment_pending': ['Gateway pending', 'الدفع معلّق عند البوابة'], 'sst.payment_checking': ['Payment uncertain', 'الدفع مش مؤكد'],
  'sst.payment_failed': ['Declined', 'مرفوض'], 'sst.confirmed': ['Accepted, to pick', 'مقبول، مستني التجميع'], 'sst.packing': ['Picking', 'بيتجمّع'],
  'sst.packed': ['Packed, to assign', 'متقفّل، مستني مندوب'], 'sst.dispatched': ['Dispatched', 'خرج للتوصيل'], 'sst.attempted': ['Attempt failed', 'محاولة فاشلة'],
  'sst.delivered': ['Delivered', 'اتسلّم'], 'sst.cancelled': ['Cancelled', 'ملغي'],
  // payment status
  'pay.pending': ['Not paid yet', 'لسه ما اتدفعش'], 'pay.checking': ['Being checked with the provider', 'بيتراجع مع مقدم الخدمة'], 'pay.failed': ['Declined', 'اترفض'],
  'pay.paid': ['Paid online', 'مدفوع أونلاين'], 'pay.cod_due': ['Cash due on delivery', 'كاش عند الاستلام'], 'pay.cod_collected': ['Cash collected by rider', 'المندوب استلم الكاش'],
  'pay.cod_reconciled': ['Cash reconciled', 'الكاش اتراجع واتقفل'], 'pay.refund_requested': ['Refund requested from provider', 'طلب الاسترداد اتبعت لمقدم الخدمة'],
  'pay.m.cod': ['Cash on delivery', 'الدفع عند الاستلام'], 'pay.m.card': ['Card (hosted page)', 'كارت (صفحة دفع خارجية)'], 'pay.m.wallet': ['Mobile wallet (hosted page)', 'محفظة موبايل (صفحة دفع خارجية)'],
  // timeline events
  'ev.order_accepted': ['Order accepted', 'الطلب اتقبل'], 'ev.payment_started': ['Payment started on the hosted page', 'الدفع بدأ على صفحة الدفع'],
  'ev.payment_confirmed': ['Payment confirmed by the provider', 'مقدم الخدمة أكّد الدفع'], 'ev.payment_declined': ['Payment declined. Held items were released.', 'الدفع اترفض. القطع المحجوزة اتفكّت.'],
  'ev.payment_uncertain': ['Provider has not confirmed yet. We are checking.', 'مقدم الخدمة لسه ما أكّدش. بنراجع.'], 'ev.picking': ['Picking started at the fulfilment centre', 'التجميع بدأ في المخزن'],
  'ev.packed': ['Packed into one box', 'اتقفّل في كرتونة واحدة'], 'ev.dispatched': ['Handed to our rider', 'اتسلّم للمندوب بتاعنا'], 'ev.delivered': ['Delivered', 'اتسلّم'],
  'ev.cod_collected': ['Cash collected at the door', 'الكاش اتحصّل عند الباب'], 'ev.cod_reconciled': ['Cash reconciled by finance', 'الحسابات راجعت الكاش'],
  'ev.attempt_failed': ['Delivery attempt failed', 'محاولة التوصيل ما نجحتش'], 'ev.rescheduled': ['Delivery window changed', 'معاد التوصيل اتغيّر'], 'ev.cancelled': ['Order cancelled. Items released.', 'الطلب اتلغى. القطع رجعت للمخزون.'],
  'ev.refund_requested': ['Refund request sent to the payment provider', 'طلب الاسترداد اتبعت لمقدم خدمة الدفع'], 'ev.swap_requested': ['Size swap requested', 'طلب تبديل مقاس'],
  'ev.return_requested': ['Return requested', 'طلب استرجاع'], 'ev.problem_reported': ['Problem reported', 'بلاغ بمشكلة'], 'ev.replacement_reserved': ['Replacement reserved with the pickup visit', 'القطعة البديلة اتحجزت مع زيارة الاستلام'],
  'ev.swap_completed': ['Swap done at the door', 'التبديل تم عند الباب'], 'ev.return_collected': ['Return collected', 'المرتجع اتستلم'], 'ev.return_inspected': ['Returned item checked at the fulfilment centre', 'القطعة المرتجعة اتفحصت في المخزن'],
  'ev.refund_initiated': ['Refund request sent to the payment provider', 'طلب الاسترداد اتبعت لمقدم خدمة الدفع'], 'ev.refund_completed': ['Refund confirmed by the provider', 'مقدم الخدمة أكّد الاسترداد'],
  'ev.return_closed': ['Request closed', 'الطلب اتقفل'], 'ev.case_opened': ['Support case opened', 'اتفتح بلاغ دعم'],
  'by.system': ['System', 'النظام'], 'by.shopper': ['Shopper', 'العميل'], 'by.fc': ['Fulfilment centre', 'المخزن'], 'by.dispatch': ['Dispatch', 'التوصيل'], 'by.support': ['Support', 'الدعم'], 'by.finance': ['Finance', 'الحسابات'], 'by.demo': ['Preview control', 'تحكم المعاينة'],
  // return and swap state
  'rs.booked': ['Pickup booked', 'الاستلام اتحجز'], 'rs.collected': ['Collected', 'اتستلم'], 'rs.checked': ['Checked', 'اتفحص'], 'rs.closed': ['Closed', 'اتقفل'],
  'rs.refund_initiated': ['Refund initiated', 'الاسترداد بدأ'], 'rs.refund_completed': ['Refund completed', 'الاسترداد تم'], 'rs.review': ['With support for review', 'عند الدعم للمراجعة'],
  'rs.swapped': ['Swapped', 'اتبدّل'], 'rr.exchange': ['Size swap', 'تبديل مقاس'], 'rr.refund': ['Return for refund', 'استرجاع واسترداد'], 'rr.problem': ['Problem report', 'بلاغ مشكلة'],
  'ou.window': ['{day}, {from} to {to}', '{day}، من {from} لـ{to}'], 'ou.qty': ['Qty {n}', 'الكمية {n}'], 'ou.refunded': ['Refunded so far', 'اللي اترد لحد دلوقتي'],
  'ou.due': ['Due at the door', 'المطلوب عند الباب'], 'ou.paid': ['Paid', 'المدفوع'], 'ou.total': ['Order total', 'إجمالي الطلب'], 'ou.returned': ['{n} returned', '{n} مرتجع'], 'ou.inreturn': ['{n} in a return', '{n} في طلب استرجاع'],
});

export const stateLabel = (o, staff = false) => t((staff ? 'sst.' : 'st.') + o.state);
export const payLabel = (o) => t('pay.' + o.payment.status);
export const payMethod = (o) => t('pay.m.' + o.payment.method);
export const eventLabel = (e) => t('ev.' + e.code);
export const byLabel = (e) => t('by.' + (e.by || 'system'));
export const retStateLabel = (r) => t(r.resolution === 'exchange' && r.state === 'collected' ? 'rs.swapped' : 'rs.' + r.state);
export const retKindLabel = (r) => t('rr.' + r.resolution);
// "Sat 6 Dec, 14:00 to 18:00" with the clock times kept left-to-right inside Arabic text.
export function windowText(w) {
  if (!w) return '';
  return t('ou.window', { day: fmtDate(w.day + 'T12:00:00Z'), from: w.from, to: w.to });
}
export const windowLabel = (w) => (w ? raw(t('ou.window', { day: fmtDate(w.day + 'T12:00:00Z'), from: `<bdi>${w.from}</bdi>`, to: `<bdi>${w.to}</bdi>` })) : '');
// One stored order line as a compact row: thumbnail, brand, name, colour, size, quantity and line total.
export function orderLine(l, opts = {}) {
  const p = getProduct(l.slug);
  const b = getBrand(l.brand);
  return html`<div class="oline">
    <span class="oline-thumb">${p ? garmentSVG(p, l.color, 'front', { decorative: true }) : ''}</span>
    <div class="oline-main">
      <p class="oline-brand">${b ? L(b.n) : l.brand}</p>
      <p class="oline-name">${p ? L(p.name) : l.slug}</p>
      <p class="oline-meta">${L(COLORS[l.color].n)} · ${sizeLabel(l.size, lang())} · ${t('ou.qty', { n: l.qty })}${opts.sku ? html` · <bdi class="sku">${l.sku}</bdi>` : ''}</p>
      ${l.returnedQty ? html`<p class="oline-flag">${t('ou.returned', { n: l.returnedQty })}</p>` : ''}${l.pendingQty ? html`<p class="oline-flag">${t('ou.inreturn', { n: l.pendingQty })}</p>` : ''}
      ${opts.extra || ''}
    </div>
    <div class="oline-price">${egp(l.unitP * l.qty)}${l.discP ? html`<br><span class="muted small">${egp(-l.discP)}</span>` : ''}</div>
  </div>`;
}
// "Paid" only once money has really been taken; "Due at the door" only while a cash order is still coming.
const totalLabel = (o) => (['paid', 'cod_collected', 'cod_reconciled', 'refund_requested'].includes(o.payment.status) ? 'ou.paid'
  : o.payment.status === 'cod_due' && o.state !== 'cancelled' ? 'ou.due' : 'ou.total');
// Money summary of a stored order. Historical totals are read from the order, never recalculated.
export function orderTotals(o) {
  return html`<dl class="kv totals">
    <dt>${t('c.subtotal')}</dt><dd>${egp(o.subtotalP)}</dd>
    ${o.discountP ? html`<dt>${t('c.discount')}${o.promo ? html` <bdi class="sku">${o.promo}</bdi>` : ''}</dt><dd>${egp(-o.discountP)}</dd>` : ''}
    <dt>${t('c.delivery')}</dt><dd>${egp(o.deliveryP || 0)}</dd>
    <dt class="totals-main">${t(totalLabel(o))}</dt><dd class="totals-main">${egp(o.totalP)}</dd>
    ${o.payment.refundedP ? html`<dt>${t('ou.refunded')}</dt><dd>${egp(o.payment.refundedP)}</dd>` : ''}
  </dl>`;
}
export function timeline(o, opts = {}) {
  const list = [...o.events].reverse();
  return html`<ol class="timeline">${list.map((e, i) => html`<li class="${i === 0 ? 'is-latest' : ''}">
    <span class="tl-dot" aria-hidden="true"></span>
    <div><p class="tl-what">${eventLabel(e)}${e.reason ? html` <span class="muted">(${e.reason})</span>` : ''}${e.ret ? html` <bdi class="sku">${e.ret}</bdi>` : ''}${e.caseId ? html` <bdi class="sku">${e.caseId}</bdi>` : ''}</p>
      <p class="tl-when">${fmtDateTime(e.at)}${opts.staff ? html` · ${byLabel(e)}` : ''}</p></div></li>`)}</ol>`;
}
export const statusPill = (text, kind = '') => html`<span class="pill ${kind ? 'pill-' + kind : ''}">${text}</span>`;
export const stateKind = (o) => (['delivered'].includes(o.state) ? 'ok' : ['payment_failed', 'attempted', 'cancelled'].includes(o.state) ? 'warn' : ['payment_pending', 'payment_checking'].includes(o.state) ? 'wait' : '');
export { icon };
