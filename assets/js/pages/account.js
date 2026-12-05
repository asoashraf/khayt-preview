// account.js : optional account area. Everything works on this device without signing in.
import { html, raw, t, L, lang, addStrings, href, egp, fmtDate, fmtDateTime, nf, store, toast, announce, on, icon, uid, openDialog, normDigits } from '../core.js';
import { crumbs, note, emptyState, field, normPhone, maskPhone } from '../ui.js';
import { stateLabel, statusPill, stateKind } from '../orderui.js';
import { DISTRICTS, GOVS, getDistrict, getProduct, COLORS, sizeLabel } from '../data.js';
import { orders, measurements, fitPref, deleteMeasurements, saved, exportLocalData, wipeLocalData } from '../shop.js';

addStrings({
  'ac.title': ['Account', 'حسابي'],
  'ac.sub': ['Signing in is optional. Your bag, saved pieces, sizes and orders work on this device without an account.', 'تسجيل الدخول اختياري. الشنطة والمحفوظات والمقاسات والطلبات شغالة على الجهاز ده من غير حساب.'],
  'ac.tabsLabel': ['Account sections', 'أقسام الحساب'],
  'ac.tab.orders': ['Orders', 'الطلبات'], 'ac.tab.addresses': ['Addresses', 'العناوين'], 'ac.tab.sizes': ['Sizes and fit', 'المقاسات والقصّة'],
  'ac.tab.alerts': ['Stock alerts', 'تنبيهات المخزون'], 'ac.tab.preferences': ['Preferences', 'التفضيلات'], 'ac.tab.privacy': ['Privacy and data', 'الخصوصية والبيانات'],
  'ac.d.orders': ['Track orders, swaps and returns placed on this device.', 'تابع الطلبات والتبديلات والمرتجعات اللي اتعملت من الجهاز ده.'],
  'ac.d.addresses': ['Save delivery addresses for a faster checkout.', 'احفظ عناوين التوصيل عشان تطلب أسرع.'],
  'ac.d.sizes': ['Your measurements and fit preference, kept on this device.', 'قياساتك والقصّة اللي بتحبها، متخزنة على الجهاز ده.'],
  'ac.d.alerts': ['Back in stock and drop alerts you asked for.', 'تنبيهات رجوع المخزون والإصدارات الجديدة اللي طلبتها.'],
  'ac.d.preferences': ['Language, motion and what we may send you.', 'اللغة والحركة وإيه اللي نقدر نبعتهولك.'],
  'ac.d.privacy': ['Download or delete what this browser stores.', 'نزّل أو امسح اللي المتصفح ده مخزّنه.'],
  'ac.latest': ['Latest order', 'آخر طلب'], 'ac.viewOrder': ['View order', 'شوف الطلب'],

  'ac.si.h': ['Sign in', 'تسجيل الدخول'],
  'ac.si.body': ['No password. We send a one-time code to your mobile or email.', 'من غير باسورد. بنبعت كود لمرة واحدة على موبايلك أو إيميلك.'],
  'ac.si.contact': ['Mobile number or email', 'رقم الموبايل أو الإيميل'], 'ac.si.send': ['Send me a sign-in code', 'ابعتلي كود الدخول'],
  'ac.si.err': ['Enter an Egyptian mobile number like 01012345678, or an email like name@example.com.', 'اكتب رقم موبايل مصري زي 01012345678، أو إيميل زي name@example.com.'],
  'ac.si.preview': ['Preview: no code is sent. Enter any 4 digits.', 'معاينة: مفيش كود بيتبعت. اكتب أي 4 أرقام.'],
  'ac.si.codeFor': ['Code for {who}', 'الكود لـ{who}'], 'ac.si.code': ['4-digit code', 'كود من 4 أرقام'], 'ac.si.verify': ['Sign in', 'ادخل'],
  'ac.si.codeErr': ['Enter 4 digits.', 'اكتب 4 أرقام.'], 'ac.si.change': ['Use a different number or email', 'استخدم رقم أو إيميل تاني'],
  'ac.si.done': ['Signed in as {who}.', 'دخلت باسم {who}.'], 'ac.si.as': ['Signed in as {who}', 'داخل باسم {who}'],
  'ac.si.out': ['Sign out', 'خروج'], 'ac.si.outDone': ['Signed out. Your bag and saved pieces stay on this device.', 'خرجت. الشنطة والمحفوظات فاضلين على الجهاز ده.'],
  'ac.si.since': ['Since {when}', 'من {when}'],

  'ac.or.cap': ['Orders placed on this device, newest first', 'الطلبات اللي اتعملت من الجهاز ده، الأحدث الأول'],
  'ac.or.ref': ['Order', 'الطلب'], 'ac.or.date': ['Date', 'التاريخ'], 'ac.or.state': ['Status', 'الحالة'], 'ac.or.total': ['Total', 'الإجمالي'], 'ac.or.open': ['Details', 'التفاصيل'],
  'ac.or.empty': ['No orders yet', 'لسه مفيش طلبات'], 'ac.or.emptyB': ['Orders you place on this device show up here.', 'الطلبات اللي هتعملها من الجهاز ده هتظهر هنا.'],
  'ac.shop': ['Go to the shop', 'روح للمتجر'],

  'ac.ad.note': ['Editing or deleting an address never changes an order already placed. To change a delivery, open the order.', 'تعديل أو مسح عنوان عمره ما يغيّر طلب اتعمل خلاص. لو عايز تغيّر توصيل، افتح الطلب.'],
  'ac.ad.add': ['Add an address', 'ضيف عنوان'], 'ac.ad.editH': ['Edit address', 'تعديل العنوان'], 'ac.ad.newH': ['New address', 'عنوان جديد'],
  'ac.ad.label': ['Label', 'اسم العنوان'], 'ac.ad.labelHint': ['For example Home or Work', 'مثلاً البيت أو الشغل'], 'ac.ad.name': ['Name for the rider', 'الاسم للمندوب'],
  'ac.ad.district': ['District', 'المنطقة'], 'ac.ad.choose': ['Choose district', 'اختار المنطقة'], 'ac.ad.street': ['Street', 'الشارع'],
  'ac.ad.building': ['Building', 'العمارة'], 'ac.ad.floor': ['Floor and flat', 'الدور والشقة'], 'ac.ad.landmark': ['Landmark', 'علامة مميزة'],
  'ac.ad.save': ['Save address', 'احفظ العنوان'], 'ac.ad.cancel': ['Cancel', 'إلغاء'], 'ac.ad.edit': ['Edit {label}', 'عدّل {label}'], 'ac.ad.del': ['Delete {label}', 'امسح {label}'],
  'ac.ad.editS': ['Edit', 'تعديل'], 'ac.ad.delS': ['Delete', 'مسح'],
  'ac.ad.err.label': ['Give this address a label.', 'اكتب اسم للعنوان.'], 'ac.ad.err.name': ['Enter a name.', 'اكتب الاسم.'],
  'ac.ad.err.district': ['Choose a district.', 'اختار المنطقة.'], 'ac.ad.err.street': ['Enter the street.', 'اكتب الشارع.'], 'ac.ad.err.building': ['Enter the building number or name.', 'اكتب رقم أو اسم العمارة.'],
  'ac.ad.errSum': ['Check {n} fields below.', 'راجع {n} خانات تحت.'],
  'ac.ad.saved': ['Address saved.', 'العنوان اتحفظ.'], 'ac.ad.deleted': ['Address deleted.', 'العنوان اتمسح.'], 'ac.ad.restored': ['Address restored.', 'العنوان رجع.'],
  'ac.ad.empty': ['No saved addresses yet. You can also type one at checkout.', 'لسه مفيش عناوين محفوظة. تقدر كمان تكتب العنوان وإنت بتطلب.'],
  'ac.ad.covered': ['We deliver here', 'بنوصّل هنا'], 'ac.ad.notCovered': ['Not covered yet', 'لسه مش متغطية'],

  'ac.sz.h': ['Measurements on this device', 'القياسات على الجهاز ده'],
  'ac.sz.private': ['These never leave this device and are never shared with brands or riders.', 'القياسات دي عمرها ما بتخرج من الجهاز ده ولا بتتشارك مع البراندات أو المناديب.'],
  'ac.sz.height': ['Height', 'الطول'], 'ac.sz.chest': ['Chest', 'الصدر'], 'ac.sz.waist': ['Waist', 'الوسط'], 'ac.sz.hips': ['Hips', 'الأرداف'], 'ac.sz.weight': ['Weight', 'الوزن'],
  'ac.sz.notSet': ['Not added', 'مش متضاف'], 'ac.sz.none': ['No measurements saved on this device yet.', 'لسه مفيش قياسات محفوظة على الجهاز ده.'],
  'ac.sz.pref': ['Fit preference', 'القصّة اللي بتحبها'], 'ac.sz.edit': ['Edit in the Fitting Room', 'عدّل في غرفة القياس'],
  'ac.sz.del': ['Delete measurements from this device', 'امسح القياسات من الجهاز ده'],
  'ac.sz.confirmT': ['Delete your measurements?', 'تمسح قياساتك؟'],
  'ac.sz.confirmB': ['Your height, chest, waist, hips and weight are removed from this browser. Your bag, saved pieces and orders stay.', 'الطول والصدر والوسط والأرداف والوزن هيتمسحوا من المتصفح ده. الشنطة والمحفوظات والطلبات هيفضلوا.'],
  'ac.sz.confirm': ['Delete measurements', 'امسح القياسات'], 'ac.sz.deleted': ['Measurements deleted from this device.', 'القياسات اتمسحت من الجهاز ده.'],
  'ac.sz.failed': ['Measurements could not be deleted. Try again.', 'القياسات ما اتمسحتش. جرّب تاني.'],
  'ac.sz.outfits': ['Saved outfits: {n}', 'أطقم محفوظة: {n}'], 'ac.sz.seeSaved': ['See saved', 'شوف المحفوظات'],

  'ac.al.note': ['Alerts are opt-in and only about the piece you chose. They are separate from marketing and stop when you remove them.', 'التنبيهات باختيارك وبس عن القطعة اللي اخترتها. منفصلة عن الإعلانات وبتقف أول ما تشيلها.'],
  'ac.al.cap': ['Stock and drop alerts', 'تنبيهات المخزون والإصدارات'], 'ac.al.item': ['Piece', 'القطعة'], 'ac.al.color': ['Colour', 'اللون'], 'ac.al.size': ['Size', 'المقاس'],
  'ac.al.since': ['Since', 'من'], 'ac.al.remove': ['Remove', 'شيل'], 'ac.al.removeL': ['Remove alert for {name}', 'شيل التنبيه لـ{name}'], 'ac.al.any': ['Any', 'أي'],
  'ac.al.removed': ['Alert removed.', 'التنبيه اتشال.'], 'ac.al.empty': ['No alerts. On a sold-out size, choose Notify me to add one.', 'مفيش تنبيهات. على مقاس خالص، اختار بلّغني عشان تضيف واحد.'],
  'ac.al.gone': ['Item no longer listed', 'القطعة مش معروضة تاني'],

  'ac.pr.lang': ['Language', 'اللغة'], 'ac.pr.motion': ['Reduce motion', 'قلّل الحركة'],
  'ac.pr.motionHint': ['Turns off page and 3D animations on this device.', 'بيقفل حركة الصفحات والـ3D على الجهاز ده.'],
  'ac.pr.consentH': ['What we may send you', 'إيه اللي نقدر نبعتهولك'],
  'ac.pr.consentNote': ['Order, delivery and return messages are always sent; they are not marketing. Everything below is off unless you turn it on.', 'رسايل الطلب والتوصيل والمرتجعات بتتبعت دايماً، ودي مش إعلانات. كل اللي تحت مقفول إلا لو شغّلته.'],
  'ac.pr.analytics': ['Help improve the site with anonymous usage data', 'ساعد في تحسين الموقع ببيانات استخدام من غير اسم'],
  'ac.pr.marketing': ['Send me offers and new drops', 'ابعتولي عروض وإصدارات جديدة'],
  'ac.pr.saved': ['Preference saved on this device.', 'التفضيل اتحفظ على الجهاز ده.'],

  'ac.pv.dl': ['Download my data', 'نزّل بياناتي'], 'ac.pv.dlHint': ['A JSON file with everything this browser stores for the site.', 'ملف JSON فيه كل اللي المتصفح ده مخزّنه للموقع.'],
  'ac.pv.dlDone': ['Your data file was created.', 'ملف بياناتك اتعمل.'],
  'ac.pv.wipe': ['Delete everything stored in this browser', 'امسح كل حاجة متخزنة في المتصفح ده'],
  'ac.pv.wipeT': ['Delete everything in this browser?', 'تمسح كل حاجة في المتصفح ده؟'],
  'ac.pv.wipeB': ['Your bag, saved pieces, measurements, addresses, alerts, preferences and the orders shown on this device are removed. This cannot be undone.', 'الشنطة والمحفوظات والقياسات والعناوين والتنبيهات والتفضيلات والطلبات اللي ظاهرة على الجهاز ده هتتمسح. مش هينفع ترجّعها.'],
  'ac.pv.wipeGo': ['Delete everything', 'امسح كل حاجة'], 'ac.pv.wiped': ['Everything stored in this browser was deleted.', 'كل اللي كان متخزن في المتصفح ده اتمسح.'],
  'ac.pv.wipeFail': ['Some data could not be deleted. Try again.', 'في بيانات ما اتمسحتش. جرّب تاني.'],
  'ac.pv.keep': ['What the business must keep and what you can delete', 'إيه اللي لازم الشركة تحتفظ بيه وإيه اللي تقدر تمسحه'],
  'ac.pv.keepB': ['In the real service, order, payment, refund and tax records must be kept for the period the law requires, even if you close your account. Optional profile data such as measurements, saved pieces, addresses, alerts and preferences can be deleted at any time. A deletion or export request from an account needs you to confirm it is you first.', 'في الخدمة الحقيقية، سجلات الطلبات والدفع والاستردادات والضرايب لازم تتحفظ المدة اللي القانون بيطلبها، حتى لو قفلت حسابك. بيانات البروفايل الاختيارية زي القياسات والمحفوظات والعناوين والتنبيهات والتفضيلات تقدر تمسحها في أي وقت. طلب المسح أو التنزيل من حساب محتاج تأكيد إنك إنت الأول.'],
  'ac.cancel': ['Cancel', 'إلغاء'],
});
addStrings({
  'ac.sz.p.closer': ['Closer to the body', 'أقرب للجسم'],
  'ac.sz.p.designed': ['As the brand designed it', 'زي ما البراند مصممها'],
  'ac.sz.p.roomier': ['Roomier', 'أوسع'],
  'ac.si.sinceShort': ['Signed in since {when}', 'داخل من {when}'],
  'ac.ad.errH': ['There is a problem', 'في مشكلة'],
  'ac.ad.lines': ['Address for {label}', 'عنوان {label}'],
  'ac.pr.current': ['current', 'الحالية'],
});

const TABS = ['orders', 'addresses', 'sizes', 'alerts', 'preferences', 'privacy'];
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const MEASURES = ['height', 'chest', 'waist', 'hips', 'weight'];
const AD_FIELDS = ['label', 'name', 'district', 'street', 'building', 'floor', 'landmark'];
const AD_REQUIRED = ['label', 'name', 'district', 'street', 'building'];

// Kept between re-renders so a typed value and its error survive ctx.refresh().
let si = { step: 'contact', value: '', contact: '', err: false, codeErr: false, focus: '' };
let ad = null;

const accountRec = () => store.get('account', null);
const addresses = () => store.get('addresses', []);
const alerts = () => store.get('alerts', []);
const isPhone = (c) => /^01\d{9}$/.test(c);
function maskEmail(e) {
  const [u, d] = String(e).split('@');
  return (u.length <= 2 ? u[0] : u.slice(0, 2)) + '•••@' + d;
}
const who = (c) => (isPhone(c) ? maskPhone(c) : maskEmail(c));
const newestOrders = () => orders().slice().sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
const ariaCur = (on) => raw(on ? 'aria-current="page"' : '');
const focusSoon = (el, sel) => requestAnimationFrame(() => { const f = el.querySelector(sel); if (f) f.focus(); });

function signCard() {
  const acc = accountRec();
  if (acc) {
    return html`<section class="ac-card ac-signed" aria-labelledby="ac-si-h">
      <div>
        <h2 class="ac-h2" id="ac-si-h">${t('ac.si.as', { who: who(acc.contact) })}</h2>
        ${acc.at ? html`<p class="muted ac-small">${t('ac.si.sinceShort', { when: fmtDateTime(acc.at) })}</p>` : ''}
      </div>
      <button type="button" class="btn btn-s" data-act="signout">${t('ac.si.out')}</button>
    </section>`;
  }
  if (si.step === 'code') {
    return html`<section class="ac-card" aria-labelledby="ac-si-h">
      <h2 class="ac-h2" id="ac-si-h">${t('ac.si.h')}</h2>
      ${note(t('ac.si.preview'), 'warn')}
      <form class="ac-si-form" data-form="code" novalidate>
        ${field({ id: 'ac-si-code', label: t('ac.si.codeFor', { who: who(si.contact) }), type: 'text', inputmode: 'numeric', autocomplete: 'one-time-code', ltr: true, attrs: 'maxlength="4"', error: si.codeErr ? t('ac.si.codeErr') : '' })}
        <div class="row">
          <button type="submit" class="btn btn-ink">${t('ac.si.verify')}</button>
          <button type="button" class="btn-text" data-act="si-change">${t('ac.si.change')}</button>
        </div>
      </form>
    </section>`;
  }
  return html`<section class="ac-card" aria-labelledby="ac-si-h">
    <h2 class="ac-h2" id="ac-si-h">${t('ac.si.h')}</h2>
    <p class="muted">${t('ac.si.body')}</p>
    <form class="ac-si-form" data-form="contact" novalidate>
      ${field({ id: 'ac-si-contact', label: t('ac.si.contact'), value: si.value, type: 'text', inputmode: 'email', autocomplete: 'username', ltr: true, error: si.err ? t('ac.si.err') : '' })}
      <button type="submit" class="btn btn-ink">${t('ac.si.send')}</button>
    </form>
  </section>`;
}

function tabNav(cur) {
  return html`<nav class="ac-tabs" aria-label="${t('ac.tabsLabel')}"><ul>${TABS.map((k) => html`<li><a href="${href('account/' + k)}" ${ariaCur(k === cur)}>${t('ac.tab.' + k)}</a></li>`)}</ul></nav>`;
}

function orderRowCard(o) {
  return html`<div class="ac-card ac-latest">
    <div class="spread"><h2 class="ac-h2">${t('ac.latest')}</h2>${statusPill(stateLabel(o), stateKind(o))}</div>
    <p class="ac-ref"><bdi>${o.ref}</bdi> <span class="muted">${fmtDate(o.createdAt)}</span> ${egp(o.totalP)}</p>
    <a class="btn btn-s" href="${href('order/' + o.token)}">${t('ac.viewOrder')}</a>
  </div>`;
}

function overview() {
  const latest = newestOrders()[0];
  return html`
    <ul class="ac-overview">${TABS.map((k) => html`<li><a class="ac-tile" href="${href('account/' + k)}">
      <span class="ac-tile-name">${t('ac.tab.' + k)}</span>
      <span class="ac-tile-desc">${t('ac.d.' + k)}</span>
      <span class="ac-tile-go">${icon('chevron', 'ic-s')}</span></a></li>`)}</ul>
    ${latest ? orderRowCard(latest) : ''}`;
}

function ordersTab() {
  const list = newestOrders();
  if (!list.length) return emptyState({ ic: 'receipt', title: t('ac.or.empty'), body: t('ac.or.emptyB'), actions: html`<a class="btn btn-ink" href="${href('shop')}">${t('ac.shop')}</a>` });
  return html`<div class="table-wrap"><table class="ac-table">
    <caption>${t('ac.or.cap')}</caption>
    <thead><tr><th scope="col">${t('ac.or.ref')}</th><th scope="col">${t('ac.or.date')}</th><th scope="col">${t('ac.or.state')}</th><th scope="col" class="ac-num">${t('ac.or.total')}</th><th scope="col"><span class="sr-only">${t('ac.or.open')}</span></th></tr></thead>
    <tbody>${list.map((o) => html`<tr>
      <th scope="row"><bdi>${o.ref}</bdi></th>
      <td>${fmtDate(o.createdAt)}</td>
      <td>${statusPill(stateLabel(o), stateKind(o))}</td>
      <td class="ac-num">${egp(o.totalP)}</td>
      <td><a href="${href('order/' + o.token)}">${t('ac.or.open')}<span class="sr-only"> <bdi>${o.ref}</bdi></span></a></td>
    </tr>`)}</tbody>
  </table></div>`;
}

function coveragePill(d) {
  return d && d.zone ? statusPill(t('ac.ad.covered'), 'ok') : statusPill(t('ac.ad.notCovered'), 'warn');
}

function districtSelect(v, err) {
  const id = 'ad-district';
  return html`<div class="field${err ? ' has-error' : ''}">
    <label for="${id}">${t('ac.ad.district')}</label>
    <select id="${id}" name="district" ${raw(err ? `aria-invalid="true" aria-describedby="${id}-err"` : '')}>
      <option value="">${t('ac.ad.choose')}</option>
      ${GOVS.map((g) => {
        const ds = DISTRICTS.filter((d) => d.gov === g.id);
        return ds.length ? html`<optgroup label="${L(g.n)}">${ds.map((d) => html`<option value="${d.id}" ${raw(d.id === v ? 'selected' : '')}>${L(d.n)} (${t(d.zone ? 'ac.ad.covered' : 'ac.ad.notCovered')})</option>`)}</optgroup>` : '';
      })}
    </select>
    ${err ? html`<p class="error" id="${id}-err">${icon('alert', 'ic-xs')}<span>${err}</span></p>` : ''}
  </div>`;
}

function addressForm() {
  const v = ad.v, e = ad.errs || {};
  const errKeys = AD_REQUIRED.filter((k) => e[k]);
  const f = (k, opts = {}) => field({ id: 'ad-' + k, label: t('ac.ad.' + k), value: v[k] || '', error: e[k] ? t('ac.ad.err.' + k) : '', ...opts });
  return html`<form class="ac-card ac-adform" data-form="address" novalidate aria-labelledby="ad-form-h">
    <h2 class="ac-h2" id="ad-form-h">${t(ad.id ? 'ac.ad.editH' : 'ac.ad.newH')}</h2>
    ${errKeys.length ? html`<div class="error-summary" role="alert" tabindex="-1" id="ad-errsum">
      <h2>${t('ac.ad.errSum', { n: errKeys.length })}</h2>
      <ul>${errKeys.map((k) => html`<li><a href="#ad-${k}" data-jump="ad-${k}">${t('ac.ad.err.' + k)}</a></li>`)}</ul>
    </div>` : ''}
    ${f('label', { hint: t('ac.ad.labelHint') })}
    ${f('name', { autocomplete: 'name' })}
    ${districtSelect(v.district || '', e.district ? t('ac.ad.err.district') : '')}
    ${f('street', { autocomplete: 'address-line1' })}
    <div class="ac-two">${f('building')}${f('floor', { optional: true })}</div>
    ${f('landmark', { optional: true })}
    <div class="row">
      <button type="submit" class="btn btn-ink">${t('ac.ad.save')}</button>
      <button type="button" class="btn" data-act="ad-cancel">${t('ac.ad.cancel')}</button>
    </div>
  </form>`;
}

function addressesTab() {
  const list = addresses();
  return html`${note(t('ac.ad.note'))}
    ${ad ? addressForm() : html`<button type="button" class="btn btn-ink ac-add" data-act="ad-new">${icon('plus', 'ic-s')}${t('ac.ad.add')}</button>`}
    ${list.length ? html`<ul class="ac-addr">${list.map((a) => {
      const d = getDistrict(a.district);
      return html`<li class="ac-card">
        <div class="spread"><h3 class="ac-h3">${a.label}</h3>${coveragePill(d)}</div>
        <p class="ac-lines" aria-label="${t('ac.ad.lines', { label: a.label })}">
          <span>${a.name}</span>
          <span>${[a.street, a.building, a.floor].filter(Boolean).join(', ')}</span>
          ${a.landmark ? html`<span class="muted">${a.landmark}</span>` : ''}
          <span>${d ? L(d.n) : ''}</span>
        </p>
        <div class="row">
          <button type="button" class="btn btn-s" id="ad-edit-${a.id}" data-act="ad-edit" data-id="${a.id}" aria-label="${t('ac.ad.edit', { label: a.label })}">${icon('edit', 'ic-s')}${t('ac.ad.editS')}</button>
          <button type="button" class="btn btn-s" data-act="ad-del" data-id="${a.id}" aria-label="${t('ac.ad.del', { label: a.label })}">${icon('trash', 'ic-s')}${t('ac.ad.delS')}</button>
        </div>
      </li>`;
    })}</ul>` : (ad ? '' : html`<p class="ac-empty">${t('ac.ad.empty')}</p>`)}`;
}

function sizesTab() {
  const m = measurements();
  const has = !!(m && MEASURES.some((k) => m[k] != null && m[k] !== ''));
  const out = saved().outfits || [];
  const pref = fitPref();
  return html`<section class="ac-card" aria-labelledby="sz-h">
      <h2 class="ac-h2" id="sz-h">${t('ac.sz.h')}</h2>
      ${has ? html`<dl class="kv">${MEASURES.map((k) => html`<div><dt>${t('ac.sz.' + k)}</dt><dd>${m[k] != null && m[k] !== '' ? html`<bdi>${nf(m[k])} ${t(k === 'weight' ? 'c.kg' : 'c.cm')}</bdi>` : html`<span class="muted">${t('ac.sz.notSet')}</span>`}</dd></div>`)}
        <div><dt>${t('ac.sz.pref')}</dt><dd>${t('ac.sz.p.' + (['closer', 'designed', 'roomier'].includes(pref) ? pref : 'designed'))}</dd></div></dl>`
      : html`<p class="ac-empty">${t('ac.sz.none')}</p>`}
      <p class="muted ac-small">${t('ac.sz.private')}</p>
      <div class="row">
        <a class="btn btn-ink" href="${href('fitting-room')}">${icon('ruler', 'ic-s')}${t('ac.sz.edit')}</a>
        ${has ? html`<button type="button" class="btn" id="sz-del" data-act="sz-del">${icon('trash', 'ic-s')}${t('ac.sz.del')}</button>` : ''}
      </div>
    </section>
    <p class="ac-outfits">${t('ac.sz.outfits', { n: out.length })} <a href="${href('saved')}">${t('ac.sz.seeSaved')}</a></p>`;
}

function alertsTab() {
  const list = alerts();
  return html`${note(t('ac.al.note'))}
    ${list.length ? html`<div class="table-wrap"><table class="ac-table">
      <caption>${t('ac.al.cap')}</caption>
      <thead><tr><th scope="col">${t('ac.al.item')}</th><th scope="col">${t('ac.al.color')}</th><th scope="col">${t('ac.al.size')}</th><th scope="col">${t('ac.al.since')}</th><th scope="col"><span class="sr-only">${t('ac.al.remove')}</span></th></tr></thead>
      <tbody>${list.map((a, i) => {
        const p = getProduct(a.slug);
        const name = p ? L(p.name) : t('ac.al.gone');
        const col = a.color && COLORS[a.color] ? L(COLORS[a.color].n) : t('ac.al.any');
        return html`<tr>
          <th scope="row">${p ? html`<a href="${href('product/' + p.slug, { color: a.color || null, size: a.size || null })}">${name}</a>` : html`<span class="muted">${name}</span>`}</th>
          <td>${col}</td>
          <td>${a.size ? sizeLabel(a.size, lang()) : t('ac.al.any')}</td>
          <td>${a.at ? fmtDate(a.at) : ''}</td>
          <td><button type="button" class="btn btn-s" data-act="al-del" data-i="${i}" aria-label="${t('ac.al.removeL', { name })}">${t('ac.al.remove')}</button></td>
        </tr>`;
      })}</tbody></table></div>`
    : html`<p class="ac-empty">${t('ac.al.empty')}</p>`}`;
}

function preferencesTab() {
  const c = store.get('consent', {}) || {};
  const cur = lang();
  const langLink = (l, label) => html`<li><a class="btn btn-s" href="${href('account/preferences', null, l)}" hreflang="${l}" lang="${l}" ${ariaCur(l === cur)}>${label}</a></li>`;
  return html`<section class="ac-card" aria-labelledby="pr-lang-h">
      <h2 class="ac-h2" id="pr-lang-h">${t('ac.pr.lang')}</h2>
      <ul class="row ac-langs">${langLink('en', 'English')}${langLink('ar', 'العربية')}</ul>
    </section>
    <section class="ac-card" aria-labelledby="pr-motion-h">
      <h2 class="ac-h2" id="pr-motion-h">${t('ac.pr.motion')}</h2>
      <label class="check-row"><input type="checkbox" id="pr-motion" data-pref="motion" aria-describedby="pr-motion-hint" ${raw(store.get('reduceMotion', false) ? 'checked' : '')}><span>${t('ac.pr.motion')}</span></label>
      <p class="hint" id="pr-motion-hint">${t('ac.pr.motionHint')}</p>
    </section>
    <fieldset class="ac-card">
      <legend class="ac-h2">${t('ac.pr.consentH')}</legend>
      <p class="muted ac-small">${t('ac.pr.consentNote')}</p>
      <label class="check-row"><input type="checkbox" id="pr-analytics" data-pref="analytics" ${raw(c.analytics ? 'checked' : '')}><span>${t('ac.pr.analytics')}</span></label>
      <label class="check-row"><input type="checkbox" id="pr-marketing" data-pref="marketing" ${raw(c.marketing ? 'checked' : '')}><span>${t('ac.pr.marketing')}</span></label>
    </fieldset>`;
}

function privacyTab() {
  return html`<section class="ac-card">
      <button type="button" class="btn btn-ink" data-act="pv-dl" aria-describedby="pv-dl-hint">${icon('download', 'ic-s')}${t('ac.pv.dl')}</button>
      <p class="hint" id="pv-dl-hint">${t('ac.pv.dlHint')}</p>
    </section>
    <section class="ac-card ac-danger">
      <button type="button" class="btn" id="pv-wipe" data-act="pv-wipe">${icon('trash', 'ic-s')}${t('ac.pv.wipe')}</button>
    </section>
    <section class="ac-card" aria-labelledby="pv-keep-h">
      <h2 class="ac-h2" id="pv-keep-h">${t('ac.pv.keep')}</h2>
      <p>${t('ac.pv.keepB')}</p>
    </section>`;
}

const BODIES = { orders: ordersTab, addresses: addressesTab, sizes: sizesTab, alerts: alertsTab, preferences: preferencesTab, privacy: privacyTab };

function readAddress(form) {
  const v = {};
  AD_FIELDS.forEach((k) => { const el = form.querySelector('#ad-' + k); v[k] = el ? el.value.trim() : ''; });
  return v;
}

function confirmDialog({ title, body, goLabel, onGo }) {
  openDialog({
    title,
    body: html`<p>${body}</p>`,
    footer: html`<div class="row"><button type="button" class="btn" data-close="1" data-autofocus>${t('ac.cancel')}</button><button type="button" class="btn btn-primary" data-act="confirm">${goLabel}</button></div>`,
    onMount: (panel, close) => {
      panel.querySelector('[data-act="confirm"]').addEventListener('click', () => onGo(close));
    },
  });
}

function say(msg, opts) { toast(msg, opts); announce(msg); }

function download() {
  const data = JSON.stringify(exportLocalData(), null, 2);
  const blob = new Blob([data], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `khayt-device-data-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  say(t('ac.pv.dlDone'));
}

const resetSignIn = (focus = '') => { si = { step: 'contact', value: '', contact: '', err: false, codeErr: false, focus }; };

function mount(el, ctx) {
  if (si.focus) { focusSoon(el, si.focus); si.focus = ''; }
  if (ad && ad.focus) { focusSoon(el, ad.focus); ad.focus = ''; }

  on(el, 'submit', 'form[data-form]', (e, form) => {
    e.preventDefault();
    const kind = form.dataset.form;
    if (kind === 'contact') {
      const value = form.querySelector('#ac-si-contact').value.trim();
      const phone = normPhone(value);
      const email = !phone && EMAIL.test(value) ? value.toLowerCase() : null;
      if (!phone && !email) { si = { ...si, value, err: true, focus: '#ac-si-contact' }; ctx.refresh(); return; }
      si = { step: 'code', value, contact: phone || email, err: false, codeErr: false, focus: '#ac-si-code' };
      announce(t('ac.si.preview'));
      ctx.refresh();
    } else if (kind === 'code') {
      const code = normDigits(form.querySelector('#ac-si-code').value).replace(/\s/g, '');
      if (!/^\d{4}$/.test(code)) { si = { ...si, codeErr: true, focus: '#ac-si-code' }; ctx.refresh(); return; }
      const contact = si.contact;
      store.set('account', { contact, at: Date.now() });
      resetSignIn('h1');
      say(t('ac.si.done', { who: who(contact) }));
      ctx.refresh();
    } else if (kind === 'address') {
      const v = readAddress(form);
      const errs = {};
      AD_REQUIRED.forEach((k) => { if (!v[k]) errs[k] = true; });
      if (v.district && !getDistrict(v.district)) errs.district = true;
      if (Object.keys(errs).length) { ad = { ...ad, v, errs, focus: '#ad-errsum' }; ctx.refresh(); return; }
      const list = addresses();
      const rec = { id: ad.id || uid(10), ...v };
      const i = list.findIndex((a) => a.id === rec.id);
      if (i >= 0) list[i] = rec; else list.push(rec);
      store.set('addresses', list);
      ad = null;
      say(t('ac.ad.saved'));
      ctx.refresh();
    }
  });

  on(el, 'click', '[data-jump]', (e, a) => {
    e.preventDefault();
    const f = el.querySelector('#' + a.dataset.jump);
    if (f) f.focus();
  });

  on(el, 'click', '[data-act]', (e, b) => {
    const act = b.dataset.act;
    if (act === 'signout') {
      store.del('account');
      resetSignIn('#ac-si-h');
      say(t('ac.si.outDone'));
      ctx.refresh();
    } else if (act === 'si-change') {
      si = { ...si, step: 'contact', codeErr: false, focus: '#ac-si-contact' };
      ctx.refresh();
    } else if (act === 'ad-new') {
      ad = { id: null, v: {}, errs: {}, focus: '#ad-label' };
      ctx.refresh();
    } else if (act === 'ad-edit') {
      const a = addresses().find((x) => x.id === b.dataset.id);
      if (!a) return;
      ad = { id: a.id, v: { ...a }, errs: {}, focus: '#ad-label' };
      ctx.refresh();
    } else if (act === 'ad-cancel') {
      ad = null;
      ctx.refresh();
    } else if (act === 'ad-del') {
      const list = addresses();
      const i = list.findIndex((x) => x.id === b.dataset.id);
      if (i < 0) return;
      const [gone] = list.splice(i, 1);
      store.set('addresses', list);
      if (ad && ad.id === gone.id) ad = null;
      ctx.refresh();
      say(t('ac.ad.deleted'), {
        action: {
          label: t('c.undo'),
          fn: () => {
            const now = addresses();
            if (!now.some((x) => x.id === gone.id)) { now.splice(Math.min(i, now.length), 0, gone); store.set('addresses', now); }
            say(t('ac.ad.restored'));
            ctx.refresh();
          },
        },
      });
    } else if (act === 'sz-del') {
      confirmDialog({
        title: t('ac.sz.confirmT'), body: t('ac.sz.confirmB'), goLabel: t('ac.sz.confirm'),
        onGo: (close) => {
          try { deleteMeasurements(); } catch { close(); say(t('ac.sz.failed')); return; }
          close(true);
          say(t('ac.sz.deleted'));
          ctx.refresh();
          focusSoon(document, '#sz-h');
        },
      });
    } else if (act === 'al-del') {
      const list = alerts();
      const i = Number(b.dataset.i);
      if (!list[i]) return;
      list.splice(i, 1);
      store.set('alerts', list);
      say(t('ac.al.removed'));
      ctx.refresh();
    } else if (act === 'pv-dl') {
      download();
    } else if (act === 'pv-wipe') {
      confirmDialog({
        title: t('ac.pv.wipeT'), body: t('ac.pv.wipeB'), goLabel: t('ac.pv.wipeGo'),
        onGo: (close) => {
          try { wipeLocalData(); } catch { close(); say(t('ac.pv.wipeFail')); return; }
          resetSignIn();
          ad = null;
          close(true);
          say(t('ac.pv.wiped'));
          ctx.go('');
        },
      });
    }
  });

  on(el, 'change', 'input[data-pref]', (e, box) => {
    const k = box.dataset.pref;
    if (k === 'motion') {
      if (box.checked) store.set('reduceMotion', true); else store.del('reduceMotion');
    } else {
      const c = { analytics: false, marketing: false, ...(store.get('consent', {}) || {}) };
      c[k] = box.checked;
      c.at = Date.now();
      store.set('consent', c);
    }
    announce(t('ac.pr.saved'));
  });
}

export default function (ctx) {
  const [, tab, extra] = ctx.parts;
  if (extra || (tab && !TABS.includes(tab))) return null;
  if (tab !== 'addresses') ad = null;
  const home = { href: href(''), label: t('c.home') };
  const head = (title, sub) => html`<h1 class="page-title" tabindex="-1">${title}</h1>${sub ? html`<p class="page-sub">${sub}</p>` : ''}`;
  if (!tab) {
    return {
      title: t('ac.title'), cls: 'page-account', mount,
      html: html`<div class="container mid">
        ${crumbs([home, { label: t('ac.title') }])}
        ${head(t('ac.title'), t('ac.sub'))}
        ${signCard()}
        <nav aria-label="${t('ac.tabsLabel')}">${overview()}</nav>
      </div>`,
    };
  }
  const label = t('ac.tab.' + tab);
  return {
    title: `${label} · ${t('ac.title')}`, cls: 'page-account', mount,
    html: html`<div class="container mid">
      ${crumbs([home, { href: href('account'), label: t('ac.title') }, { label }])}
      ${head(label, t('ac.d.' + tab))}
      ${signCard()}
      <div class="ac-layout">
        ${tabNav(tab)}
        <div class="ac-body">${BODIES[tab]()}</div>
      </div>
    </div>`,
  };
}
