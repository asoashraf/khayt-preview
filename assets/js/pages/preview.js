// preview.js : the review guide the founders open first. It says in plain words what is
// real in this front-end preview, what is simulated in the browser and what is invented,
// then walks the reader through the nine paths worth clicking (blueprint sections 01, 15).
import { html, t, addStrings, href, L, icon, nf, on, toast, announce, openDialog } from '../core.js';
import { note, exampleTag } from '../ui.js';
import { CONFIG, SITE } from '../data.js';
import { orders, bagRaw, saved, wipeLocalData } from '../shop.js';

addStrings({
  'pv.title': ['Review guide', 'دليل المراجعة'],
  'pv.sub': ['Read this before you click around. It takes two minutes and it saves you from testing something that was never meant to be real yet.', 'اقرا ده قبل ما تلف في الموقع. ياخد دقيقتين ويوفّر عليك إنك تجرّب حاجة أصلاً مش المفروض تكون حقيقية لسه.'],

  'pv.what': ['What this is', 'ده إيه'],
  'pv.w1': ['A front-end preview of the website, hosted as plain static files. There is no server, no database and no company account behind it.', 'معاينة للواجهة الأمامية للموقع، متحمّلة كملفات ثابتة بس. مفيش سيرفر ولا داتابيز ولا حساب شركة وراها.'],
  'pv.w2': ['Everything a server would normally own is acted out in your browser, and everything it remembers is kept in this browser only. Open the same link on another phone and you start from zero.', 'كل حاجة السيرفر عادة بيتولاها بتتمثّل في البراوزر بتاعك، وكل اللي بيتفضل متحفظ في البراوزر ده بس. افتح نفس اللينك على موبايل تاني وهتبدأ من الصفر.'],
  'pv.w3': ['It is here so you can judge the screens, the words and the flow before anyone writes a backend.', 'موجودة عشان تحكم على الشاشات والكلام وترتيب الخطوات قبل ما حد يكتب أي باك إند.'],

  'pv.split': ['Real and simulated', 'حقيقي ومحاكاة'],
  'pv.real': ['Real in this preview', 'حقيقي في المعاينة دي'],
  'pv.realNote': ['You can judge these as if they were live.', 'تقدر تحكم عليها كأنها شغالة فعلاً.'],
  'pv.sim': ['Simulated in the browser only', 'محاكاة في البراوزر بس'],
  'pv.simNote': ['These behave correctly, but nothing leaves your phone.', 'دي بتتصرف صح، بس مفيش حاجة بتطلع من موبايلك.'],
  'pv.r1': ['Both languages, with a full right to left layout in Arabic.', 'اللغتين، وبتخطيط كامل من اليمين للشمال في العربي.'],
  'pv.r2': ['Navigation, the header, the footer and every link between screens.', 'التنقل والهيدر والفوتر وكل لينك بين الشاشات.'],
  'pv.r3': ['Search, including Arabic aliases, so hoodie and هودي find the same pieces.', 'البحث، وفيه المرادفات بالعربي، فـhoodie وهودي بيلاقوا نفس القطع.'],
  'pv.r4': ['Filters and sorting on the shop and the brand pages.', 'الفلاتر والترتيب في المتجر وصفحات البراندات.'],
  'pv.r5': ['Product pages: colours, sizes, measurement tables and fit notes.', 'صفحات المنتج: الألوان والمقاسات وجداول القياسات وملاحظات القصّة.'],
  'pv.r6': ['The 3D avatar and the 3D garments. That is real 3D drawn by your device, not a video.', 'الأفاتار 3D والقطع 3D. ده 3D حقيقي بيرسمه جهازك، مش فيديو.'],
  'pv.r7': ['Size suggestions calculated from the measurements you type and the measured garments.', 'ترشيح المقاس محسوب من القياسات اللي بتكتبها ومن القطع المقاسة.'],
  'pv.r8': ['Bag maths in piastres, including how one order discount is split across lines.', 'حساب الشنطة بالقرش، وفيه كمان إزاي خصم الطلب بيتقسّم على القطع.'],
  'pv.r9': ['The full guest checkout screens: contact, address, delivery window, payment choice, result.', 'شاشات الشراء كزائر كاملة: البيانات والعنوان ومعاد التوصيل واختيار الدفع والنتيجة.'],
  'pv.r10': ['Order tracking, the swap flow and the refund flow, including the states and the wording.', 'تتبّع الطلب وخطوات التبديل والاسترداد، وفيها الحالات والصياغة.'],
  'pv.r11': ['The staff and brand screens, with the same rules the real ones would follow.', 'شاشات الفريق والبراندات، وبنفس القواعد اللي الحقيقية هتمشي بيها.'],
  'pv.s1': ['Stock. Quantities come from a fixed example ledger in your browser.', 'المخزون. الكميات من سجل مثال ثابت في البراوزر بتاعك.'],
  'pv.s2': ['The payment provider. No card page exists and no money can move.', 'مقدم خدمة الدفع. مفيش صفحة كروت ومفيش فلوس تتحرك.'],
  'pv.s3': ['Delivery windows, the cutoff and the fee. All example values.', 'مواعيد التوصيل وآخر وقت والرسوم. كلها قيم كمثال.'],
  'pv.s4': ['Orders. They are created and advanced in this browser, and nobody packs anything.', 'الطلبات. بتتعمل وبتتقدّم في البراوزر ده، ومحدش بيعبّي حاجة.'],
  'pv.s5': ['Messages. No SMS, no WhatsApp and no email is sent, in any flow.', 'الرسايل. مفيش SMS ولا واتساب ولا إيميل بيتبعت، في أي خطوة.'],
  'pv.s6': ['Accounts and sign-in. There is no real identity behind any screen.', 'الحسابات وتسجيل الدخول. مفيش هوية حقيقية ورا أي شاشة.'],
  'pv.s7': ['Staff logins. The staff screens open without a password on purpose, so you can review them.', 'دخول الفريق. شاشات الفريق بتفتح من غير باسوورد بقصد، عشان تقدر تراجعها.'],
  'pv.fict': ['Invented for the preview', 'متألّف للمعاينة'],
  'pv.f1': ['Brand names, product names, prices, stock numbers, reviews and creators are all fictional. No real label agreed to anything.', 'أسامي البراندات والمنتجات والأسعار وأرقام المخزون والتقييمات وصنّاع المحتوى كلها متألّفة. مفيش براند حقيقي وافق على أي حاجة.'],
  'pv.f2': ['{name} is a working name only, picked so the screens have something to show. The final name is still open.', '{name} اسم مؤقت بس، متختار عشان الشاشات يكون عندها حاجة تعرضها. والاسم النهائي لسه مفتوح.'],

  'pv.paths': ['Try these paths', 'جرّب الخطوات دي'],
  'pv.pathsNote': ['Nine short runs. Each one has one thing to look at. Use the button, then come back here.', 'تسع جولات قصيرة. كل واحدة فيها حاجة واحدة تركّز عليها. استخدم الزر وبعدين ارجع هنا.'],
  'pv.p1.t': ['Search in Arabic', 'ابحث بالعربي'],
  'pv.p1.g': ['Type an Arabic word and see that it finds the same pieces as the English one.', 'اكتب كلمة عربي وشوف إنها بتلاقي نفس القطع زي الإنجليزي.'],
  'pv.p1.b': ['Search for هودي', 'ابحث عن هودي'],
  'pv.p2.t': ['Filter by colour and size', 'فلتر باللون والمقاس'],
  'pv.p2.g': ['Check that the filter chips, the result count and the back button all stay in step.', 'اتأكد إن شيبسات الفلتر وعدد النتايج وزر الرجوع كلهم ماشيين مع بعض.'],
  'pv.p2.b': ['Black, size M', 'أسود، مقاس M'],
  'pv.p3.t': ['A product page with 3D', 'صفحة منتج فيها 3D'],
  'pv.p3.g': ['Read the measurement table and the fit note before you open 3D, and see what a shopper without 3D still gets.', 'اقرا جدول القياسات وملاحظة القصّة قبل ما تفتح الـ3D، وشوف المتسوّق اللي من غير 3D بياخد إيه.'],
  'pv.p3.b': ['Open the Box Tee', 'افتح تيشيرت بوكس'],
  'pv.p4.t': ['The 3D fitting room', 'غرفة القياس 3D'],
  'pv.p4.g': ['Change the measurements and watch the shape and the size note change. No photo is ever asked for.', 'غيّر القياسات وشوف الشكل وملاحظة المقاس بيتغيّروا. وعمرها ما تطلب صورة.'],
  'pv.p4.b': ['Open the fitting room', 'افتح غرفة القياس'],
  'pv.p5.t': ['Shop a whole look', 'اشتري لوك كامل'],
  'pv.p5.g': ['See how a creator look turns into several pieces in one bag, and what happens when one piece is out of stock.', 'شوف إزاي لوك صانع المحتوى بيتحول لكذا قطعة في شنطة واحدة، وإيه اللي يحصل لما قطعة تكون خلصت.'],
  'pv.p5.b': ['Open East Side Weekend', 'افتح ويك إند شرق القاهرة'],
  'pv.p6.t': ['A sold-out size', 'مقاس خلص'],
  'pv.p6.g': ['Box Tee in black, size M, is out of stock in the example ledger. Look at how the page says so without hiding the size.', 'تيشيرت بوكس أسود مقاس M خالص في سجل المثال. بص على إزاي الصفحة بتقول كده من غير ما تخفي المقاس.'],
  'pv.p6.b': ['Open the sold-out variant', 'افتح المقاس اللي خلص'],
  'pv.p7.t': ['Guest checkout with cash', 'شراء كزائر بالكاش'],
  'pv.p7.g': ['Add a piece, go through the four checkout steps and pay cash at the door. No account is ever required.', 'ضيف قطعة، وامشي في خطوات الدفع الأربعة واختار كاش عند الباب. ومفيش حساب مطلوب أبداً.'],
  'pv.p7.b': ['Open the bag', 'افتح الشنطة'],
  'pv.p8.t': ['The uncertain payment path', 'مسار الدفع غير المؤكد'],
  'pv.p8.g': ['Choose card at checkout, then pick the uncertain outcome on the payment screen. The order should say we are checking, and never invite a second payment.', 'اختار كارت في الدفع، وبعدين اختار النتيجة غير المؤكدة في شاشة الدفع. الطلب المفروض يقول إننا بنتأكد، وعمره ما يطلب منك تدفع تاني.'],
  'pv.p8.b': ['Start a card checkout', 'ابدأ دفع بالكارت'],
  'pv.p9.t': ['Swap a size after delivery', 'بدّل مقاس بعد الاستلام'],
  'pv.p9.g': ['Place an order, open it, use the preview controls to advance it to Delivered, then choose Exchange. Watch the replacement and the pickup window get reserved together.', 'اعمل طلب، افتحه، استخدم تحكّمات المعاينة عشان توصّله لحالة تم التوصيل، وبعدين اختار تبديل. وشوف البديل والمعاد بيتحجزوا مع بعض.'],
  'pv.p9.b': ['Find an order', 'لاقي طلب'],
  'pv.step': ['Path {n}', 'الخطوة {n}'],

  'pv.promos': ['Example promo codes', 'أكواد خصم كمثال'],
  'pv.promosNote': ['Type one of these in the bag to see how a discount is split across lines and how a refund follows the line and not the full price.', 'اكتب واحد منهم في الشنطة عشان تشوف إزاي الخصم بيتقسّم على القطع وإزاي الاسترداد بيمشي على سطر القطعة مش على السعر الكامل.'],
  'pv.promoCode': ['Code', 'الكود'], 'pv.promoWhat': ['What it does', 'بيعمل إيه'],

  'pv.open': ['What still needs your decision', 'إيه اللي لسه مستني قرارك'],
  'pv.openNote': ['The site works around each of these. None of them blocks a review, and all of them block a launch.', 'الموقع ماشي حوالين كل واحدة من دي. مفيش واحدة منهم بتوقّف المراجعة، وكلهم بيوقّفوا الإطلاق.'],
  'pv.o1': ['The final brand name. Everything on screen uses a working name.', 'الاسم النهائي للبراند. كل اللي على الشاشة بيستخدم اسم مؤقت.'],
  'pv.o2': ['The legal seller, the tax treatment and the receipt format.', 'البائع القانوني والمعاملة الضريبية وشكل الفاتورة.'],
  'pv.o3': ['The real delivery zones, fees, windows and cutoff from the delivery owner.', 'مناطق التوصيل الحقيقية والرسوم والمواعيد وآخر وقت من مسؤول التوصيل.'],
  'pv.o4': ['The return and exchange rules, approved by counsel against Egyptian consumer law.', 'قواعد الاسترجاع والتبديل، معتمدة من المستشار القانوني مقابل قانون حماية المستهلك المصري.'],
  'pv.o5': ['The payment provider, the accepted methods and any cash limit.', 'مقدم خدمة الدفع والطرق المقبولة وأي حد للكاش.'],
  'pv.o6': ['An Egyptian Arabic editor to pass over every line. The Arabic here is a working draft written by the build.', 'محرر عربي مصري يمر على كل سطر. العربي هنا مسوّدة شغل مكتوبة مع البناء.'],

  'pv.reset': ['Reset preview data', 'امسح بيانات المعاينة'],
  'pv.resetNote': ['Everything you did is stored in this browser. Reset it to review the site again as a first-time shopper.', 'كل اللي عملته متحفظ في البراوزر ده. امسحه عشان تراجع الموقع تاني كأنك متسوّق لأول مرة.'],
  'pv.stOrders': ['Orders stored', 'طلبات متحفظة'],
  'pv.stBag': ['Bag lines', 'سطور في الشنطة'],
  'pv.stSaved': ['Saved items', 'قطع محفوظة'],
  'pv.resetBtn': ['Reset preview data', 'امسح بيانات المعاينة'],
  'pv.resetQ': ['Reset the preview?', 'نمسح المعاينة؟'],
  'pv.resetBody': ['This clears the bag, saved items, measurements, orders, cases and settings from this browser. It cannot be undone.', 'ده بيمسح الشنطة والمحفوظات والقياسات والطلبات والتيكيتات والإعدادات من البراوزر ده. ومش ممكن يترجع.'],
  'pv.resetYes': ['Reset it', 'امسح'],
  'pv.resetDone': ['Preview data reset. You are a first-time shopper again.', 'بيانات المعاينة اتمسحت. بقيت متسوّق لأول مرة تاني.'],
});

const PATHS = [
  { n: 1, to: ['search', { q: 'هودي' }] },
  { n: 2, to: ['shop', { color: 'black', size: 'M' }] },
  { n: 3, to: ['product/box-tee'] },
  { n: 4, to: ['fitting-room', { p: 'box-tee', color: 'offwhite', size: 'L' }] },
  { n: 5, to: ['looks/east-side-weekend'] },
  { n: 6, to: ['product/box-tee', { color: 'black', size: 'M' }] },
  { n: 7, to: ['bag'] },
  { n: 8, to: ['checkout'] },
  { n: 9, to: ['track'] },
];
const REAL = ['pv.r1', 'pv.r2', 'pv.r3', 'pv.r4', 'pv.r5', 'pv.r6', 'pv.r7', 'pv.r8', 'pv.r9', 'pv.r10', 'pv.r11'];
const SIM = ['pv.s1', 'pv.s2', 'pv.s3', 'pv.s4', 'pv.s5', 'pv.s6', 'pv.s7'];
const OPEN = ['pv.o1', 'pv.o2', 'pv.o3', 'pv.o4', 'pv.o5', 'pv.o6'];
const col = (titleText, hint, keys, mark) => html`<section class="pv-col" aria-labelledby="pv-col-${mark}">
  <h3 id="pv-col-${mark}">${titleText}</h3>
  <p class="pv-col-note">${hint}</p>
  <ul class="pv-col-list">${keys.map((k) => html`<li><span class="pv-mark" aria-hidden="true">${icon(mark === 'real' ? 'check' : 'info', 'ic-s')}</span>${t(k)}</li>`)}</ul>
</section>`;

export default function (ctx) {
  const promos = Object.entries(CONFIG.promos);
  const counts = { orders: orders().length, bag: bagRaw().length, saved: saved().items.length };
  return {
    title: t('pv.title'),
    cls: 'page-preview',
    html: html`<div class="container mid pv-wrap">
      <h1 class="page-title">${t('pv.title')}</h1>
      <p class="page-sub">${t('pv.sub')}</p>

      <section class="pv-sec" aria-labelledby="pv-what-h">
        <h2 id="pv-what-h">${t('pv.what')}</h2>
        <p>${t('pv.w1')}</p><p>${t('pv.w2')}</p><p>${t('pv.w3')}</p>
      </section>

      <section class="pv-sec" aria-labelledby="pv-split-h">
        <h2 id="pv-split-h">${t('pv.split')}</h2>
        <div class="pv-cols">
          ${col(t('pv.real'), t('pv.realNote'), REAL, 'real')}
          ${col(t('pv.sim'), t('pv.simNote'), SIM, 'sim')}
        </div>
        <h3>${t('pv.fict')}</h3>
        <p>${t('pv.f1')}</p>
        <p>${t('pv.f2', { name: L(SITE.name) })}</p>
      </section>

      <section class="pv-sec" aria-labelledby="pv-paths-h">
        <h2 id="pv-paths-h">${t('pv.paths')}</h2>
        <p class="muted">${t('pv.pathsNote')}</p>
        <ol class="pv-paths">${PATHS.map((p) => html`<li class="pv-path">
          <p class="pv-path-k">${t('pv.step', { n: p.n })}</p>
          <h3>${t(`pv.p${p.n}.t`)}</h3>
          <p>${t(`pv.p${p.n}.g`)}</p>
          <a class="btn btn-s" href="${href(p.to[0], p.to[1])}">${t(`pv.p${p.n}.b`)}${icon('chevron', 'ic-s')}</a>
        </li>`)}</ol>
      </section>

      <section class="pv-sec" aria-labelledby="pv-promos-h">
        <h2 id="pv-promos-h">${t('pv.promos')} ${exampleTag()}</h2>
        <p class="muted">${t('pv.promosNote')}</p>
        <div class="table-wrap"><table>
          <thead><tr><th scope="col">${t('pv.promoCode')}</th><th scope="col">${t('pv.promoWhat')}</th></tr></thead>
          <tbody>${promos.map(([code, p]) => html`<tr><th scope="row"><bdi class="pv-code">${code}</bdi></th><td>${L(p.n)}</td></tr>`)}</tbody>
        </table></div>
      </section>

      <section class="pv-sec" aria-labelledby="pv-open-h">
        <h2 id="pv-open-h">${t('pv.open')}</h2>
        <p class="muted">${t('pv.openNote')}</p>
        <ol class="pv-open">${OPEN.map((k) => html`<li>${t(k)}</li>`)}</ol>
      </section>

      <section class="pv-sec" aria-labelledby="pv-reset-h">
        <h2 id="pv-reset-h">${t('pv.reset')}</h2>
        <p>${t('pv.resetNote')}</p>
        <dl class="kv pv-stats">
          <dt>${t('pv.stOrders')}</dt><dd>${nf(counts.orders)}</dd>
          <dt>${t('pv.stBag')}</dt><dd>${nf(counts.bag)}</dd>
          <dt>${t('pv.stSaved')}</dt><dd>${nf(counts.saved)}</dd>
        </dl>
        <button type="button" class="btn" id="pv-reset">${icon('reset', 'ic-s')}${t('pv.resetBtn')}</button>
      </section>

      ${note(t('banner.text'))}
    </div>`,
    mount(el) {
      on(el, 'click', '#pv-reset', () => {
        openDialog({
          title: t('pv.resetQ'), id: 'pv-reset-dialog',
          body: html`<p>${t('pv.resetBody')}</p>`,
          footer: html`<button type="button" class="btn" data-close="1">${t('c.cancel')}</button>
            <button type="button" class="btn btn-primary" id="pv-reset-yes" data-autofocus>${t('pv.resetYes')}</button>`,
          onMount(panel, close) {
            panel.querySelector('#pv-reset-yes').addEventListener('click', () => {
              wipeLocalData();
              close();
              toast(t('pv.resetDone'));
              announce(t('pv.resetDone'));
              ctx.refresh();
            });
          },
        });
      });
    },
  };
}
