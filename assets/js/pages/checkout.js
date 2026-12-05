// pages/checkout.js : guest checkout in four steps, plus the stand-in for the payment provider's page.
// Nothing here confirms an order by itself: the confirmation screen is shown only when shop.js says the order was accepted.
import { html, raw, t, L, lang, addStrings, href, go, on, icon, store, toast, announce, egp, uid, fmtDate, parseHash } from '../core.js';
import { SITE, COLORS, sizeLabel, CONFIG, DISTRICTS, GOVS, getDistrict } from '../data.js';
import { bagLines, bagRaw, quote, deliveryQuote, placeOrder, getOrder, orders, resolvePayment, markSlotFull, districtId } from '../shop.js';
import { emptyState, note, exampleTag, field, normPhone } from '../ui.js';
import { garmentSVG } from '../art.js';
import { windowLabel, payMethod } from '../orderui.js';

addStrings({
  'co.title': ['Checkout', 'إتمام الطلب'], 'co.steps': ['Checkout steps', 'خطوات الطلب'],
  'co.step': ['Step {n} of {total}', 'الخطوة {n} من {total}'],
  'co.s.contact': ['Contact', 'بياناتك'], 'co.s.address': ['Address', 'العنوان'], 'co.s.window': ['Delivery time', 'معاد التوصيل'], 'co.s.pay': ['Payment', 'الدفع'],
  'co.s.done': ['done', 'خلصت'], 'co.s.goto': ['Go back to {name}', 'ارجع لخطوة {name}'],
  'co.guest': ['You are ordering as a guest. No account or password needed.', 'بتطلب كضيف. مش محتاج حساب ولا باسورد.'],
  'co.kept': ['What you type is kept on this device while you move between steps.', 'اللي بتكتبه بيفضل محفوظ على الجهاز ده وإنت بتتنقل بين الخطوات.'],
  'co.back.bag': ['Back to bag', 'ارجع للشنطة'], 'co.back.step': ['Back to {name}', 'ارجع لـ{name}'],
  'co.next.address': ['Continue to address', 'كمّل للعنوان'], 'co.next.window': ['Continue to delivery time', 'كمّل لمعاد التوصيل'], 'co.next.pay': ['Continue to payment', 'كمّل للدفع'],
  // contact
  'co.contact.h': ['Who is the order for?', 'الطلب باسم مين؟'],
  'co.name': ['Full name', 'الاسم بالكامل'], 'co.name.hint': ['The name our rider asks for at the door.', 'الاسم اللي المندوب هيسأل عليه عند الباب.'],
  'co.phone': ['Mobile number', 'رقم الموبايل'], 'co.phone.hint': ['For delivery calls and order updates only. Example: 01012345678', 'لمكالمات التوصيل وتحديثات الطلب بس. مثال: 01012345678'],
  'co.email': ['Email for the receipt', 'إيميل للإيصال'],
  'co.opt.h': ['Your choice', 'اختيارك'],
  'co.account': ['Make an account from this order after it is placed, so my address is saved and I can see my orders.', 'اعملّي حساب من الطلب ده بعد ما يتأكد، عشان عنواني يتحفظ وأشوف طلباتي.'],
  'co.marketing': ['Send me new drops and offers by message. I can stop them any time.', 'ابعتولي الجديد والعروض في رسايل. أقدر أوقفها في أي وقت.'],
  'co.opt.note': ['Both stay off unless you tick them. Order updates are sent either way.', 'الاتنين مقفولين إلا لو علّمت عليهم. تحديثات الطلب بتتبعت في الحالتين.'],
  // address
  'co.addr.h': ['Where should we deliver?', 'نوصّل فين؟'],
  'co.addr.saved': ['Your saved addresses', 'عناوينك المحفوظة'], 'co.addr.use': ['Use this address', 'استخدم العنوان ده'], 'co.addr.useN': ['Use the address {label}', 'استخدم عنوان {label}'],
  'co.addr.home': ['Home', 'البيت'], 'co.addr.used': ['Address filled in from {label}. You can still edit it.', 'العنوان اتملى من {label}. تقدر تعدّل فيه.'],
  'co.gov.ph': ['Choose governorate', 'اختار المحافظة'], 'co.district.ph': ['Choose district', 'اختار المنطقة'], 'co.district.first': ['Choose the governorate first', 'اختار المحافظة الأول'],
  'co.district.no': ['{name} (not covered yet)', '{name} (لسه مش متغطية)'],
  'co.street': ['Street', 'الشارع'], 'co.building': ['Building number or name', 'رقم أو اسم العمارة'], 'co.floor': ['Floor and apartment', 'الدور والشقة'],
  'co.landmark': ['Nearby landmark', 'علامة مميزة قريبة'], 'co.landmark.hint': ['For example: next to the pharmacy, behind the club.', 'مثلاً: جنب الصيدلية، ورا النادي.'],
  'co.note': ['Note for the rider', 'ملاحظة للمندوب'], 'co.note.hint': ['Gate code, best entrance, or when to call.', 'كود البوابة، أنسب مدخل، أو إمتى يتصل.'],
  'co.cover.ok': ['We deliver to {name}. Delivery fee: {fee}.', 'بنوصّل لـ{name}. رسوم التوصيل: {fee}.'],
  'co.cover.no.b': ['Checkout stops here for this area, so you are never asked to pay for an order we cannot bring. Your bag and details are kept. Choose another address, or join the waitlist.', 'الطلب بيقف هنا للمنطقة دي، عشان ما نطلبش منك تدفع لطلب مش هنقدر نوصّله. شنطتك وبياناتك محفوظة. اختار عنوان تاني أو سجّل في قايمة الانتظار.'],
  'co.wait.btn': ['Add {phone} to the waitlist', 'ضيف {phone} لقايمة الانتظار'], 'co.wait.nophone': ['Join the waitlist', 'سجّل في قايمة الانتظار'],
  // delivery window
  'co.win.h': ['Choose a delivery window', 'اختار معاد التوصيل'], 'co.win.to': ['Delivering to {name}', 'التوصيل لـ{name}'], 'co.win.fee': ['Delivery fee: {fee}', 'رسوم التوصيل: {fee}'],
  'co.win.full': ['Full', 'اتملّى'], 'co.win.closed': ['Closed', 'اتقفل'], 'co.win.range': ['{from} to {to}', 'من {from} لـ{to}'],
  'co.win.none': ['There is no open window for this area right now. Try again later or contact support. Your bag is kept.', 'مفيش معاد متاح للمنطقة دي دلوقتي. جرّب بعد شوية أو كلّم الدعم. شنطتك محفوظة.'],
  'co.win.terms': ['How delivery windows work', 'مواعيد التوصيل شغالة إزاي'],
  'co.win.t1': ['The window is booked for you when the order is placed, not while you are choosing.', 'المعاد بيتحجز لك لما الطلب يتأكد، مش وإنت بتختار.'],
  'co.win.t2': ['Orders placed before {h} can get a same-day window where there is room.', 'الطلبات قبل الساعة {h} ممكن تاخد معاد في نفس اليوم لو فيه مكان.'],
  'co.win.t3': ['You can change the window from your order page until the box leaves with our rider.', 'تقدر تغيّر المعاد من صفحة الطلب لحد ما الكرتونة تخرج مع المندوب.'],
  'co.win.t4': ['All your brands arrive in one box, in one visit, with our own delivery team.', 'كل البراندات بتوصل في كرتونة واحدة وزيارة واحدة مع فريق التوصيل بتاعنا.'],
  'co.win.example': ['Windows, cut-off time and fee are example values. The delivery owner sets the real ones.', 'المواعيد وآخر وقت للطلب والرسوم قيم كمثال. مسؤول التوصيل هو اللي بيحدد الحقيقي.'],
  // payment and review
  'co.pay.h': ['Payment and review', 'الدفع والمراجعة'], 'co.pay.method': ['How do you want to pay?', 'تحب تدفع إزاي؟'],
  'co.pay.cod': ['Cash on delivery', 'الدفع عند الاستلام'], 'co.pay.cod.d': ['Pay our rider in cash when the box arrives.', 'ادفع للمندوب كاش لما الكرتونة توصل.'],
  'co.pay.cod.limit': ['Not available above {limit}. Choose card or wallet, or remove an item.', 'مش متاح فوق {limit}. اختار كارت أو محفظة، أو شيل قطعة.'],
  'co.pay.card': ['Card', 'كارت'], 'co.pay.card.d': ['You pay on the payment provider’s page. We never see or keep card numbers.', 'بتدفع على صفحة مقدم خدمة الدفع. إحنا ما بنشوفش ولا بنحتفظ بأرقام الكروت.'],
  'co.pay.wallet': ['Mobile wallet', 'محفظة موبايل'], 'co.pay.wallet.d': ['You approve the payment from your wallet on the provider’s page.', 'بتوافق على الدفع من محفظتك على صفحة مقدم الخدمة.'],
  'co.pay.sim': ['In this preview the provider page is a stand-in. No money moves.', 'في المعاينة دي صفحة مقدم الخدمة مجرد بديل. مفيش فلوس بتتحرك.'],
  'co.rev.h': ['Review your order', 'راجع طلبك'], 'co.rev.contact': ['Contact', 'بيانات التواصل'], 'co.rev.address': ['Delivery address', 'عنوان التوصيل'], 'co.rev.window': ['Delivery window', 'معاد التوصيل'],
  'co.rev.items': ['Items', 'القطع'], 'co.rev.change': ['Change', 'غيّر'], 'co.rev.changeN': ['Change {what}', 'غيّر {what}'], 'co.rev.note': ['Note: {text}', 'ملاحظة: {text}'],
  'co.rev.seller': ['Sold by Khayt for {brands}. Khayt takes the payment, delivers the order and handles returns.', 'البيع من خيط لحساب {brands}. خيط بيستلم الدفع وبيوصّل الطلب وبيتابع المرتجعات.'],
  'co.rev.returns': ['Size swap or return within {n} days of delivery. Items marked exchange only can be swapped, or returned if faulty.', 'تبديل مقاس أو استرجاع خلال {n} يوم من الاستلام. القطع اللي عليها "تبديل بس" تتبدّل، أو ترجع لو فيها عيب.'],
  'co.rev.exch': ['Exchange only', 'تبديل بس'], 'co.rev.policies': ['Seller and policies', 'البايع والسياسات'], 'co.rev.more': ['Read the returns policy', 'اقرا سياسة الاسترجاع'],
  'co.rev.terms': ['By placing the order you agree to the {terms} and the {privacy}.', 'لما تأكّد الطلب تبقى موافق على {terms} و{privacy}.'],
  'co.rev.termsL': ['terms of sale', 'شروط البيع'], 'co.rev.privacyL': ['privacy notice', 'إشعار الخصوصية'],
  'co.place.cod': ['Place order, pay {total} at the door', 'أكّد الطلب وادفع {total} عند الباب'], 'co.place.pay': ['Pay {total}', 'ادفع {total}'], 'co.place.choose': ['Place order', 'أكّد الطلب'],
  'co.place.note.cod': ['Nothing is charged now. You pay when the box arrives.', 'مفيش أي مبلغ هيتخصم دلوقتي. بتدفع لما الكرتونة توصل.'],
  'co.place.note.pay': ['Next you go to the provider page. The order is confirmed only after the provider confirms the payment.', 'بعد كده هتروح لصفحة مقدم الخدمة. الطلب بيتأكد بس بعد ما مقدم الخدمة يأكّد الدفع.'],
  'co.busy': ['Placing your order', 'بنأكّد طلبك'],
  // errors
  'co.err.sum': ['Check these before you continue', 'راجع دول قبل ما تكمّل'],
  'co.err.name': ['Enter your full name.', 'اكتب اسمك بالكامل.'], 'co.err.email': ['Enter a valid email, or leave it empty.', 'اكتب إيميل صحيح أو سيبه فاضي.'],
  'co.err.gov': ['Choose a governorate.', 'اختار المحافظة.'], 'co.err.district': ['Choose a district.', 'اختار المنطقة.'],
  'co.err.cover': ['We don’t deliver to {name} yet. Choose another district to continue.', 'لسه ما بنوصّلش لـ{name}. اختار منطقة تانية عشان تكمّل.'],
  'co.err.street': ['Enter the street name.', 'اكتب اسم الشارع.'], 'co.err.building': ['Enter the building number or name.', 'اكتب رقم أو اسم العمارة.'],
  'co.err.win': ['Choose a delivery window.', 'اختار معاد التوصيل.'],
  'co.err.slot': ['That delivery window just filled up. Choose another time.', 'معاد التوصيل ده اتملّى. اختار معاد تاني.'],
  'co.err.slotKept': ['Your items, address and details are kept. Nothing was ordered or charged.', 'القطع والعنوان والبيانات زي ما هي. ما اتطلبش ولا اتخصم أي حاجة.'],
  'co.err.pay': ['Choose how you want to pay.', 'اختار طريقة الدفع.'],
  'co.err.cod': ['Cash on delivery is not available for this total. Choose another way to pay.', 'الدفع عند الاستلام مش متاح للإجمالي ده. اختار طريقة تانية.'],
  'co.err.stock': ['No longer available in the quantity you chose: {names}. Nothing was ordered or charged.', 'ما بقاش متوفر بالكمية اللي اخترتها: {names}. ما اتطلبش ولا اتخصم أي حاجة.'],
  'co.err.stock.fix': ['Fix it in the bag', 'ظبّطها من الشنطة'],
  'co.err.coverage': ['This address is outside our delivery area. Choose another district.', 'العنوان ده برّه منطقة التوصيل بتاعتنا. اختار منطقة تانية.'],
  'co.err.checking': ['We are still checking your last payment for this order, so we will not ask you to pay again yet.', 'لسه بنتأكد من آخر دفع للطلب ده، فمش هنطلب منك تدفع تاني دلوقتي.'],
  // blocking states
  'co.block.empty.t': ['Nothing to check out', 'مفيش حاجة تتطلب'],
  'co.block.empty.b': ['Your bag is empty. If you have just placed an order, you will find it under Track order.', 'شنطتك فاضية. لو لسه مأكّد طلب، هتلاقيه في تتبّع الطلب.'],
  'co.block.paused': ['New orders are paused for a short while. Your bag and details are kept, and tracking and support still work.', 'الطلبات الجديدة متوقفة شوية. شنطتك وبياناتك محفوظين، والتتبع والدعم شغالين.'],
  'co.block.offline': ['You are offline. Your details are kept on this device. Reconnect to place the order.', 'إنت أوفلاين. بياناتك محفوظة على الجهاز ده. ارجع أونلاين عشان تأكّد الطلب.'],
  'co.abandoned': ['Your earlier payment attempt was cancelled and the held items were released. Nothing was charged.', 'محاولة الدفع اللي فاتت اتلغت والقطع المحجوزة اتفكّت. ما اتخصمش أي مبلغ.'],
  // summary
  'co.sum.h': ['Order summary', 'ملخص الطلب'], 'co.sum.items': ['Items ({n})', 'القطع ({n})'], 'co.sum.del.later': ['Set at the address step', 'بتتحدد في خطوة العنوان'],
  'co.sum.total': ['Total to pay', 'الإجمالي المطلوب'], 'co.sum.sofar': ['Total so far', 'الإجمالي لحد دلوقتي'], 'co.sum.edit': ['Edit bag', 'عدّل الشنطة'], 'co.sum.qty': ['Qty {n}', 'الكمية {n}'],
  'co.sum.window': ['Window', 'المعاد'],
  // preview control
  'co.demo.h': ['Preview control', 'تحكم المعاينة'], 'co.demo.note': ['Only in this preview, to show how a problem is handled.', 'في المعاينة بس، عشان تشوف المشكلة بتتعالج إزاي.'],
  'co.demo.slot': ['Make my window fill up now', 'خلّي المعاد بتاعي يتملّى دلوقتي'],
  'co.demo.slot.done': ['The window is now full. Place the order to see what happens.', 'المعاد اتملّى. أكّد الطلب وشوف هيحصل إيه.'],
  // stand-in payment page
  'pp.title': ['Payment', 'الدفع'], 'pp.sim': ['Stand-in payment page', 'صفحة دفع بديلة للمعاينة'],
  'pp.sim.b': ['On the real site this screen belongs to the payment provider. Here it is a stand-in: no money moves, and there is nowhere to type card details.', 'في الموقع الحقيقي الشاشة دي بتاعة مقدم خدمة الدفع. هنا مجرد بديل: مفيش فلوس بتتحرك، ومفيش مكان تكتب فيه بيانات كارت.'],
  'pp.amount': ['Amount to pay', 'المبلغ المطلوب'], 'pp.order': ['Order', 'الطلب'], 'pp.method': ['Method', 'الطريقة'], 'pp.merchant': ['Merchant', 'التاجر'],
  'pp.choose': ['Choose what the provider answers', 'اختار رد مقدم الخدمة'],
  'pp.paid': ['Payment approved', 'الدفع اتقبل'], 'pp.paid.d': ['The provider confirms the payment and the order is accepted.', 'مقدم الخدمة بيأكّد الدفع والطلب بيتقبل.'],
  'pp.declined': ['Payment declined', 'الدفع اترفض'], 'pp.declined.d': ['The provider refuses the payment. Nothing is charged and the held items are released.', 'مقدم الخدمة بيرفض الدفع. مفيش مبلغ بيتخصم والقطع المحجوزة بتتفك.'],
  'pp.uncertain': ['No clear answer', 'مفيش رد واضح'], 'pp.uncertain.d': ['The connection drops before the provider answers. We check first and do not ask you to pay again.', 'النت بيقطع قبل ما مقدم الخدمة يرد. بنتأكد الأول وما بنطلبش منك تدفع تاني.'],
  'pp.hold': ['Your items are held for {n} minutes while you pay.', 'القطع محجوزة لك {n} دقايق وإنت بتدفع.'],
  'pp.cancel': ['Cancel and go back to checkout', 'الغي وارجع للطلب'], 'pp.cancelled': ['Payment cancelled. Nothing was charged.', 'الدفع اتلغى. ما اتخصمش أي مبلغ.'],
  'pp.gone.t': ['This payment link is not valid', 'لينك الدفع ده مش صالح'], 'pp.gone.b': ['The order may be on another device, or the link was mistyped.', 'ممكن الطلب يكون على جهاز تاني، أو اللينك مكتوب غلط.'],
});

const STEPS = ['contact', 'address', 'window', 'pay'];
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const ui = { errs: {}, errStep: null, banner: null, busy: false, waitDone: null, focus: null };

/* ---------------- draft: what the shopper typed, kept on this device so Back never clears a form ---------------- */
const BLANK = { name: '', phone: '', email: '', wantAccount: false, wantMarketing: false, gov: '', district: null, street: '', building: '', floor: '', landmark: '', note: '', windowId: '', payment: '', attemptKey: '', attemptSig: '' };
function draft() {
  const d = { ...BLANK, ...store.get('checkoutDraft', {}) };
  if (d.district == null && districtId()) { const g = getDistrict(districtId()); if (g) { d.district = g.id; d.gov = g.gov; } }
  return d;
}
const saveDraft = (patch) => { const d = { ...draft(), ...patch }; store.set('checkoutDraft', d); return d; };

/* ---------------- validation, one function per step ---------------- */
function vContact(d) {
  const e = {};
  if (d.name.trim().length < 2) e['co-name'] = t('co.err.name');
  if (!normPhone(d.phone)) e['co-phone'] = t('dist.wait.err');
  if (d.email.trim() && !EMAIL.test(d.email.trim())) e['co-email'] = t('co.err.email');
  return e;
}
function vAddress(d) {
  const e = {};
  const dist = getDistrict(d.district);
  if (!d.gov) e['co-gov'] = t('co.err.gov');
  if (!dist) e['co-district'] = t('co.err.district');
  else if (!dist.zone) e['co-district'] = t('co.err.cover', { name: L(dist.n) });
  if (d.street.trim().length < 2) e['co-street'] = t('co.err.street');
  if (!d.building.trim()) e['co-building'] = t('co.err.building');
  return e;
}
function vWindow(d) {
  const w = deliveryQuote(d.district).windows.find((x) => x.id === d.windowId);
  if (!w) return { 'co-win': t('co.err.win') };
  if (w.state !== 'open') return { 'co-win': t('co.err.slot') };
  return {};
}
const CHECK = { contact: vContact, address: vAddress, window: vWindow, pay: () => ({}) };
const firstBad = (d) => STEPS.find((s) => Object.keys(CHECK[s](d)).length) || null;

// A payment that was started and then left (Back, closed tab) is ended here so its stock hold is released.
function endAbandoned() {
  const d = store.get('checkoutDraft', null);
  if (!d || !d.attemptKey) return false;
  const o = orders().find((x) => x.attemptKey === d.attemptKey);
  if (!o) return false;
  if (o.state === 'payment_pending') { resolvePayment(o.token, 'declined'); saveDraft({ attemptKey: '', attemptSig: '' }); return true; }
  if (o.state !== 'payment_checking') saveDraft({ attemptKey: '', attemptSig: '' });
  return false;
}
const attemptSig = (d) => JSON.stringify([bagRaw().map((l) => [l.sku, l.qty]), store.get('promo', ''), d.district, d.windowId, d.payment]);

/* ---------------- small render helpers ---------------- */
function selectField({ id, label, value, options, error, placeholder, k, disabled }) {
  return html`<div class="field${error ? ' has-error' : ''}">
    <label for="${id}">${label}</label>
    <select id="${id}" name="${id}" data-k="${k}" ${error ? raw(`aria-invalid="true" aria-describedby="${id}-err"`) : ''} ${disabled ? 'disabled' : ''}>
      <option value="" ${value ? '' : 'selected'}>${placeholder}</option>
      ${options.map((o) => html`<option value="${o.v}" ${o.v === value ? 'selected' : ''}>${o.label}</option>`)}
    </select>
    ${error ? html`<p class="error" id="${id}-err">${icon('alert', 'ic-xs')}<span>${error}</span></p>` : ''}
  </div>`;
}
function errSummary(errs) {
  const keys = Object.keys(errs);
  if (!keys.length) return '';
  return html`<div class="error-summary" id="co-errsum" role="alert" tabindex="-1"><h2>${t('co.err.sum')}</h2>
    <ul>${keys.map((k) => html`<li><button type="button" class="btn-text btn-inline" data-focus="${k}">${errs[k]}</button></li>`)}</ul></div>`;
}
function stepsNav(step) {
  const ci = STEPS.indexOf(step);
  return html`<nav class="co-steps" aria-label="${t('co.steps')}"><ol>${STEPS.map((s, i) => {
    const name = t('co.s.' + s);
    const inner = html`<span class="co-step-n" aria-hidden="true">${i < ci ? icon('check', 'ic-xs') : i + 1}</span><span class="co-step-l">${name}</span>`;
    if (i === ci) return html`<li class="is-current" aria-current="step">${inner}</li>`;
    if (i < ci) return html`<li class="is-done"><a href="${href('checkout', { step: s })}" aria-label="${t('co.s.goto', { name })}">${inner}</a></li>`;
    return html`<li class="is-todo">${inner}</li>`;
  })}</ol><p class="co-step-count muted small">${t('co.step', { n: ci + 1, total: STEPS.length })}</p></nav>`;
}
const NEXT_LABEL = { contact: 'co.next.address', address: 'co.next.window', window: 'co.next.pay' };
function actions(step) {
  const i = STEPS.indexOf(step);
  const back = i === 0 ? html`<a class="btn" id="co-back" href="${href('bag')}">${icon('back', 'ic-s dir-flip')}${t('co.back.bag')}</a>`
    : html`<a class="btn" id="co-back" href="${href('checkout', { step: STEPS[i - 1] })}">${icon('back', 'ic-s dir-flip')}${t('co.back.step', { name: t('co.s.' + STEPS[i - 1]) })}</a>`;
  return html`<div class="co-actions">${NEXT_LABEL[step] ? html`<button type="submit" class="btn btn-primary" id="co-next">${t(NEXT_LABEL[step])}</button>` : ''}${back}</div>`;
}
const lineRow = (l) => html`<li class="co-line">
  <span class="co-line-thumb" aria-hidden="true">${garmentSVG(l.product, l.variant.color, 'front', { decorative: true })}</span>
  <div class="co-line-main"><p class="co-line-brand">${L(l.product.brandObj.n)}</p><p class="co-line-name">${L(l.product.name)}</p>
    <p class="muted small">${L(COLORS[l.variant.color].n)} · <bdi>${sizeLabel(l.variant.size, lang())}</bdi> · ${t('co.sum.qty', { n: l.qty })}</p>
    ${l.product.policy === 'exchange' ? html`<p class="small co-line-flag">${t('co.rev.exch')} ${exampleTag()}</p>` : ''}</div>
  <p class="co-line-price">${egp(l.lineP)}</p></li>`;
function totalsBox(d, q, final) {
  const dist = getDistrict(d.district);
  return html`<dl class="kv totals">
    <dt>${t('co.sum.items', { n: q.lines.reduce((s, l) => s + l.qty, 0) })}</dt><dd>${egp(q.subtotalP)}</dd>
    ${q.discountP ? html`<dt>${t('c.discount')} <bdi class="sku">${q.promo.code}</bdi></dt><dd>${egp(-q.discountP)}</dd>` : ''}
    <dt>${t('c.delivery')}${q.covered ? html` · ${L(dist.n)} ${exampleTag()}` : ''}</dt><dd>${q.covered ? egp(q.deliveryP) : html`<span class="muted">${t('co.sum.del.later')}</span>`}</dd>
    <dt class="totals-main">${final ? t('co.sum.total') : t('co.sum.sofar')}</dt><dd class="totals-main">${egp(q.totalP)}</dd>
  </dl>`;
}

/* ---------------- step 1: contact ---------------- */
function stepContact(d, errs) {
  return html`<form id="co-form" novalidate>
    <h2 class="co-h">${t('co.contact.h')}</h2>
    ${note(t('co.guest'))}
    ${field({ id: 'co-name', label: t('co.name'), value: d.name, autocomplete: 'name', error: errs['co-name'], hint: t('co.name.hint'), attrs: 'data-k="name" required' })}
    ${field({ id: 'co-phone', label: t('co.phone'), value: d.phone, type: 'tel', inputmode: 'tel', autocomplete: 'tel', ltr: true, error: errs['co-phone'], hint: t('co.phone.hint'), attrs: 'data-k="phone" required' })}
    ${field({ id: 'co-email', label: t('co.email'), value: d.email, type: 'email', inputmode: 'email', autocomplete: 'email', ltr: true, optional: true, error: errs['co-email'], attrs: 'data-k="email"' })}
    <fieldset class="co-opts"><legend>${t('co.opt.h')} <span class="muted">(${t('c.optional')})</span></legend>
      <label class="check-row"><input type="checkbox" id="co-account" data-k="wantAccount" ${d.wantAccount ? 'checked' : ''}><span>${t('co.account')}</span></label>
      <label class="check-row"><input type="checkbox" id="co-marketing" data-k="wantMarketing" ${d.wantMarketing ? 'checked' : ''}><span>${t('co.marketing')}</span></label>
      <p class="hint">${t('co.opt.note')}</p>
    </fieldset>
    <p class="muted small">${t('co.kept')}</p>
    ${actions('contact')}
  </form>`;
}

/* ---------------- step 2: address ---------------- */
function stepAddress(d, errs) {
  const saved = store.get('addresses', []);
  const dist = getDistrict(d.district);
  const inGov = DISTRICTS.filter((x) => x.gov === d.gov);
  const phone = normPhone(d.phone);
  const onList = !!(dist && phone && store.get('waitlist', []).some((w) => w.district === dist.id && w.phone === phone));
  const cover = !dist ? '' : dist.zone
    ? html`<p class="note note-ok">${icon('check', 'ic-s')}<span>${raw(t('co.cover.ok', { name: L(dist.n), fee: egp(deliveryQuote(dist.id).feeP).s }))} ${exampleTag()}</span></p>`
    : html`<div class="co-nocover"><p class="note note-warn">${icon('pin', 'ic-s')}<span><strong>${t('dist.no.title', { name: L(dist.n) })}.</strong> ${t('co.cover.no.b')}</span></p>
        ${ui.waitDone || onList ? note(t('dist.wait.done', { name: L(dist.n) }), 'ok')
          : html`<button type="button" class="btn btn-s" id="co-wait">${phone ? raw(t('co.wait.btn', { phone: `<bdi>${phone}</bdi>` })) : t('co.wait.nophone')}</button>
            <p class="hint">${t('dist.wait.consent')}</p>`}</div>`;
  return html`<form id="co-form" novalidate>
    <h2 class="co-h">${t('co.addr.h')}</h2>
    ${saved.length ? html`<section class="co-saved" aria-labelledby="co-saved-h"><h3 class="h-small" id="co-saved-h">${t('co.addr.saved')}</h3>
      <ul>${saved.map((a) => { const ad = getDistrict(a.district); const label = a.label || (ad ? L(ad.n) : a.street);
        return html`<li><div><p class="co-saved-l">${label}</p><p class="muted small">${[a.building, a.street, ad ? L(ad.n) : ''].filter(Boolean).join(lang() === 'ar' ? '، ' : ', ')}</p></div>
          <button type="button" class="btn btn-s" id="co-use-${a.id}" data-use="${a.id}" aria-label="${t('co.addr.useN', { label })}">${t('co.addr.use')}</button></li>`; })}</ul></section>` : ''}
    <div class="co-grid">
      ${selectField({ id: 'co-gov', k: 'gov', label: t('dist.gov'), value: d.gov, error: errs['co-gov'], placeholder: t('co.gov.ph'), options: GOVS.map((g) => ({ v: g.id, label: L(g.n) })) })}
      ${selectField({ id: 'co-district', k: 'district', label: t('dist.district'), value: d.district || '', error: errs['co-district'], placeholder: d.gov ? t('co.district.ph') : t('co.district.first'), disabled: !d.gov,
        options: inGov.map((x) => ({ v: x.id, label: x.zone ? L(x.n) : t('co.district.no', { name: L(x.n) }) })) })}
    </div>
    <div id="co-cover" role="status">${cover}</div>
    ${field({ id: 'co-street', label: t('co.street'), value: d.street, autocomplete: 'address-line1', error: errs['co-street'], attrs: 'data-k="street" required' })}
    <div class="co-grid">
      ${field({ id: 'co-building', label: t('co.building'), value: d.building, autocomplete: 'address-line2', error: errs['co-building'], attrs: 'data-k="building" required' })}
      ${field({ id: 'co-floor', label: t('co.floor'), value: d.floor, autocomplete: 'address-line3', optional: true, attrs: 'data-k="floor"' })}
    </div>
    ${field({ id: 'co-landmark', label: t('co.landmark'), value: d.landmark, optional: true, hint: t('co.landmark.hint'), attrs: 'data-k="landmark" autocomplete="off"' })}
    ${field({ id: 'co-note', label: t('co.note'), value: d.note, optional: true, hint: t('co.note.hint'), textarea: true, attrs: 'data-k="note" maxlength="240"' })}
    ${actions('address')}
  </form>`;
}

/* ---------------- step 3: delivery window ---------------- */
const winId = (id) => 'co-w-' + id.replace(/[^\w]/g, '-');
function stepWindow(d, errs) {
  const dq = deliveryQuote(d.district);
  const days = [...new Set(dq.windows.map((w) => w.day))];
  const anyOpen = dq.windows.some((w) => w.state === 'open');
  const err = errs['co-win'];
  const cut = `<bdi>${String(CONFIG.delivery.cutoffHour).padStart(2, '0')}:00</bdi>`;
  return html`<form id="co-form" novalidate>
    <h2 class="co-h">${t('co.win.h')}</h2>
    <p class="co-win-to">${icon('pin', 'ic-s')}<span>${t('co.win.to', { name: L(dq.district.n) })} · ${raw(t('co.win.fee', { fee: egp(dq.feeP).s }))} ${exampleTag()}</span></p>
    ${anyOpen ? '' : note(t('co.win.none'), 'warn')}
    <div class="co-days${err ? ' has-error' : ''}" id="co-win" tabindex="-1">
      ${err ? html`<p class="error" id="co-win-err">${icon('alert', 'ic-xs')}<span>${err}</span></p>` : ''}
      ${days.map((day, i) => html`<fieldset class="co-day" ${err ? raw('aria-describedby="co-win-err"') : ''}>
        <legend>${fmtDate(day + 'T12:00:00Z', { weekday: 'long', day: 'numeric', month: 'long' })}</legend>
        ${dq.windows.filter((w) => w.day === day).map((w) => html`<label class="radio-row">
          <input type="radio" name="win" id="${winId(w.id)}" value="${w.id}" ${w.id === d.windowId && w.state === 'open' ? 'checked' : ''} ${w.state === 'open' ? '' : 'disabled'}>
          <span class="radio-main">${raw(t('co.win.range', { from: `<bdi>${w.from}</bdi>`, to: `<bdi>${w.to}</bdi>` }))}</span>
          <span class="radio-side muted">${w.state === 'full' ? t('co.win.full') : w.state === 'closed' ? t('co.win.closed') : ''}</span></label>`)}
      </fieldset>`)}
    </div>
    <section class="co-terms" aria-labelledby="co-terms-h"><h3 class="h-small" id="co-terms-h">${t('co.win.terms')}</h3>
      <ul class="bullets"><li>${t('co.win.t1')}</li><li>${raw(t('co.win.t2', { h: cut }))}</li><li>${t('co.win.t3')}</li><li>${t('co.win.t4')}</li></ul>
      <p class="hint">${exampleTag()} ${t('co.win.example')}</p></section>
    ${actions('window')}
  </form>`;
}

/* ---------------- step 4: payment and review ---------------- */
function stepPay(d, errs, q) {
  const dist = getDistrict(d.district);
  const gov = GOVS.find((g) => g.id === dist.gov);
  const win = deliveryQuote(d.district).windows.find((w) => w.id === d.windowId);
  const codOver = q.totalP > CONFIG.cod.limitP;
  const pay = d.payment === 'cod' && codOver ? '' : d.payment;
  const sep = lang() === 'ar' ? '، ' : ', ';
  const methods = [
    { id: 'cod', ic: 'truck', label: t('co.pay.cod'), desc: codOver ? raw(t('co.pay.cod.limit', { limit: egp(CONFIG.cod.limitP).s })) : t('co.pay.cod.d'), off: codOver },
    { id: 'card', ic: 'lock', label: t('co.pay.card'), desc: t('co.pay.card.d') },
    { id: 'wallet', ic: 'phone', label: t('co.pay.wallet'), desc: t('co.pay.wallet.d') },
  ];
  const rev = (label, body, step) => html`<div class="co-rev-row"><dt>${label}</dt><dd>${body}</dd>
    <dd class="co-rev-edit"><a href="${href('checkout', { step })}" aria-label="${t('co.rev.changeN', { what: label })}">${t('co.rev.change')}</a></dd></div>`;
  return html`<form id="co-form" novalidate>
    <h2 class="co-h">${t('co.pay.h')}</h2>
    <fieldset class="co-methods${errs['co-pay'] ? ' has-error' : ''}" id="co-pay" tabindex="-1" ${errs['co-pay'] ? raw('aria-describedby="co-pay-err"') : ''}>
      <legend>${t('co.pay.method')}</legend>
      ${errs['co-pay'] ? html`<p class="error" id="co-pay-err">${icon('alert', 'ic-xs')}<span>${errs['co-pay']}</span></p>` : ''}
      ${methods.map((m) => html`<label class="radio-row co-method"><input type="radio" name="pay" id="co-pay-${m.id}" value="${m.id}" ${pay === m.id ? 'checked' : ''} ${m.off ? 'disabled' : ''}>
        <span class="radio-main"><span class="co-method-l">${icon(m.ic, 'ic-s')}${m.label}</span><span class="muted small">${m.desc}</span></span></label>`)}
      <p class="hint">${exampleTag()} ${t('co.pay.sim')}</p>
    </fieldset>
    <section aria-labelledby="co-rev-h"><h3 class="h-small" id="co-rev-h">${t('co.rev.h')}</h3>
      <dl class="co-rev">
        ${rev(t('co.rev.contact'), html`${d.name}<br><bdi>${normPhone(d.phone) || d.phone}</bdi>${d.email ? html`<br><bdi>${d.email}</bdi>` : ''}`, 'contact')}
        ${rev(t('co.rev.address'), html`${[d.building, d.street].filter(Boolean).join(sep)}${d.floor ? html`<br>${d.floor}` : ''}<br>${L(dist.n)}${gov ? sep + L(gov.n) : ''}${d.landmark ? html`<br><span class="muted">${d.landmark}</span>` : ''}${d.note ? html`<br><span class="muted">${t('co.rev.note', { text: d.note })}</span>` : ''}`, 'address')}
        ${rev(t('co.rev.window'), html`${windowLabel(win)} ${exampleTag()}`, 'window')}
      </dl>
    </section>
    ${actions('pay')}
  </form>
  <aside class="demo" aria-labelledby="co-demo-h"><h3 class="demo-h" id="co-demo-h">${icon('eye', 'ic-s')}${t('co.demo.h')}</h3>
    <p class="muted small">${t('co.demo.note')}</p>
    <button type="button" class="btn btn-s" id="co-demo-slot">${t('co.demo.slot')}</button></aside>`;
}

/* ---------------- placing the order ---------------- */
function finishDraft(d, order) {
  if (d.wantAccount && order) {
    if (!store.get('account', null)) store.set('account', { contact: order.contact.phone, at: Date.now() });
    const list = store.get('addresses', []);
    const same = list.some((a) => a.district === d.district && String(a.street).trim() === d.street.trim() && String(a.building).trim() === d.building.trim());
    if (!same) { list.push({ id: uid(10), label: t('co.addr.home'), name: d.name.trim(), district: d.district, street: d.street.trim(), building: d.building.trim(), floor: d.floor.trim(), landmark: d.landmark.trim() }); store.set('addresses', list); }
  }
  store.del('checkoutDraft');
}
function fail(ctx, step, errs, banner) {
  ui.errs = errs; ui.errStep = step; ui.banner = banner || null; ui.focus = 'co-errsum';
  announce(Object.values(errs)[0] || t('co.err.sum'));
  const now = parseHash();
  if (now.parts[0] === 'checkout' && (now.query.get('step') || '') === step) ctx.refresh(); else go('checkout', { step });
}
function place(ctx) {
  if (ui.busy || Date.now() - (ui.placedAt || 0) < 1500) return;
  let d = draft();
  ui.banner = null;
  const badStep = firstBad(d);
  if (badStep) { fail(ctx, badStep, CHECK[badStep](d)); return; }
  const okLines = bagLines().filter((l) => l.ok);
  const q = quote(okLines, store.get('promo', ''), d.district);
  const pay = d.payment === 'cod' && q.totalP > CONFIG.cod.limitP ? '' : d.payment;
  if (!['cod', 'card', 'wallet'].includes(pay)) { fail(ctx, 'pay', { 'co-pay': t('co.err.pay') }); return; }
  if (!navigator.onLine || store.get('flags', {}).pauseCheckout || bagLines().some((l) => !l.ok)) { ctx.refresh(); return; }

  // One attempt key per submission. The same key is sent again on a double click or a retry, so it can never make two orders.
  const sig = attemptSig(d);
  if (d.attemptKey && d.attemptSig !== sig) {
    const old = orders().find((o) => o.attemptKey === d.attemptKey);
    if (old && old.state === 'payment_checking') { toast(t('co.err.checking')); go('order/' + old.token); return; }
    d = saveDraft({ attemptKey: '', attemptSig: '' });
  }
  if (!d.attemptKey) d = saveDraft({ attemptKey: uid(), attemptSig: sig });

  ui.busy = true;
  let res;
  try {
    res = placeOrder({
      contact: { name: d.name.trim(), phone: normPhone(d.phone), email: d.email.trim().toLowerCase(), marketing: !!d.wantMarketing },
      address: { name: d.name.trim(), district: d.district, gov: d.gov, street: d.street.trim(), building: d.building.trim(), floor: d.floor.trim(), landmark: d.landmark.trim(), note: d.note.trim() },
      windowId: d.windowId, payment: pay, attemptKey: d.attemptKey, lang: lang(),
    });
  } finally { ui.busy = false; }

  if (res.ok) {
    ui.errs = {}; ui.errStep = null; ui.placedAt = Date.now();
    const o = res.order;
    if (o.state === 'payment_pending') { go('pay/' + o.token); return; }
    if (o.payment.method === 'cod' && !res.duplicate) finishDraft(d, o);
    if (o.state === 'payment_checking') toast(t('co.err.checking'));
    go('order/' + o.token, o.payment.method === 'cod' && !res.duplicate ? { placed: 1 } : null, { replace: true });
    return;
  }
  saveDraft({ attemptKey: '', attemptSig: '' });
  if (res.reason === 'slot') { saveDraft({ windowId: '' }); fail(ctx, 'window', { 'co-win': t('co.err.slot') }, { kind: 'info', text: t('co.err.slotKept') }); }
  else if (res.reason === 'coverage') fail(ctx, 'address', { 'co-district': t('co.err.coverage') });
  else if (res.reason === 'codlimit') { saveDraft({ payment: '' }); fail(ctx, 'pay', { 'co-pay': t('co.err.cod') }); }
  else if (res.reason === 'empty') go('bag');
  else { // stock: the screen re-renders and names the items
    announce(t('co.err.stock', { names: bagLines().filter((l) => !l.ok).map((l) => L(l.product.name)).join(', ') }));
    ctx.refresh();
  }
}

/* ---------------- the checkout screen ---------------- */
function checkoutPage(ctx) {
  if (endAbandoned()) ui.banner = { kind: 'info', text: t('co.abandoned') };
  const all = bagLines();
  if (!all.length) {
    return { title: t('co.title'), cls: 'page-checkout', html: html`<div class="container narrow"><h1 class="page-title">${t('co.title')}</h1>
      ${emptyState({ ic: 'bag', title: t('co.block.empty.t'), body: t('co.block.empty.b'), actions: html`<a class="btn btn-primary" href="${href('track')}">${t('nav.track')}</a><a class="btn" href="${href('shop')}">${t('nav.shop')}</a>` })}</div>` };
  }
  const d = draft();
  const want = ctx.query.get('step');
  const badStep = firstBad(d);
  const step = STEPS.includes(want) ? want : (badStep || 'pay');
  if (badStep && STEPS.indexOf(step) > STEPS.indexOf(badStep)) return { redirect: ['checkout', { step: badStep }] };

  const bad = all.filter((l) => !l.ok);
  const lines = all.filter((l) => l.ok);
  const q = quote(lines, store.get('promo', ''), d.district);
  const flags = store.get('flags', {});
  const offline = !navigator.onLine;
  const blocked = !!(bad.length || flags.pauseCheckout || offline || !lines.length);
  const errs = ui.errStep === step ? ui.errs : {};
  const codOver = q.totalP > CONFIG.cod.limitP;
  const pay = d.payment === 'cod' && codOver ? '' : d.payment;
  const brands = [...new Set(lines.map((l) => L(l.product.brandObj.n)))];
  const wide = window.matchMedia('(min-width: 900px)').matches;

  const blocks = html`${flags.pauseCheckout ? note(t('co.block.paused'), 'warn') : ''}${offline ? note(t('co.block.offline'), 'warn') : ''}
    ${bad.length ? html`<p class="note note-warn">${icon('alert', 'ic-s')}<span>${t('co.err.stock', { names: bad.map((l) => L(l.product.name)).join(lang() === 'ar' ? '، ' : ', ') })} <a href="${href('bag')}">${t('co.err.stock.fix')}</a></span></p>` : ''}`;

  const form = step === 'contact' ? stepContact(d, errs) : step === 'address' ? stepAddress(d, errs) : step === 'window' ? stepWindow(d, errs) : stepPay(d, errs, q);

  const aside = step === 'pay'
    ? html`<aside class="co-sum co-sum-final" aria-labelledby="co-sum-h">
        <h2 class="h-small" id="co-sum-h">${t('co.rev.items')}</h2>
        <ul class="co-lines">${lines.map(lineRow)}</ul>
        ${totalsBox(d, q, true)}
        <a class="link-more" href="${href('bag')}">${t('co.sum.edit')}</a>
        <section class="co-pol" aria-labelledby="co-pol-h"><h3 class="h-small" id="co-pol-h">${t('co.rev.policies')}</h3>
          <p class="small">${t('co.rev.seller', { brands: brands.join(lang() === 'ar' ? ' و' : ', ') })}</p>
          <p class="small">${exampleTag()} ${t('co.rev.returns', { n: CONFIG.returns.days })} <a href="${href('help/returns')}">${t('co.rev.more')}</a></p></section>
        <button type="submit" form="co-form" class="btn btn-primary btn-block co-place" id="co-place" ${blocked ? 'disabled' : ''} aria-describedby="co-place-note">${icon('lock', 'ic-s')}<span>${pay === 'cod' ? raw(t('co.place.cod', { total: egp(q.totalP).s })) : pay ? raw(t('co.place.pay', { total: egp(q.totalP).s })) : t('co.place.choose')}</span></button>
        <p class="muted small" id="co-place-note">${pay === 'cod' ? t('co.place.note.cod') : pay ? t('co.place.note.pay') : t('co.err.pay')}</p>
        <p class="muted small">${raw(t('co.rev.terms', { terms: `<a href="${href('help/terms')}">${t('co.rev.termsL')}</a>`, privacy: `<a href="${href('help/privacy')}">${t('co.rev.privacyL')}</a>` }))}</p>
      </aside>`
    : html`<aside class="co-sum" aria-labelledby="co-sum-h">
        <details id="co-sum-d" ${wide || ui.sumOpen ? 'open' : ''}>
          <summary><span class="co-sum-title" id="co-sum-h">${t('co.sum.h')}</span><span class="co-sum-total">${egp(q.totalP)}</span>${icon('down', 'ic-s')}</summary>
          <ul class="co-lines">${lines.map(lineRow)}</ul>
          ${totalsBox(d, q, false)}
          <a class="link-more" href="${href('bag')}">${t('co.sum.edit')}</a>
        </details>
      </aside>`;

  return {
    title: `${t('co.s.' + step)} · ${t('co.title')}`, cls: 'page-checkout',
    html: html`<div class="container co">
      <h1 class="page-title">${t('co.title')}</h1>
      ${stepsNav(step)}
      <div id="co-blocks">${blocks}</div>
      ${ui.banner ? note(ui.banner.text, ui.banner.kind) : ''}
      ${errSummary(errs)}
      <div class="co-layout${step === 'pay' ? ' is-pay' : ''}">
        <div class="co-main">${form}</div>
        ${aside}
      </div>
    </div>`,
    mount(el) {
      if (ui.focus) { const id = ui.focus; ui.focus = null; setTimeout(() => { const f = document.getElementById(id); if (f) f.focus(); }, 0); }
      el.addEventListener('toggle', (e) => { if (e.target.id === 'co-sum-d') ui.sumOpen = e.target.open; }, true);
      on(el, 'input', 'input[data-k], textarea[data-k]', (e, f) => { if (f.type !== 'checkbox') saveDraft({ [f.dataset.k]: f.value }); });
      on(el, 'change', '[data-k]', (e, f) => {
        const k = f.dataset.k;
        if (f.type === 'checkbox') { saveDraft({ [k]: f.checked }); return; }
        if (k === 'gov') {
          const cur = getDistrict(draft().district);
          saveDraft({ gov: f.value, district: cur && cur.gov === f.value ? cur.id : '', windowId: '' });
          ui.waitDone = null; ctx.refresh(); return;
        }
        if (k === 'district') {
          saveDraft({ district: f.value, windowId: '' });
          if (f.value) store.set('district', f.value);
          ui.waitDone = null; if (ui.errStep === 'address') delete ui.errs['co-district'];
          ctx.refresh(); return;
        }
        saveDraft({ [k]: f.value });
      });
      on(el, 'change', 'input[name="win"]', (e, f) => { saveDraft({ windowId: f.value }); });
      on(el, 'change', 'input[name="pay"]', (e, f) => { saveDraft({ payment: f.value }); if (ui.errStep === 'pay') { ui.errs = {}; ui.errStep = null; } ctx.refresh(); });
      on(el, 'click', '[data-focus]', (e, b) => {
        const f = document.getElementById(b.dataset.focus);
        if (f) { f.focus(); f.scrollIntoView({ block: 'center' }); }
      });
      on(el, 'click', '[data-use]', (e, b) => {
        const a = store.get('addresses', []).find((x) => x.id === b.dataset.use);
        const ad = a && getDistrict(a.district);
        if (!a || !ad) return;
        saveDraft({ gov: ad.gov, district: ad.id, street: a.street || '', building: a.building || '', floor: a.floor || '', landmark: a.landmark || '', windowId: '' });
        store.set('district', ad.id);
        ui.errs = {}; ui.errStep = null;
        const msg = t('co.addr.used', { label: a.label || L(ad.n) });
        toast(msg); announce(msg);
        ctx.refresh();
      });
      on(el, 'click', '#co-wait', () => {
        const cur = draft();
        const dist = getDistrict(cur.district);
        const phone = normPhone(cur.phone);
        if (!dist) return;
        if (!phone) { go('help/delivery'); return; }
        const list = store.get('waitlist', []);
        if (!list.some((w) => w.district === dist.id && w.phone === phone)) { list.unshift({ district: dist.id, phone, at: Date.now() }); store.set('waitlist', list); }
        ui.waitDone = dist.id;
        announce(t('dist.wait.done', { name: L(dist.n) }));
        ctx.refresh();
      });
      on(el, 'click', '#co-demo-slot', () => {
        const cur = draft();
        if (cur.windowId) markSlotFull(cur.windowId);
        toast(t('co.demo.slot.done'), { timeout: 6000 }); announce(t('co.demo.slot.done'));
      });
      on(el, 'submit', '#co-form', (e, formEl) => {
        e.preventDefault();
        if (step === 'pay') { place(ctx); return; }
        const patch = {};
        formEl.querySelectorAll('[data-k]').forEach((f) => { patch[f.dataset.k] = f.type === 'checkbox' ? f.checked : f.value; });
        if (step === 'window') { const w = formEl.querySelector('input[name="win"]:checked'); patch.windowId = w ? w.value : ''; }
        let now = saveDraft(patch);
        ui.banner = null;
        const found = CHECK[step](now);
        if (Object.keys(found).length) { fail(ctx, step, found); return; }
        if (step === 'contact') now = saveDraft({ phone: normPhone(now.phone), name: now.name.trim(), email: now.email.trim() });
        ui.errs = {}; ui.errStep = null;
        go('checkout', { step: STEPS[STEPS.indexOf(step) + 1] });
      });
    },
  };
}

/* ---------------- stand-in for the payment provider's hosted page ---------------- */
function payPage(ctx) {
  const o = ctx.parts[1] ? getOrder(ctx.parts[1]) : null;
  if (!o) {
    return { title: t('pp.title'), cls: 'page-pay', html: html`<div class="container narrow">${emptyState({ top: true, ic: 'alert', title: t('pp.gone.t'), body: t('pp.gone.b'),
      actions: html`<a class="btn btn-primary" href="${href('track')}">${t('nav.track')}</a><a class="btn" href="${href('bag')}">${t('bag.view')}</a>` })}</div>` };
  }
  if (o.state !== 'payment_pending') return { redirect: ['order/' + o.token] };
  let resolved = false;
  const outs = [['paid', 'check'], ['declined', 'x'], ['uncertain', 'clock']];
  return {
    title: t('pp.title'), cls: 'page-pay',
    html: html`<div class="container narrow"><div class="pp-frame">
      <p class="pp-tag">${icon('eye', 'ic-s')}${t('pp.sim')}</p>
      <h1 class="page-title">${t('pp.title')}</h1>
      <p class="muted">${t('pp.sim.b')}</p>
      <dl class="kv totals pp-kv">
        <dt>${t('pp.merchant')}</dt><dd>${L(SITE.name)}</dd>
        <dt>${t('pp.order')}</dt><dd><bdi class="sku">${o.ref}</bdi></dd>
        <dt>${t('pp.method')}</dt><dd>${payMethod(o)}</dd>
        <dt class="totals-main">${t('pp.amount')}</dt><dd class="totals-main">${egp(o.totalP)}</dd>
      </dl>
      <p class="small">${icon('clock', 'ic-xs')} ${t('pp.hold', { n: CONFIG.holdMinutes })} ${exampleTag()}</p>
      <h2 class="h-small" id="pp-choose-h">${t('pp.choose')}</h2>
      <div class="pp-outs" role="group" aria-labelledby="pp-choose-h">
        ${outs.map(([k, ic]) => html`<button type="button" class="pp-out" id="pp-${k}" data-out="${k}">${icon(ic)}<span><strong>${t('pp.' + k)}</strong><span class="muted small">${t('pp.' + k + '.d')}</span></span></button>`)}
      </div>
      <button type="button" class="btn-text" id="pp-cancel">${t('pp.cancel')}</button>
    </div></div>`,
    mount(el) {
      on(el, 'click', '[data-out]', (e, b) => {
        if (resolved) return;
        resolved = true;
        const out = b.dataset.out;
        const d = draft();
        resolvePayment(o.token, out);
        const now = getOrder(o.token);
        if (out === 'paid' && now.state === 'confirmed') finishDraft(d, now);
        else if (out === 'declined') saveDraft({ attemptKey: '', attemptSig: '' });
        go('order/' + o.token, out === 'paid' && now.state === 'confirmed' ? { placed: 1 } : null, { replace: true });
      });
      on(el, 'click', '#pp-cancel', () => {
        if (resolved) return;
        resolved = true;
        resolvePayment(o.token, 'declined');
        saveDraft({ attemptKey: '', attemptSig: '' });
        toast(t('pp.cancelled')); announce(t('pp.cancelled'));
        go('checkout', { step: 'pay' }, { replace: true });
      });
    },
    unmount() {
      // Leaving any other way ends the attempt and releases the hold. A language switch stays on this page, so it is left alone.
      if (resolved) return;
      const r = parseHash();
      if (r.parts[0] === 'pay' && r.parts[1] === o.token) return;
      const now = getOrder(o.token);
      if (now && now.state === 'payment_pending') { resolvePayment(o.token, 'declined'); if (store.get('checkoutDraft', null)) saveDraft({ attemptKey: '', attemptSig: '' }); }
    },
  };
}

export default function (ctx) { return ctx.key === 'pay' ? payPage(ctx) : checkoutPage(ctx); }
