// pages/order.js : the order page (status, next step, changes, receipt, returns) and order tracking.
// Every state shown here is read from the stored order. The preview controls stand in for the fulfilment centre, the rider and the payment provider.
import { html, raw, t, L, lang, addStrings, href, go, on, icon, store, toast, announce, openDialog, egp, fmtDate, fmtDateTime } from '../core.js';
import { SITE, CONFIG, GOVS, getDistrict, getProduct, getVariant, sizeLabel, COLORS } from '../data.js';
import { getOrder, orders, bagCount, deliveryQuote, resolvePayment, advanceOrder, failDelivery, reschedule, canCancel, cancelOrder, returnWindowOpen, advanceReturn, returnableQty } from '../shop.js';
import { emptyState, note, exampleTag, field, normPhone, maskPhone } from '../ui.js';
import { stateLabel, payLabel, payMethod, retStateLabel, retKindLabel, windowLabel, orderLine, orderTotals, timeline, statusPill, stateKind } from '../orderui.js';

addStrings({
  'od.title': ['Order {ref}', 'الطلب {ref}'], 'od.thanks': ['Thank you, {name}. Your order is confirmed.', 'شكراً يا {name}. طلبك اتأكد.'],
  'od.thanks.b': ['Your reference is {ref}. Keep this page to follow the order, change the window or ask for help.', 'رقم طلبك {ref}. خلّي الصفحة دي معاك عشان تتابع الطلب أو تغيّر المعاد أو تطلب مساعدة.'],
  'od.placed': ['Placed {when}', 'اتطلب {when}'], 'od.status': ['Status', 'الحالة'], 'od.next.h': ['What happens next', 'الخطوة الجاية'],
  'od.n.payment_pending': ['This order is not confirmed yet. Finish the payment to confirm it. Your items are held while you pay.', 'الطلب ده لسه ما اتأكدش. كمّل الدفع عشان يتأكد. القطع محجوزة لك وإنت بتدفع.'],
  'od.n.payment_checking': ['We’re checking your payment. Please don’t pay again yet.', 'بنتأكد من الدفع. ما تدفعش تاني دلوقتي.'],
  'od.n.payment_checking.b': ['The provider has not given a clear answer yet. We confirm the order or release it as soon as they do, and we will not ask you to pay twice for it.', 'مقدم الخدمة لسه ما ردّش رد واضح. أول ما يرد هنأكّد الطلب أو نلغيه، ومش هنطلب منك تدفع مرتين.'],
  'od.n.payment_failed': ['The payment didn’t go through, so this order was not placed. Nothing was charged and the items are back on sale.', 'الدفع ما تمّش، فالطلب ده ما اتسجّلش. ما اتخصمش أي مبلغ والقطع رجعت للبيع.'],
  'od.n.payment_failed.bag': ['Your items are still in your bag.', 'القطع لسه في شنطتك.'],
  'od.n.confirmed': ['We’ll pack your order and bring it in your window. You can still change the window or cancel.', 'هنجهّز طلبك ونوصّله في المعاد اللي اخترته. لسه تقدر تغيّر المعاد أو تلغي.'],
  'od.n.packing': ['We’re getting your order ready at the fulfilment centre. You can still change the window.', 'بنجهّز طلبك في المخزن. لسه تقدر تغيّر المعاد.'],
  'od.n.dispatched': ['Our rider has your box and will arrive in your window. Please keep your phone on.', 'الكرتونة مع المندوب بتاعنا وهيوصل في المعاد. يا ريت الموبايل يفضل مفتوح.'],
  'od.n.attempted': ['We came but couldn’t reach you. Choose a new window and we’ll come again.', 'جينا وما عرفناش نوصلّك. اختار معاد جديد وهنيجي تاني.'],
  'od.n.delivered': ['Delivered {when}. You can swap a size or return until {until}.', 'اتسلّم {when}. تقدر تبدّل مقاس أو ترجّع لحد {until}.'],
  'od.n.delivered.closed': ['Delivered {when}. The swap and return window closed on {until}.', 'اتسلّم {when}. مدة التبديل والاسترجاع خلصت يوم {until}.'],
  'od.n.cancelled': ['This order was cancelled and the items were released.', 'الطلب ده اتلغى والقطع رجعت للمخزون.'],
  'od.n.cancelled.paid': ['A refund request for {total} was sent to your payment provider.', 'طلب استرداد {total} اتبعت لمقدم خدمة الدفع.'],
  'od.cod': ['Please have {total} ready in cash for the rider.', 'يا ريت تجهّز {total} كاش للمندوب.'],
  // actions
  'od.s.actions': ['Manage this order', 'إدارة الطلب'], 'od.a.pay': ['Continue to payment', 'كمّل للدفع'], 'od.a.refresh': ['Check again', 'راجع تاني'],
  'od.a.retry': ['Try the payment again', 'جرّب الدفع تاني'], 'od.a.shop': ['Back to the shop', 'ارجع للمحل'],
  'od.a.resched': ['Change delivery window', 'غيّر معاد التوصيل'], 'od.a.cancel': ['Cancel order', 'الغي الطلب'], 'od.a.receipt': ['View receipt', 'شوف الإيصال'],
  'od.a.help': ['Get help with this order', 'محتاج مساعدة في الطلب ده'], 'od.a.return': ['Swap a size or return', 'بدّل مقاس أو رجّع'], 'od.a.track': ['All orders on this device', 'كل الطلبات على الجهاز ده'],
  'od.why.cancel': ['Packing has started, so this order can no longer be cancelled here. Contact support and we will help.', 'التجهيز بدأ، فالطلب ما ينفعش يتلغي من هنا. كلّم الدعم وهنساعدك.'],
  'od.why.resched': ['The box is already with our rider, so the window can no longer be changed here.', 'الكرتونة بقت مع المندوب، فالمعاد ما ينفعش يتغيّر من هنا.'],
  'od.why.return': ['Swaps and returns open once the order is delivered.', 'التبديل والاسترجاع بيتفتحوا بعد ما الطلب يتسلّم.'],
  'od.why.returnAll': ['Every item in this order is already in a swap or return.', 'كل قطع الطلب ده داخلة في تبديل أو استرجاع بالفعل.'],
  'od.refreshed': ['Still checking. Nothing has changed yet.', 'لسه بنتأكد. مفيش جديد لحد دلوقتي.'],
  'od.cancel.t': ['Cancel this order?', 'تلغي الطلب ده؟'], 'od.cancel.b': ['The items go back on sale straight away. This cannot be undone.', 'القطع هترجع للبيع على طول. الخطوة دي ما ينفعش ترجع فيها.'],
  'od.cancel.b.paid': ['We will send a refund request for {total} to your payment provider.', 'هنبعت طلب استرداد {total} لمقدم خدمة الدفع.'],
  'od.cancel.yes': ['Yes, cancel the order', 'أيوه، الغي الطلب'], 'od.cancel.no': ['Keep the order', 'خلّي الطلب'], 'od.cancel.done': ['Order cancelled.', 'الطلب اتلغى.'],
  'od.cancel.late': ['This order can no longer be cancelled here.', 'الطلب ده ما بقاش ينفع يتلغي من هنا.'],
  'od.rs.t': ['Choose a new delivery window', 'اختار معاد توصيل جديد'], 'od.rs.cur': ['Current window: {w}', 'المعاد الحالي: {w}'], 'od.rs.save': ['Save new window', 'احفظ المعاد الجديد'],
  'od.rs.done': ['Delivery window changed.', 'معاد التوصيل اتغيّر.'], 'od.rs.pick': ['Choose a window first.', 'اختار معاد الأول.'],
  'od.rs.gone': ['That delivery window just filled up. Choose another time.', 'معاد التوصيل ده اتملّى. اختار معاد تاني.'],
  'od.rs.none': ['There is no open window right now. Try again later or contact support.', 'مفيش معاد متاح دلوقتي. جرّب بعد شوية أو كلّم الدعم.'],
  'od.rs.full': ['Full', 'اتملّى'], 'od.rs.closed': ['Closed', 'اتقفل'], 'od.rs.range': ['{from} to {to}', 'من {from} لـ{to}'], 'od.rs.free': ['Changing the window is free.', 'تغيير المعاد من غير رسوم.'],
  // sections
  'od.s.delivery': ['Delivery', 'التوصيل'], 'od.s.window': ['Window', 'المعاد'], 'od.s.to': ['Address', 'العنوان'], 'od.s.contact': ['Contact', 'التواصل'], 'od.s.payment': ['Payment', 'الدفع'],
  'od.s.items': ['Items', 'القطع'], 'od.s.timeline': ['Order history', 'سجل الطلب'], 'od.s.returns': ['Swaps and returns', 'التبديل والاسترجاع'], 'od.s.method': ['Method', 'الطريقة'],
  'od.onebox': ['{n} brands in one box, one delivery', '{n} براندات في كرتونة واحدة وتوصيلة واحدة'], 'od.onebox1': ['One box, one delivery', 'كرتونة واحدة وتوصيلة واحدة'],
  // returns on the order page
  'od.r.pickup': ['Pickup: {w}', 'الاستلام: {w}'], 'od.r.refund': ['Refund amount: {amt}', 'مبلغ الاسترداد: {amt}'], 'od.r.replacement': ['Replacement: {name}, {size}', 'البديل: {name}، {size}'],
  'od.r.item': ['{name}, {size}, quantity {n}', '{name}، {size}، الكمية {n}'], 'od.r.note': ['Your note: {text}', 'ملاحظتك: {text}'],
  'od.r.m.exchange.booked': ['Your replacement is reserved. We’ll collect the original at the same visit.', 'حجزنا المقاس البديل. هنستلم القطعة الأصلية في نفس الزيارة.'],
  'od.r.m.exchange.collected': ['Swap done at the door. You have the new size and we have the original.', 'التبديل تم عند الباب. المقاس الجديد معاك والقطعة الأصلية معانا.'],
  'od.r.m.exchange.checked': ['We checked the item you gave back.', 'فحصنا القطعة اللي رجّعتها.'], 'od.r.m.exchange.closed': ['This swap is complete.', 'التبديل ده خلص.'],
  'od.r.m.refund.booked': ['Pickup is booked. The refund starts after we collect and check the item.', 'الاستلام اتحجز. الاسترداد بيبدأ بعد ما نستلم القطعة ونفحصها.'],
  'od.r.m.refund.collected': ['We collected the item. It is on its way to be checked.', 'استلمنا القطعة وهي في الطريق للفحص.'],
  'od.r.m.refund.checked': ['The item passed the check. The refund request is the next step.', 'القطعة عدّت الفحص. الخطوة الجاية طلب الاسترداد.'],
  'od.r.m.refund.refund_initiated': ['We’ve sent the refund request to your payment provider.', 'بعتنا طلب استرداد المبلغ لمقدم خدمة الدفع.'],
  'od.r.m.refund.refund_completed': ['The provider confirmed the refund of {amt}.', 'مقدم الخدمة أكّد استرداد {amt}.'],
  'od.r.m.problem.review': ['Support is reviewing your report.', 'الدعم بيراجع البلاغ بتاعك.'], 'od.r.m.problem.closed': ['This report is closed.', 'البلاغ ده اتقفل.'],
  'od.r.cod': ['For cash orders the refund method is agreed with support.', 'في طلبات الكاش طريقة الاسترداد بتتحدد مع الدعم.'],
  // receipt
  'od.rc.t': ['Receipt', 'الإيصال'], 'od.rc.example': ['Example receipt from the preview. Tax details are still to be agreed with finance.', 'إيصال كمثال من المعاينة. تفاصيل الضريبة لسه هتتحدد مع الحسابات.'],
  'od.rc.print': ['Print', 'اطبع'], 'od.rc.for': ['For', 'باسم'], 'od.rc.date': ['Date', 'التاريخ'], 'od.rc.item': ['Item', 'القطعة'], 'od.rc.qty': ['Qty', 'الكمية'], 'od.rc.amount': ['Amount', 'المبلغ'],
  'od.rc.sold': ['Sold by Khayt on behalf of the brands listed.', 'البيع من خيط لحساب البراندات المذكورة.'],
  // preview controls
  'od.demo.h': ['Preview controls', 'تحكم المعاينة'],
  'od.demo.note': ['On the real site these steps come from the fulfilment centre, the rider and the payment provider. Here you move them yourself. The staff workspaces do the same job.', 'في الموقع الحقيقي الخطوات دي بتيجي من المخزن والمندوب ومقدم خدمة الدفع. هنا إنت اللي بتحرّكها. شاشات الموظفين بتعمل نفس الشغل.'],
  'od.demo.paid': ['Provider confirms the payment', 'مقدم الخدمة يأكّد الدفع'], 'od.demo.declined': ['Provider declines the payment', 'مقدم الخدمة يرفض الدفع'],
  'od.demo.next': ['Move order to: {state}', 'انقل الطلب لـ: {state}'], 'od.demo.fail': ['Delivery attempt fails', 'محاولة التوصيل تفشل'], 'od.demo.ret': ['Move {id} to: {state}', 'انقل {id} لـ: {state}'],
  'od.demo.staff': ['Open the staff workspaces', 'افتح شاشات الموظفين'], 'od.demo.none': ['Nothing to move for this order right now.', 'مفيش حاجة تتحرك في الطلب ده دلوقتي.'],
  'od.demo.moved': ['Order is now: {state}', 'الطلب بقى: {state}'], 'od.demo.retMoved': ['{id} is now: {state}', '{id} بقى: {state}'],
  // not found
  'od.none.t': ['We can’t find that order on this device', 'مش لاقيين الطلب ده على الجهاز ده'],
  'od.none.b': ['In this preview, orders are kept only in the browser that placed them.', 'في المعاينة دي الطلبات بتتحفظ بس في المتصفح اللي اتطلبت منه.'],
  // tracking
  'tk.title': ['Track an order', 'تتبّع طلب'], 'tk.device': ['Orders on this device', 'الطلبات على الجهاز ده'], 'tk.none': ['No orders have been placed from this device yet.', 'لسه ما اتطلبش أي طلب من الجهاز ده.'],
  'tk.find.h': ['Find an order', 'دوّر على طلب'], 'tk.find.b': ['Enter the order reference and the mobile number used at checkout. We need both, so nobody can open your order with the reference alone.', 'اكتب رقم الطلب ورقم الموبايل اللي اتكتب وقت الطلب. محتاجين الاتنين، عشان ما حدش يفتح طلبك برقم الطلب لوحده.'],
  'tk.ref': ['Order reference', 'رقم الطلب'], 'tk.ref.hint': ['It looks like KH-12345.', 'شكله كده KH-12345.'], 'tk.phone': ['Mobile number', 'رقم الموبايل'], 'tk.find': ['Find order', 'دوّر على الطلب'],
  'tk.err.ref': ['Enter the order reference, for example KH-12345.', 'اكتب رقم الطلب، مثلاً KH-12345.'],
  'tk.err.none': ['We can’t find an order with that reference and mobile number. Check both and try again.', 'مش لاقيين طلب بالرقم والموبايل دول. راجع الاتنين وجرّب تاني.'],
  'tk.err.sum': ['Check these and try again', 'راجع دول وجرّب تاني'],
  'tk.preview': ['In this preview, lookup only finds orders placed in this browser.', 'في المعاينة دي البحث بيلاقي بس الطلبات اللي اتعملت من المتصفح ده.'],
  'tk.view': ['View order', 'شوف الطلب'], 'tk.viewN': ['View order {ref}', 'شوف الطلب {ref}'], 'tk.shop': ['Go to the shop', 'روح للمحل'], 'tk.total': ['Total {total}', 'الإجمالي {total}'],
});

const NEXT = { confirmed: 'packing', packing: 'packed', packed: 'dispatched', dispatched: 'delivered', attempted: 'dispatched' };
const RNEXT = {
  exchange: { booked: 'collected', collected: 'checked', checked: 'closed' },
  refund: { booked: 'collected', collected: 'checked', checked: 'refund_initiated', refund_initiated: 'refund_completed' },
  problem: { review: 'closed' },
};
const sep = () => (lang() === 'ar' ? '، ' : ', ');
const canReschedule = (o) => ['confirmed', 'packing', 'packed', 'attempted'].includes(o.state);
const untilTs = (o) => o.deliveredAt + CONFIG.returns.days * 86400000;
const dayOnly = (ts) => fmtDate(ts, { weekday: 'long', day: 'numeric', month: 'long' });
const retNextLabel = (r, next) => t(r.resolution === 'exchange' && next === 'collected' ? 'rs.swapped' : 'rs.' + next);
const find = { ref: '', phone: '', errs: {} };

/* ---------------- dialogs: change window, cancel, receipt ---------------- */
function openResched(token, ctx) {
  const o = getOrder(token);
  if (!o) return;
  const dq = deliveryQuote(o.address.district);
  const days = [...new Set(dq.windows.map((w) => w.day))];
  const anyOpen = dq.windows.some((w) => w.state === 'open' && w.id !== o.window.id);
  const body = html`<p>${raw(t('od.rs.cur', { w: windowLabel(o.window).s }))}</p>
    ${anyOpen ? '' : note(t('od.rs.none'), 'warn')}
    <form id="rs-form" novalidate><div id="rs-err" role="alert"></div>
      ${days.map((day) => html`<fieldset class="co-day"><legend>${dayOnly(day + 'T12:00:00Z')}</legend>
        ${dq.windows.filter((w) => w.day === day).map((w, i) => {
          const cur = w.id === o.window.id;
          return html`<label class="radio-row"><input type="radio" name="rs" id="rs-${day}-${i}" value="${w.id}" ${w.state !== 'open' || cur ? 'disabled' : ''}>
            <span class="radio-main">${raw(t('od.rs.range', { from: `<bdi>${w.from}</bdi>`, to: `<bdi>${w.to}</bdi>` }))}</span>
            <span class="radio-side muted">${cur ? t('c.selected') : w.state === 'full' ? t('od.rs.full') : w.state === 'closed' ? t('od.rs.closed') : ''}</span></label>`;
        })}</fieldset>`)}
    </form>
    <p class="hint">${exampleTag()} ${t('od.rs.free')}</p>`;
  openDialog({
    title: t('od.rs.t'), body, id: 'rs-dialog',
    footer: html`<button type="submit" form="rs-form" class="btn btn-primary" id="rs-save">${t('od.rs.save')}</button><button type="button" class="btn" data-close="1">${t('c.cancel')}</button>`,
    onMount(panel, close) {
      const errBox = panel.querySelector('#rs-err');
      const showErr = (msg) => { errBox.innerHTML = html`<p class="error">${icon('alert', 'ic-xs')}<span>${msg}</span></p>`.s; };
      panel.querySelector('#rs-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const sel = panel.querySelector('input[name="rs"]:checked');
        if (!sel) { showErr(t('od.rs.pick')); return; }
        const now = getOrder(token);
        if (!now || !canReschedule(now)) { close(); ctx.refresh(); return; }
        const fresh = deliveryQuote(now.address.district).windows.find((w) => w.id === sel.value);
        if (!fresh || fresh.state !== 'open') { sel.checked = false; sel.disabled = true; showErr(t('od.rs.gone')); return; }
        reschedule(token, sel.value, 'shopper');
        close();
        toast(t('od.rs.done')); announce(t('od.rs.done'));
        ctx.refresh();
      });
    },
  });
}
function openCancel(token, ctx) {
  const o = getOrder(token);
  if (!o) return;
  openDialog({
    title: t('od.cancel.t'), id: 'cancel-dialog',
    body: html`<p>${t('od.cancel.b')}</p>${o.payment.status === 'paid' ? html`<p>${raw(t('od.cancel.b.paid', { total: egp(o.totalP).s }))}</p>` : ''}`,
    footer: html`<button type="button" class="btn btn-primary" id="cancel-yes">${t('od.cancel.yes')}</button><button type="button" class="btn" data-close="1" data-autofocus>${t('od.cancel.no')}</button>`,
    onMount(panel, close) {
      panel.querySelector('#cancel-yes').addEventListener('click', () => {
        const now = getOrder(token);
        if (!now || !canCancel(now)) { close(); toast(t('od.cancel.late')); ctx.refresh(); return; }
        cancelOrder(token, 'shopper');
        close();
        toast(t('od.cancel.done')); announce(t('od.cancel.done'));
        ctx.refresh();
      });
    },
  });
}
function openReceipt(token) {
  const o = getOrder(token);
  if (!o) return;
  const body = html`<div class="rc">
    <p class="rc-brand">${L(SITE.name)}</p>
    <dl class="kv">
      <dt>${t('tk.ref')}</dt><dd><bdi class="sku">${o.ref}</bdi></dd>
      <dt>${t('od.rc.date')}</dt><dd>${fmtDateTime(o.createdAt)}</dd>
      <dt>${t('od.rc.for')}</dt><dd>${o.contact.name}</dd>
      <dt>${t('od.s.method')}</dt><dd>${payMethod(o)}</dd>
      <dt>${t('od.s.payment')}</dt><dd>${payLabel(o)}</dd>
    </dl>
    <div class="table-wrap"><table class="mtable rc-table">
      <thead><tr><th scope="col">${t('od.rc.item')}</th><th scope="col">${t('od.rc.qty')}</th><th scope="col">${t('od.rc.amount')}</th></tr></thead>
      <tbody>${o.lines.map((l) => { const p = getProduct(l.slug);
        return html`<tr><th scope="row">${p ? L(p.brandObj.n) : l.brand} · ${p ? L(p.name) : l.slug}<br><span class="muted small">${L(COLORS[l.color].n)} · <bdi>${sizeLabel(l.size, lang())}</bdi></span></th><td>${l.qty}</td><td>${egp(l.unitP * l.qty)}</td></tr>`; })}</tbody>
    </table></div>
    ${orderTotals(o)}
    <p class="muted small">${t('od.rc.sold')}</p>
    <p class="hint">${exampleTag()} ${t('od.rc.example')}</p></div>`;
  openDialog({
    title: `${t('od.rc.t')} ${o.ref}`, body, id: 'rc-dialog', wide: true,
    footer: html`<button type="button" class="btn btn-primary" id="rc-print">${icon('receipt', 'ic-s')}${t('od.rc.print')}</button><button type="button" class="btn" data-close="1">${t('c.close')}</button>`,
    onMount(panel) { panel.querySelector('#rc-print').addEventListener('click', () => window.print()); },
  });
}

/* ---------------- order page ---------------- */
function orderPage(ctx) {
  const o = ctx.parts[1] ? getOrder(ctx.parts[1]) : null;
  if (!o) {
    return { title: t('tk.title'), cls: 'page-order', html: html`<div class="container narrow">${emptyState({ top: true, ic: 'box', title: t('od.none.t'), body: t('od.none.b'),
      actions: html`<a class="btn btn-primary" href="${href('track')}">${t('nav.track')}</a><a class="btn" href="${href('shop')}">${t('tk.shop')}</a>` })}</div>` };
  }
  const st = o.state;
  const placed = ctx.query.get('placed') === '1' && st === 'confirmed';
  const cod = o.payment.method === 'cod';
  const dist = getDistrict(o.address.district);
  const gov = dist ? GOVS.find((g) => g.id === dist.gov) : null;
  const brandsN = new Set(o.lines.map((l) => l.brand)).size;
  const retOpen = st === 'delivered' && returnWindowOpen(o);
  const anyReturnable = o.lines.some((l) => returnableQty(l) > 0);
  const active = ['confirmed', 'packing', 'packed', 'dispatched', 'attempted'].includes(st);
  const accepted = active || st === 'delivered' || st === 'cancelled';
  const firstName = String(o.contact.name || '').trim().split(/\s+/)[0] || '';

  let nextText;
  if (st === 'delivered') nextText = t(retOpen ? 'od.n.delivered' : 'od.n.delivered.closed', { when: dayOnly(o.deliveredAt), until: dayOnly(untilTs(o)) });
  else nextText = t('od.n.' + (st === 'packed' ? 'packing' : st));

  const primary = st === 'payment_pending' ? html`<a class="btn btn-primary" id="od-pay" href="${href('pay/' + o.token)}">${icon('lock', 'ic-s')}${t('od.a.pay')}</a>`
    : st === 'payment_checking' ? html`<button type="button" class="btn" id="od-refresh">${icon('reset', 'ic-s')}${t('od.a.refresh')}</button>`
    : st === 'payment_failed' ? (bagCount() ? html`<a class="btn btn-primary" id="od-retry" href="${href('checkout', { step: 'pay' })}">${t('od.a.retry')}</a>` : html`<a class="btn" href="${href('shop')}">${t('od.a.shop')}</a>`)
    : st === 'attempted' ? html`<button type="button" class="btn btn-primary" id="od-resched-main" data-act="resched">${icon('clock', 'ic-s')}${t('od.a.resched')}</button>`
    : retOpen && anyReturnable ? html`<a class="btn btn-primary" id="od-return-main" href="${href('return/' + o.token)}">${icon('swap', 'ic-s')}${t('od.a.return')}</a>` : '';

  const nextBox = html`<section class="od-next is-${stateKind(o) || 'plain'}" aria-labelledby="od-next-h">
    <p class="kicker">${t('od.status')}</p>
    <h2 class="od-state" id="od-next-h">${stateLabel(o)}</h2>
    <p class="od-next-text">${nextText}</p>
    ${st === 'payment_checking' ? html`<p class="muted">${t('od.n.payment_checking.b')}</p>` : ''}
    ${st === 'payment_failed' && bagCount() ? html`<p class="muted">${t('od.n.payment_failed.bag')}</p>` : ''}
    ${st === 'cancelled' && o.payment.status === 'refund_requested' ? html`<p>${raw(t('od.n.cancelled.paid', { total: egp(o.totalP).s }))}</p>` : ''}
    ${active ? html`<p class="od-window">${icon('clock', 'ic-s')}<span>${windowLabel(o.window)} ${exampleTag()}</span></p>` : ''}
    ${active && cod ? html`<p class="od-window">${icon('receipt', 'ic-s')}<span>${raw(t('od.cod', { total: egp(o.totalP).s }))}</span></p>` : ''}
    ${primary ? html`<div class="od-next-actions">${primary}</div>` : ''}
  </section>`;

  const retCard = (r) => {
    const rep = r.replacementSku ? getVariant(r.replacementSku) : null;
    const done = ['closed', 'refund_completed'].includes(r.state) || (r.resolution === 'exchange' && r.state !== 'booked');
    return html`<li class="od-ret" id="ret-${r.id}">
      <div class="od-ret-head"><p class="od-ret-kind">${retKindLabel(r)} <bdi class="sku">${r.id}</bdi></p>${statusPill(retStateLabel(r), done ? 'ok' : 'wait')}</div>
      <p>${raw(t(`od.r.m.${r.resolution}.${r.state}`, { amt: egp(r.refundP).s }))}</p>
      <ul class="bullets">${r.items.map((it) => { const l = o.lines[it.line]; const p = getProduct(l.slug);
        return html`<li>${t('od.r.item', { name: p ? L(p.name) : l.slug, size: sizeLabel(l.size, lang()), n: it.qty })}</li>`; })}</ul>
      ${rep ? html`<p class="small">${t('od.r.replacement', { name: L(rep.product.name), size: sizeLabel(rep.variant.size, lang()) })}</p>` : ''}
      ${r.window ? html`<p class="small">${raw(t('od.r.pickup', { w: windowLabel(r.window).s }))} ${exampleTag()}</p>` : ''}
      ${r.resolution === 'refund' ? html`<p class="small">${raw(t('od.r.refund', { amt: egp(r.refundP).s }))}</p>` : ''}
      ${r.resolution === 'refund' && cod ? html`<p class="muted small">${exampleTag()} ${t('od.r.cod')}</p>` : ''}
      ${r.note ? html`<p class="muted small">${t('od.r.note', { text: r.note })}</p>` : ''}
    </li>`;
  };

  const manage = html`<section class="od-box" aria-labelledby="od-manage-h"><h2 class="h-small" id="od-manage-h">${t('od.s.actions')}</h2>
    <ul class="od-actions">
      ${canReschedule(o) ? html`<li><button type="button" class="btn btn-block" id="od-resched" data-act="resched">${icon('clock', 'ic-s')}${t('od.a.resched')}</button></li>` : st === 'dispatched' ? html`<li class="od-why">${icon('info', 'ic-s')}<span>${t('od.why.resched')}</span></li>` : ''}
      ${canCancel(o) ? html`<li><button type="button" class="btn btn-block" id="od-cancel" data-act="cancel">${icon('x', 'ic-s')}${t('od.a.cancel')}</button></li>` : active ? html`<li class="od-why">${icon('info', 'ic-s')}<span>${t('od.why.cancel')}</span></li>` : ''}
      ${retOpen && anyReturnable ? html`<li><a class="btn btn-block" id="od-return" href="${href('return/' + o.token)}">${icon('swap', 'ic-s')}${t('od.a.return')}</a></li>`
        : retOpen ? html`<li class="od-why">${icon('info', 'ic-s')}<span>${t('od.why.returnAll')}</span></li>` : active ? html`<li class="od-why">${icon('info', 'ic-s')}<span>${t('od.why.return')}</span></li>` : ''}
      ${accepted ? html`<li><button type="button" class="btn btn-block" id="od-receipt" data-act="receipt">${icon('receipt', 'ic-s')}${t('od.a.receipt')}</button></li>` : ''}
      <li><a class="btn btn-block" id="od-help" href="${href('help/contact', { order: o.token })}">${icon('info', 'ic-s')}${t('od.a.help')}</a></li>
    </ul>
    <a class="link-more" href="${href('track')}">${t('od.a.track')}</a>
  </section>`;

  const btns = [];
  if (st === 'payment_pending' || st === 'payment_checking') btns.push(['pay-paid', t('od.demo.paid')], ['pay-declined', t('od.demo.declined')]);
  if (NEXT[st]) btns.push(['next', t('od.demo.next', { state: t('sst.' + NEXT[st]) })]);
  if (st === 'dispatched') btns.push(['fail', t('od.demo.fail')]);
  o.returns.forEach((r) => { const n = RNEXT[r.resolution][r.state]; if (n) btns.push(['ret:' + r.id, t('od.demo.ret', { id: r.id, state: retNextLabel(r, n) })]); });
  const demo = html`<aside class="demo" aria-labelledby="od-demo-h"><h2 class="demo-h" id="od-demo-h">${icon('eye', 'ic-s')}${t('od.demo.h')}</h2>
    <p class="muted small">${t('od.demo.note')}</p>
    ${btns.length ? html`<div class="demo-btns">${btns.map(([k, label]) => html`<button type="button" class="btn btn-s" id="od-demo-${k.replace(/[^\w]/g, '-')}" data-demo="${k}">${label}</button>`)}</div>` : html`<p class="small">${t('od.demo.none')}</p>`}
    <a class="link-more" href="${href('staff')}">${t('od.demo.staff')}</a></aside>`;

  return {
    title: t('od.title', { ref: o.ref }), cls: 'page-order',
    html: html`<div class="container od">
      <header class="od-head">
        <p class="kicker">${t('od.placed', { when: fmtDateTime(o.createdAt) })}</p>
        <h1 class="page-title">${placed ? t('od.thanks', { name: firstName }) : raw(t('od.title', { ref: `<bdi>${o.ref}</bdi>` }))}</h1>
        ${placed ? html`<p class="od-lead">${raw(t('od.thanks.b', { ref: `<bdi class="sku">${o.ref}</bdi>` }))}</p>` : ''}
      </header>
      <div class="od-layout">
        <div class="od-main">
          ${nextBox}
          ${o.returns.length ? html`<section class="od-box" aria-labelledby="od-ret-h"><h2 class="h-small" id="od-ret-h">${t('od.s.returns')}</h2><ul class="od-rets">${o.returns.map(retCard)}</ul></section>` : ''}
          <section class="od-box" aria-labelledby="od-items-h"><h2 class="h-small" id="od-items-h">${t('od.s.items')}</h2>
            <p class="muted small">${icon('box', 'ic-xs')} ${brandsN > 1 ? t('od.onebox', { n: brandsN }) : t('od.onebox1')}</p>
            <div class="od-lines">${o.lines.map((l) => orderLine(l))}</div>
            ${orderTotals(o)}
          </section>
          <section class="od-box" aria-labelledby="od-tl-h"><h2 class="h-small" id="od-tl-h">${t('od.s.timeline')}</h2>${timeline(o)}</section>
        </div>
        <div class="od-side">
          <section class="od-box" aria-labelledby="od-del-h"><h2 class="h-small" id="od-del-h">${t('od.s.delivery')}</h2>
            <dl class="od-kv">
              <dt>${t('od.s.window')}</dt><dd>${windowLabel(o.window)}</dd>
              <dt>${t('od.s.to')}</dt><dd>${[o.address.building, o.address.street].filter(Boolean).join(sep())}${o.address.floor ? html`<br>${o.address.floor}` : ''}<br>${dist ? L(dist.n) : ''}${gov ? sep() + L(gov.n) : ''}${o.address.landmark ? html`<br><span class="muted">${o.address.landmark}</span>` : ''}</dd>
              <dt>${t('od.s.contact')}</dt><dd>${o.contact.name}<br><bdi>${maskPhone(o.contact.phone)}</bdi></dd>
              <dt>${t('od.s.payment')}</dt><dd>${payMethod(o)}<br><span class="muted">${payLabel(o)}</span></dd>
            </dl>
          </section>
          ${manage}
          ${demo}
        </div>
      </div>
    </div>`,
    mount(el) {
      on(el, 'click', '#od-refresh', () => { toast(t('od.refreshed')); announce(t('od.refreshed')); ctx.refresh(); });
      on(el, 'click', '[data-act]', (e, b) => {
        if (b.dataset.act === 'resched') openResched(o.token, ctx);
        else if (b.dataset.act === 'cancel') openCancel(o.token, ctx);
        else if (b.dataset.act === 'receipt') openReceipt(o.token);
      });
      on(el, 'click', '[data-demo]', (e, b) => {
        const k = b.dataset.demo;
        let msg = '';
        if (k === 'pay-paid') resolvePayment(o.token, 'paid');
        else if (k === 'pay-declined') resolvePayment(o.token, 'declined');
        else if (k === 'next') advanceOrder(o.token, 'demo');
        else if (k === 'fail') failDelivery(o.token);
        else if (k.startsWith('ret:')) {
          const id = k.slice(4);
          advanceReturn(o.token, id, 'demo');
          const r = getOrder(o.token).returns.find((x) => x.id === id);
          if (r) msg = t('od.demo.retMoved', { id, state: retStateLabel(r) });
        }
        const now = getOrder(o.token);
        if (!msg && now) msg = t('od.demo.moved', { state: stateLabel(now) });
        toast(msg); announce(msg);
        if (ctx.query.get('placed')) go('order/' + o.token, null, { replace: true }); else ctx.refresh();
      });
    },
  };
}

/* ---------------- tracking ---------------- */
function trackPage(ctx) {
  const list = orders();
  const errs = find.errs;
  const keys = Object.keys(errs);
  return {
    title: t('tk.title'), cls: 'page-track',
    html: html`<div class="container narrow tk">
      <h1 class="page-title">${t('tk.title')}</h1>
      <section class="tk-sec" aria-labelledby="tk-dev-h"><h2 class="h-small" id="tk-dev-h">${t('tk.device')}</h2>
        ${list.length ? html`<ul class="tk-list">${list.map((o) => { const n = o.lines.reduce((s, l) => s + l.qty, 0);
          return html`<li class="tk-row"><div class="tk-row-main"><p class="tk-ref"><bdi class="sku">${o.ref}</bdi> ${statusPill(stateLabel(o), stateKind(o))}</p>
            <p class="muted small">${t('od.placed', { when: fmtDateTime(o.createdAt) })} · ${n === 1 ? t('c.item1') : t('c.items', { n })} · ${raw(t('tk.total', { total: egp(o.totalP).s }))}</p></div>
            <a class="btn btn-s" href="${href('order/' + o.token)}" aria-label="${t('tk.viewN', { ref: o.ref })}">${t('tk.view')}</a></li>`; })}</ul>`
          : html`<p class="muted">${t('tk.none')}</p><a class="btn" href="${href('shop')}">${t('tk.shop')}</a>`}
      </section>
      <section class="tk-sec" aria-labelledby="tk-find-h"><h2 class="h-small" id="tk-find-h">${t('tk.find.h')}</h2>
        <p>${t('tk.find.b')}</p>
        ${keys.length ? html`<div class="error-summary" id="tk-errsum" role="alert" tabindex="-1"><h2>${t('tk.err.sum')}</h2><ul>${keys.map((k) => html`<li>${errs[k]}</li>`)}</ul></div>` : ''}
        <form id="tk-form" novalidate>
          ${field({ id: 'tk-ref', label: t('tk.ref'), value: find.ref, ltr: true, hint: t('tk.ref.hint'), error: errs['tk-ref'], attrs: 'autocapitalize="characters" autocomplete="off" spellcheck="false"' })}
          ${field({ id: 'tk-phone', label: t('tk.phone'), value: find.phone, type: 'tel', inputmode: 'tel', autocomplete: 'tel', ltr: true, error: errs['tk-phone'] })}
          <button type="submit" class="btn btn-primary" id="tk-find">${t('tk.find')}</button>
        </form>
        <p class="hint">${t('tk.preview')}</p>
      </section>
    </div>`,
    mount(el) {
      on(el, 'submit', '#tk-form', (e, form) => {
        e.preventDefault();
        find.ref = form.querySelector('#tk-ref').value;
        find.phone = form.querySelector('#tk-phone').value;
        const digits = find.ref.replace(/[\u0660-\u0669]/g, (d) => d.charCodeAt(0) - 0x660).toUpperCase().replace(/[^A-Z0-9]/g, '').replace(/^KH/, '');
        const phone = normPhone(find.phone);
        const found = {};
        if (!/^\d{5}$/.test(digits)) found['tk-ref'] = t('tk.err.ref');
        if (!phone) found['tk-phone'] = t('dist.wait.err');
        let hit = null;
        if (!Object.keys(found).length) {
          // Both must match. A reference alone never opens an order, and the message does not say which one was wrong.
          hit = orders().find((o) => o.ref === 'KH-' + digits && o.contact && o.contact.phone === phone) || null;
          if (!hit) found['tk-form'] = t('tk.err.none');
        }
        if (!hit) {
          find.errs = found;
          announce(Object.values(found)[0]);
          ctx.refresh();
          setTimeout(() => { const s = document.getElementById('tk-errsum'); if (s) s.focus(); }, 0);
          return;
        }
        find.errs = {}; find.ref = ''; find.phone = '';
        go('order/' + hit.token);
      });
    },
  };
}

export default function (ctx) { return ctx.key === 'track' ? trackPage(ctx) : orderPage(ctx); }
