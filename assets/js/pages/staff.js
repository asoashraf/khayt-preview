// staff.js : minimum staff and brand workspaces (blueprint section 10) as mock dashboards
// over the same browser-stored data the shop uses.
import { html, raw, esc, t, L, lang, addStrings, href, egp, egpText, fmtDate, fmtDateTime, nf, store, toast, announce, on, icon, uid, hasString, normDigits } from '../core.js';
import { crumbs, note, exampleTag, field, maskPhone } from '../ui.js';
import { stateLabel, payLabel, payMethod, eventLabel, byLabel, windowLabel, windowText, orderLine, orderTotals, timeline, statusPill, stateKind, retStateLabel, retKindLabel } from '../orderui.js';
import { BRANDS, PRODUCTS, LOOKS, CREATORS, REVIEW_MIN, CONFIG, COLORS, getProduct, getBrand, getVariant, getDistrict, sizeLabel } from '../data.js';
import { FIT_RULES } from '../fit.js';
import {
  orders, getOrder, available, stockRow, productAvailable, colorAvailable, advanceOrder, failDelivery, markSlotFull, deliveryQuote,
  cases, replyCase, cancelOrder, canCancel, resolvePayment, reconcileCod, advanceReturn, lineRefundP,
} from '../shop.js';
addStrings({
  'sf.title': ['Staff and brand workspaces', 'مساحات الفريق والبراندات'],
  'sf.kicker': ['Workspace preview', 'معاينة مساحة شغل'],
  'sf.intro': ['Minimum screens for each team, working on the same data stored in this browser. Place an order in the shop and it shows up here. Actions here show up on the shopper’s order page.', 'أقل شاشات محتاجها كل فريق، شغالة على نفس البيانات المتخزنة في المتصفح ده. اطلب أوردر من المتجر وهيظهر هنا. واللي تعمله هنا هيظهر في صفحة طلب العميل.'],
  'sf.realNote': ['In the real build these are separate tools. Each one needs a named staff or brand account, a multi-factor sign-in and the right role. They are open here only so the flows can be reviewed.', 'في النسخة الحقيقية دي أدوات منفصلة. كل واحدة محتاجة حساب باسم الموظف أو البراند، ودخول بخطوتين تحقق، والصلاحية المناسبة. مفتوحة هنا بس عشان المراجعة.'],
  'sf.rolePageNote': ['Open for review only. The real screen needs a staff sign-in with multi-factor and this role.', 'مفتوحة للمراجعة بس. الشاشة الحقيقية محتاجة دخول موظف بخطوتين تحقق والصلاحية دي.'],
  'sf.rolesH': ['Roles', 'الأدوار'],
  'sf.open': ['Open', 'افتح'], 'sf.can': ['Can:', 'يقدر:'], 'sf.cannot': ['Cannot:', 'ما يقدرش:'],
  'sf.tabsLabel': ['{role} screens', 'شاشات {role}'],
  'sf.role.brand': ['Brand partner', 'شريك البراند'], 'sf.role.merch': ['Merchandising', 'المرشندايزنج'], 'sf.role.fc': ['Fulfilment centre', 'المخزن'],
  'sf.role.dispatch': ['Dispatch and riders', 'التوصيل والمناديب'], 'sf.role.support': ['Customer support', 'خدمة العملاء'], 'sf.role.finance': ['Finance', 'الحسابات'], 'sf.role.admin': ['Admin and security', 'الإدارة والأمان'],
  'sf.can.brand': ['see its own label’s products, stock, sales, returns and example statements, and propose offers.', 'يشوف منتجات ومخزون ومبيعات ومرتجعات البراند بتاعه بس وكشوف حساب كمثال، ويقترح عروض.'],
  'sf.cannot.brand': ['edit sellable quantities, approve its own offers, or see shopper names, contacts, addresses, payments or measurements.', 'يعدّل الكميات المتاحة للبيع، أو يوافق على عروضه، أو يشوف أسماء العملاء أو أرقامهم أو عناوينهم أو الدفع أو القياسات.'],
  'sf.can.merch': ['review the catalogue, switch single 3D assets on or off, check looks, reviews and size rules, and approve or reject offers.', 'يراجع الكتالوج، ويقفل أو يفتح الـ3D لقطعة واحدة، ويراجع اللوكات والتقييمات وقواعد المقاسات، ويوافق أو يرفض العروض.'],
  'sf.cannot.merch': ['change stock counts, change a size rule without review, or hide genuine negative reviews.', 'يغيّر أرقام المخزون، أو يغيّر قاعدة مقاسات من غير مراجعة، أو يخفي تقييمات سلبية حقيقية.'],
  'sf.can.fc': ['pick and pack against the exact SKU, read the stock ledger and movements, and inspect returns before they go back on sale.', 'يجمّع ويغلّف على الـSKU بالظبط، ويقرا دفتر المخزون والحركات، ويفحص المرتجعات قبل ما ترجع للبيع.'],
  'sf.cannot.fc': ['change prices, payments, refunds or delivery windows.', 'يغيّر الأسعار أو الدفع أو الاستردادات أو مواعيد التوصيل.'],
  'sf.can.dispatch': ['hand parcels to riders, record deliveries, failed attempts and door swaps, and mark example windows full.', 'يسلّم الطرود للمناديب، ويسجّل التسليم والمحاولات الفاشلة والتبديل عند الباب، ويقفل مواعيد المثال لما تتملي.'],
  'sf.cannot.dispatch': ['change order lines, release refunds or edit stock counts. Riders see only district, first name and a masked phone.', 'يغيّر محتوى الطلب، أو يطلع استردادات، أو يعدّل المخزون. المندوب بيشوف المنطقة والاسم الأول ورقم متخبي بس.'],
  'sf.can.support': ['read order, payment and return history, reply to cases, cancel before picking and record a provider payment result.', 'يقرا تاريخ الطلب والدفع والمرتجعات، ويرد على البلاغات، ويلغي قبل التجميع، ويسجّل نتيجة الدفع من مقدم الخدمة.'],
  'sf.cannot.support': ['release refunds, or ask shoppers for card details, measurements or screenshots in public.', 'يطلّع استردادات، أو يطلب من العميل بيانات الكارت أو القياسات أو سكرين شوت في مكان عام.'],
  'sf.can.finance': ['reconcile payments and rider cash, move refunds with the provider and read seller balances.', 'يراجع المدفوعات وكاش المناديب، ويمشّي الاستردادات مع مقدم الخدمة، ويقرا أرصدة البراندات.'],
  'sf.cannot.finance': ['change orders, stock or delivery, or treat a delivered order as cash received.', 'يغيّر الطلبات أو المخزون أو التوصيل، أو يعتبر الطلب اللي اتسلّم كاش وصل.'],
  'sf.can.admin': ['manage role accounts, pause new orders, read versioned config and the audit log.', 'يدير حسابات الأدوار، ويوقف الطلبات الجديدة، ويقرا الإعدادات بنسخها وسجل التغييرات.'],
  'sf.cannot.admin': ['use a shared administrator password or sign in as a shopper.', 'يستخدم باسورد أدمن مشترك أو يدخل كأنه عميل.'],

  'sf.tab.brand.overview': ['Overview', 'نظرة عامة'], 'sf.tab.brand.products': ['Products', 'المنتجات'], 'sf.tab.brand.stock': ['Stock', 'المخزون'],
  'sf.tab.brand.sales': ['Sales and returns', 'المبيعات والمرتجعات'], 'sf.tab.brand.settlement': ['Settlement', 'كشف الحساب'], 'sf.tab.brand.offers': ['Offers', 'العروض'],
  'sf.tab.merch.catalogue': ['Catalogue', 'الكتالوج'], 'sf.tab.merch.qa3d': ['3D QA', 'مراجعة الـ3D'], 'sf.tab.merch.looks': ['Looks', 'اللوكات'],
  'sf.tab.merch.reviews': ['Reviews', 'التقييمات'], 'sf.tab.merch.sizes': ['Size rules', 'قواعد المقاسات'], 'sf.tab.merch.offers': ['Offers', 'العروض'],
  'sf.tab.fc.pick': ['Pick and pack', 'التجميع والتغليف'], 'sf.tab.fc.stock': ['Stock ledger', 'دفتر المخزون'], 'sf.tab.fc.movements': ['Movements', 'حركات المخزون'], 'sf.tab.fc.returns': ['Returns inspection', 'فحص المرتجعات'],
  'sf.tab.dispatch.queue': ['Day queue', 'طابور اليوم'], 'sf.tab.dispatch.pickups': ['Swaps and pickups', 'التبديل والاستلام'], 'sf.tab.dispatch.capacity': ['Capacity', 'السعة'],
  'sf.tab.support.cases': ['Cases', 'البلاغات'], 'sf.tab.support.orders': ['Orders', 'الطلبات'],
  'sf.tab.finance.payments': ['Payments', 'المدفوعات'], 'sf.tab.finance.cod': ['Cash on delivery', 'الدفع عند الاستلام'], 'sf.tab.finance.refunds': ['Refunds', 'الاستردادات'], 'sf.tab.finance.balances': ['Seller balances', 'أرصدة البراندات'],
  'sf.tab.admin.users': ['Users and roles', 'المستخدمين والصلاحيات'], 'sf.tab.admin.flags': ['Flags', 'المفاتيح'], 'sf.tab.admin.config': ['Config', 'الإعدادات'], 'sf.tab.admin.audit': ['Audit', 'سجل التغييرات'],

  // common columns and words
  'sf.col.ref': ['Order', 'الطلب'], 'sf.col.date': ['Date', 'التاريخ'], 'sf.col.time': ['Time', 'الوقت'], 'sf.col.style': ['Style', 'الموديل'], 'sf.col.brand': ['Brand', 'البراند'],
  'sf.col.colors': ['Colours', 'الألوان'], 'sf.col.sizes': ['Sizes', 'المقاسات'], 'sf.col.size': ['Size', 'المقاس'], 'sf.col.color': ['Colour', 'اللون'], 'sf.col.qty': ['Qty', 'الكمية'],
  'sf.col.3d': ['3D status', 'حالة الـ3D'], 'sf.col.measured': ['Measured', 'متقاس'], 'sf.col.sku': ['SKU', 'SKU'], 'sf.col.onhand': ['On hand', 'موجود فعلاً'],
  'sf.col.alloc': ['Allocated', 'محجوز لطلبات'], 'sf.col.hold': ['Held for swaps', 'محجوز لتبديل'], 'sf.col.quar': ['Quarantine', 'تحت الفحص'], 'sf.col.avail': ['Available', 'متاح للبيع'],
  'sf.col.net': ['Net value', 'القيمة الصافية'], 'sf.col.returned': ['Returned', 'مرتجع'], 'sf.col.state': ['State', 'الحالة'], 'sf.col.action': ['Action', 'الإجراء'],
  'sf.col.window': ['Window', 'الميعاد'], 'sf.col.lines': ['Items', 'القطع'], 'sf.col.total': ['Total', 'الإجمالي'], 'sf.col.payment': ['Payment', 'الدفع'],
  'sf.col.method': ['Method', 'الطريقة'], 'sf.col.refunded': ['Refunded', 'اترد'], 'sf.col.field': ['Field', 'الخانة'], 'sf.col.delta': ['Change', 'التغيير'],
  'sf.col.reason': ['Reason', 'السبب'], 'sf.col.lifecycle': ['Lifecycle', 'دورة الحياة'], 'sf.col.why': ['Why', 'السبب'], 'sf.col.creator': ['Creator', 'صانع المحتوى'],
  'sf.col.paid': ['Paid partnership', 'شراكة مدفوعة'], 'sf.col.pieces': ['Pieces', 'القطع'], 'sf.col.instock': ['All pieces in stock', 'كل القطع متوفرة'],
  'sf.col.reviews': ['Reviews', 'التقييمات'], 'sf.col.shown': ['Rating shown', 'التقييم ظاهر'], 'sf.col.request': ['Request', 'الطلب'], 'sf.col.kind': ['Type', 'النوع'],
  'sf.col.collect': ['Collect', 'هيستلم'], 'sf.col.bring': ['Bring', 'هيجيب'], 'sf.col.district': ['District', 'المنطقة'], 'sf.col.name': ['First name', 'الاسم الأول'],
  'sf.col.phone': ['Phone', 'التليفون'], 'sf.col.cash': ['Cash to collect', 'الكاش المطلوب'], 'sf.col.case': ['Case', 'البلاغ'], 'sf.col.topic': ['Topic', 'الموضوع'],
  'sf.col.last': ['Last message', 'آخر رسالة'], 'sf.col.amount': ['Amount', 'المبلغ'], 'sf.col.event': ['Event', 'الحدث'], 'sf.col.by': ['By', 'بواسطة'],
  'sf.col.offer': ['Offer', 'العرض'], 'sf.col.discount': ['Discount', 'الخصم'], 'sf.col.dates': ['Dates', 'المدة'], 'sf.col.status': ['Status', 'الحالة'],
  'sf.col.role': ['Role', 'الدور'], 'sf.col.job': ['Job title (example)', 'المسمى الوظيفي (مثال)'], 'sf.col.scope': ['Scope', 'النطاق'], 'sf.col.mfa': ['Multi-factor sign-in', 'الدخول بخطوتين'],
  'sf.col.account': ['Account', 'الحساب'], 'sf.col.code': ['Code', 'الكود'], 'sf.col.desc': ['Description', 'الوصف'], 'sf.col.funded': ['Funded by', 'على حساب'],
  'sf.col.kept': ['Kept sales after discount share', 'المبيعات اللي اتبقت بعد نصيبها من الخصم'], 'sf.col.comm': ['Commission 20% (example)', 'عمولة 20٪ (مثال)'],
  'sf.col.balance': ['Example balance', 'رصيد كمثال'], 'sf.col.platDisc': ['Platform-funded discount', 'خصم على حساب المنصة'], 'sf.col.units': ['Units kept', 'القطع اللي اتبقت'],
  'sf.col.open': ['Open', 'مفتوح'],
  'sf.yes': ['Yes', 'أيوه'], 'sf.no': ['No', 'لأ'], 'sf.all': ['All brands', 'كل البراندات'], 'sf.dash': ['None', 'مفيش'],
  'sf.goShop': ['Go to the shop', 'روح للمتجر'],
  'sf.toast.state': ['{ref}: {state}', '{ref}: {state}'], 'sf.toast.ret': ['{id}: {state}', '{id}: {state}'],
  'sf.toast.nochange': ['Nothing changed. This item had already moved on, the list is now up to date.', 'مفيش حاجة اتغيّرت. الحالة كانت اتغيّرت قبل كده، والقايمة اتحدّثت.'],

  // brand
  'sf.br.pick': ['Brand shown', 'البراند المعروض'],
  'sf.br.pickHint': ['A real brand account sees only its own label. The picker exists only in this preview.', 'حساب البراند الحقيقي بيشوف البراند بتاعه بس. الاختيار ده موجود في المعاينة بس.'],
  'sf.br.styles': ['Styles live', 'موديلات معروضة'], 'sf.br.stylesOf': ['{n} of {all}', '{n} من {all}'], 'sf.br.units': ['Units available', 'قطع متاحة للبيع'],
  'sf.br.sold': ['Units sold (accepted orders)', 'قطع اتباعت (طلبات مقبولة)'], 'sf.br.ret': ['Units returned for refund', 'قطع رجعت باسترداد'], 'sf.br.swapped': ['Units swapped for another size', 'قطع اتبدّلت بمقاس تاني'],
  'sf.br.warnN': ['{n} SKUs have 0 or 1 unit available.', '{n} SKU متاح منهم 0 أو 1 بس.'], 'sf.br.seeStock': ['See stock', 'شوف المخزون'],
  'sf.br.dataNote': ['Sales figures come only from orders placed in this browser.', 'أرقام المبيعات جاية بس من الطلبات اللي اتعملت في المتصفح ده.'],
  'sf.br.productsCap': ['Styles of this brand in the catalogue', 'موديلات البراند ده في الكتالوج'],
  'sf.3d.ready': ['3D ready', 'الـ3D جاهز'], 'sf.3d.off': ['3D switched off', 'الـ3D مقفول'], 'sf.3d.none': ['No 3D yet', 'لسه مفيش 3D'],
  'sf.why.queue': ['Waiting in the 3D production queue', 'مستني دوره في تجهيز الـ3D'], 'sf.why.qa': ['Failed 3D quality check, being fixed', 'ما عداش مراجعة جودة الـ3D، بيتصلّح'],
  'sf.why.print': ['Printed artwork is not supported in 3D yet', 'الطباعة لسه مش مدعومة في الـ3D'], 'sf.why.na': ['3D not needed for this item type', 'النوع ده مش محتاج 3D'],
  'sf.br.stockNote': ['Read only. Sellable quantities come from the fulfilment centre ledger. The brand cannot edit them: it sends stock with a carton manifest and the FC counts it.', 'للقراية بس. الكميات المتاحة للبيع جاية من دفتر المخزن. البراند ما يقدرش يعدّلها: بيبعت البضاعة بقايمة الكراتين والمخزن بيعدّها.'],
  'sf.br.stockCap': ['Stock per SKU, from the fulfilment centre ledger', 'المخزون لكل SKU من دفتر المخزن'],
  'sf.br.replen': ['Replenish soon', 'محتاج يتزوّد قريب'], 'sf.br.replenOut': ['Out, replenish', 'خلص، محتاج يتزوّد'],
  'sf.br.salesNote': ['Order lines for this brand only. Shopper name, phone, address, payment and measurements are never shown to brands.', 'سطور الطلبات للبراند ده بس. اسم العميل وتليفونه وعنوانه والدفع والقياسات عمرها ما بتظهر للبراند.'],
  'sf.br.salesCap': ['Order lines, net value is the line price minus its share of any order discount', 'سطور الطلبات، والقيمة الصافية هي سعر السطر ناقص نصيبه من خصم الطلب'],
  'sf.br.salesEmpty': ['No orders for this brand yet. Place an order in the shop with one of its pieces to see it here.', 'لسه مفيش طلبات للبراند ده. اطلب قطعة منه من المتجر عشان تظهر هنا.'],
  'sf.br.stmtNote': ['Example statement. The 20% commission is a made-up rate for the preview. Only delivered orders count, and returned units reverse their sale and commission.', 'كشف حساب كمثال. عمولة الـ20٪ نسبة متخيّلة للمعاينة. الطلبات اللي اتسلّمت بس هي اللي بتتحسب، والقطع المرتجعة بيتلغي بيعها وعمولتها.'],
  'sf.br.stmtCap': ['Example settlement statement for {brand}', 'كشف حساب كمثال لـ{brand}'],
  'sf.st.gross': ['Delivered sales after discount share', 'مبيعات اتسلّمت بعد نصيبها من الخصم'], 'sf.st.returns': ['Returns reversed', 'مرتجعات اتلغت'],
  'sf.st.kept': ['Kept sales', 'المبيعات اللي اتبقت'], 'sf.st.commGross': ['Commission on delivered sales (20%, example)', 'العمولة على المبيعات المسلّمة (20٪، مثال)'],
  'sf.st.commRev': ['Commission reversed on returns', 'عمولة اتلغت على المرتجعات'], 'sf.st.due': ['Example amount due to the brand', 'المبلغ المستحق للبراند (مثال)'],
  'sf.st.platNote': ['Platform-funded discounts on kept units: {amt}. Shown separately, how they are settled is set in the seller contract.', 'خصومات على حساب المنصة على القطع اللي اتبقت: {amt}. معروضة لوحدها، وطريقة تسويتها بيحددها عقد البراند.'],
  'sf.st.empty': ['Nothing delivered yet. Place an order in the shop, then move it to Delivered in the dispatch screen.', 'لسه مفيش حاجة اتسلّمت. اطلب من المتجر، وبعدين وصّله لحالة اتسلّم من شاشة التوصيل.'],
  'sf.of.h': ['Propose an offer', 'اقترح عرض'], 'sf.of.title': ['Offer name', 'اسم العرض'], 'sf.of.style': ['Styles', 'الموديلات'], 'sf.of.allStyles': ['All styles of this brand', 'كل موديلات البراند'],
  'sf.of.pct': ['Discount, percent', 'الخصم بالنسبة المئوية'], 'sf.of.pctHint': ['Whole number from 5 to 70', 'رقم صحيح من 5 لـ70'], 'sf.of.from': ['Starts', 'يبدأ'], 'sf.of.to': ['Ends', 'ينتهي'],
  'sf.of.submit': ['Send for approval', 'ابعته للموافقة'],
  'sf.of.err.title': ['Give the offer a name.', 'اكتب اسم للعرض.'], 'sf.of.err.pct': ['Enter a whole number from 5 to 70.', 'اكتب رقم صحيح من 5 لـ70.'],
  'sf.of.err.from': ['Choose a start date.', 'اختار تاريخ البداية.'], 'sf.of.err.to': ['Choose an end date on or after the start date.', 'اختار تاريخ نهاية في نفس يوم البداية أو بعده.'],
  'sf.of.sent': ['Offer sent. Waiting for merchandising approval.', 'العرض اتبعت. مستني موافقة المرشندايزنج.'],
  'sf.of.note': ['A brand can propose offers but never approve its own. Approval here does not change any price in this preview.', 'البراند يقدر يقترح عروض بس عمره ما يوافق على عرضه. الموافقة هنا مش بتغيّر أي سعر في المعاينة.'],
  'sf.of.mine': ['Proposals from this brand', 'اقتراحات البراند ده'], 'sf.of.none': ['No proposals yet.', 'لسه مفيش اقتراحات.'],
  'sf.of.s.waiting': ['Waiting for merchandising approval', 'مستني موافقة المرشندايزنج'], 'sf.of.s.approved': ['Approved by merchandising', 'المرشندايزنج وافق'], 'sf.of.s.rejected': ['Rejected by merchandising', 'المرشندايزنج رفض'],
  'sf.of.range': ['{from} to {to}', 'من {from} لـ{to}'],

  // merch
  'sf.lc.live': ['Live', 'معروض'], 'sf.lc.soldout': ['Sold out', 'خلص'], 'sf.lc.archived': ['Archived', 'متأرشف'],
  'sf.mc.catCap': ['All styles, with sellability and 3D tracked separately', 'كل الموديلات، والبيع والـ3D متابعين كل واحد لوحده'],
  'sf.mc.qaNote': ['Switching one asset off only hides that product’s 3D view. The product stays on sale with its regular images and the rest of the site keeps working.', 'قفل ملف واحد بيخفي الـ3D بتاع المنتج ده بس. المنتج بيفضل معروض للبيع بصوره العادية وباقي الموقع شغال عادي.'],
  'sf.mc.qaCap': ['3D-ready styles', 'الموديلات اللي الـ3D بتاعها جاهز'], 'sf.mc.switch': ['3D view on for {name}', 'الـ3D شغال لـ{name}'],
  'sf.mc.on': ['3D turned on for {name}.', 'الـ3D اشتغل لـ{name}.'], 'sf.mc.offT': ['3D turned off for {name}. The product stays on sale.', 'الـ3D اتقفل لـ{name}. المنتج لسه معروض للبيع.'],
  'sf.mc.looksCap': ['Looks, with creator disclosure and stock of every piece', 'اللوكات مع الإفصاح عن صانع المحتوى ومخزون كل قطعة'],
  'sf.mc.outOf': ['No, out: {list}', 'لأ، خلصان: {list}'],
  'sf.mc.revNote': ['A rating shows only from {n} verified reviews. Brands cannot suppress or edit negative reviews; merchandising removes only reviews that break the published rules.', 'التقييم بيظهر بس من {n} تقييمات موثّقة. البراند ما يقدرش يخفي أو يعدّل تقييم سلبي، والمرشندايزنج بيشيل بس التقييمات اللي بتخالف القواعد المعلنة.'],
  'sf.mc.revCap': ['Example review counts per style', 'عدد التقييمات كمثال لكل موديل'], 'sf.mc.below': ['No, below {n}', 'لأ، أقل من {n}'],
  'sf.mc.rulesNote': ['Read only. Any change needs review and a new version number, because size suggestions shown to shoppers depend on it.', 'للقراية بس. أي تغيير محتاج مراجعة ورقم نسخة جديد، لأن ترشيحات المقاس للعملاء معتمدة عليه.'],
  'sf.mc.rulesV': ['Rule set version', 'نسخة القواعد'], 'sf.mc.rulesCap': ['Room in cm the garment should leave over the body, by fit (example rules)', 'المساحة بالسنتيمتر اللي القطعة لازم تسيبها فوق الجسم حسب القصّة (قواعد كمثال)'],
  'sf.mc.area': ['Area', 'المكان'], 'sf.mc.fit': ['Fit', 'القصّة'], 'sf.mc.min': ['From, cm', 'من، سم'], 'sf.mc.max': ['To, cm', 'لـ، سم'],
  'sf.mc.top': ['Chest, tops', 'الصدر، القطع العلوية'], 'sf.mc.hip': ['Hips, bottoms', 'الأرداف، القطع السفلية'],
  'sf.mc.other': ['Other values', 'قيم تانية'], 'sf.mc.outerExtra': ['Extra room for outer layers, cm', 'مساحة زيادة للطبقة الخارجية، سم'],
  'sf.mc.minTop': ['Least room for woven tops, cm', 'أقل مساحة للقطع العلوية المنسوجة، سم'], 'sf.mc.minHip': ['Least room at hips, cm', 'أقل مساحة عند الأرداف، سم'],
  'sf.mc.between': ['Between sizes margin, cm', 'هامش بين مقاسين، سم'],
  'sf.mc.offersCap': ['Offer proposals from brands', 'العروض المقترحة من البراندات'], 'sf.mc.approve': ['Approve', 'موافقة'], 'sf.mc.reject': ['Reject', 'رفض'],
  'sf.mc.offersEmpty': ['No proposals yet. Send one from the brand workspace, Offers tab.', 'لسه مفيش اقتراحات. ابعت واحد من مساحة البراند، تاب العروض.'],
  'sf.mc.toBrand': ['Open brand offers', 'افتح عروض البراند'],
  'sf.mc.decided': ['{title}: {status}', '{title}: {status}'],

  // fc
  'sf.fc.pickCap': ['Orders to pick and pack, oldest first', 'طلبات مستنية تجميع وتغليف، الأقدم الأول'],
  'sf.fc.start': ['Start picking', 'ابدأ التجميع'], 'sf.fc.packed': ['Mark packed', 'اتقفّل'],
  'sf.fc.pickEmpty': ['Nothing to pick. Place a cash on delivery order in the shop, or confirm a card payment in Support, to see it here.', 'مفيش حاجة للتجميع. اطلب بالدفع عند الاستلام من المتجر، أو أكّد دفع كارت من شاشة الدعم، عشان يظهر هنا.'],
  'sf.fc.brandF': ['Brand', 'البراند'], 'sf.fc.probF': ['Only problems (0 or 1 available, or units in quarantine)', 'المشاكل بس (متاح 0 أو 1، أو قطع تحت الفحص)'],
  'sf.fc.ledgerCap': ['{n} SKUs shown. Available = sellable on hand minus allocated minus swap holds.', '{n} SKU معروضين. المتاح = الموجود القابل للبيع ناقص المحجوز للطلبات ناقص محجوز التبديل.'],
  'sf.fc.noRows': ['No SKUs match these filters.', 'مفيش SKU مطابق للفلاتر دي.'],
  'sf.fc.mvCap': ['Latest stock movements, newest first (up to 100)', 'آخر حركات المخزون، الأحدث الأول (لحد 100)'],
  'sf.fc.mvEmpty': ['No movements yet. Placing, cancelling or delivering an order in the shop creates them.', 'لسه مفيش حركات. لما تطلب أو تلغي أو تسلّم طلب من المتجر هتظهر.'],
  'sf.fc.retNote': ['Returned units stay in quarantine until they are checked. Only units that pass go back to available stock.', 'القطع المرتجعة بتفضل تحت الفحص لحد ما تتراجع. اللي يعدّي بس هو اللي يرجع للمخزون المتاح.'],
  'sf.fc.retCap': ['Collected returns waiting for inspection', 'مرتجعات اتستلمت ومستنية فحص'], 'sf.fc.pass': ['Pass inspection, release to stock', 'عدّى الفحص، رجّعه للمخزون'],
  'sf.fc.retEmpty': ['No returns to inspect. Start a return or size swap from a delivered order in the shop, then collect it in the dispatch screen.', 'مفيش مرتجعات للفحص. ابدأ استرجاع أو تبديل مقاس من طلب اتسلّم في المتجر، وبعدين استلمه من شاشة التوصيل.'],
  'sf.f.alloc': ['Allocated', 'محجوز لطلبات'], 'sf.f.hold': ['Swap hold', 'محجوز لتبديل'], 'sf.f.quar': ['Quarantine', 'تحت الفحص'], 'sf.f.restock': ['Restocked', 'رجع للمخزون'], 'sf.f.shipped': ['Shipped', 'اتشحن'],
  'sf.r.order_hold': ['Order placed', 'طلب اتعمل'], 'sf.r.hold_released': ['Payment declined, released', 'الدفع اترفض، اتفك'], 'sf.r.shipped': ['Delivered', 'اتسلّم'],
  'sf.r.order_cancelled': ['Order cancelled', 'طلب اتلغى'], 'sf.r.swap_hold': ['Replacement reserved', 'البديل اتحجز'], 'sf.r.swap_handed_over': ['Replacement handed over', 'البديل اتسلّم'],
  'sf.r.return_collected': ['Return collected', 'المرتجع اتستلم'], 'sf.r.return_inspected': ['Inspection passed', 'الفحص عدّى'], 'sf.r.return_restocked': ['Back to stock', 'رجع للمخزون'],

  // dispatch
  'sf.dp.note': ['Rider view: district, first name and a masked phone only. The full address and phone open on the rider’s assigned job in the real tool.', 'شاشة المندوب: المنطقة والاسم الأول ورقم متخبي بس. العنوان الكامل والرقم بيفتحوا في المهمة المتعيّنة للمندوب في الأداة الحقيقية.'],
  'sf.dp.hand': ['Hand to rider', 'سلّمه للمندوب'], 'sf.dp.delivered': ['Delivered', 'اتسلّم'], 'sf.dp.fail': ['Could not reach customer', 'ما عرفناش نوصل للعميل'],
  'sf.dp.again': ['Send out again', 'اطلع بيه تاني'], 'sf.dp.prepaid': ['Paid, nothing to collect', 'مدفوع، مفيش تحصيل'],
  'sf.dp.queueCap': ['Parcels for {win}', 'طرود {win}'],
  'sf.dp.queueEmpty': ['No parcels yet. Place an order in the shop and mark it packed in the fulfilment centre screen.', 'لسه مفيش طرود. اطلب من المتجر وقفّله من شاشة المخزن.'],
  'sf.dp.cashDone': ['{ref}: delivered. Cash recorded as collected by the rider: {amt}.', '{ref}: اتسلّم. الكاش اتسجّل إن المندوب حصّله: {amt}.'],
  'sf.dp.pickCap': ['Booked pickups and door swaps', 'استلامات وتبديلات عند الباب محجوزة'], 'sf.dp.collect': ['Collected / swapped at the door', 'اتستلم / اتبدّل عند الباب'],
  'sf.dp.pickEmpty': ['No pickups booked. Start a return or size swap from a delivered order in the shop to see it here.', 'مفيش استلامات محجوزة. ابدأ استرجاع أو تبديل مقاس من طلب اتسلّم في المتجر عشان يظهر هنا.'],
  'sf.dp.capNote': ['Example data owned by the delivery owner. The real windows, limits and fees come from their capacity service.', 'بيانات كمثال تبع مسؤول التوصيل. المواعيد والحدود والرسوم الحقيقية جاية من نظام السعة بتاعهم.'],
  'sf.dp.defsCap': ['Window definitions (example config)', 'تعريف المواعيد (إعدادات كمثال)'], 'sf.dp.from': ['From', 'من'], 'sf.dp.to': ['To', 'لـ'], 'sf.dp.id': ['ID', 'الكود'],
  'sf.dp.slotsCap': ['Next windows for {dist}', 'المواعيد الجاية لـ{dist}'], 'sf.dp.markFull': ['Mark full', 'اتملى'],
  'sf.dp.s.open': ['Open', 'متاح'], 'sf.dp.s.full': ['Full', 'مليان'], 'sf.dp.s.closed': ['Closed', 'مقفول'],
  'sf.dp.fullDone': ['{win} marked full. New checkouts will not offer it.', '{win} اتقفل إنه مليان. الطلبات الجديدة مش هتعرضه.'],

  // support
  'sf.sp.never': ['Never ask a shopper for card numbers, card codes, wallet PINs, body measurements, or order screenshots in public comments.', 'عمرك ما تطلب من العميل رقم الكارت أو كوده أو رقم سري للمحفظة أو قياسات الجسم أو سكرين شوت للطلب في كومنتات عامة.'],
  'sf.sp.casesCap': ['Support cases, newest first', 'بلاغات الدعم، الأحدث الأول'],
  'sf.sp.casesEmpty': ['No cases yet. Open a help request from an order page in the shop to see it here.', 'لسه مفيش بلاغات. افتح طلب مساعدة من صفحة طلب في المتجر عشان يظهر هنا.'],
  'sf.sp.goHelp': ['Go to help', 'روح للمساعدة'],
  'sf.sp.cs.open': ['Open', 'مفتوح'], 'sf.sp.cs.closed': ['Closed', 'مقفول'],
  'sf.sp.transcript': ['Case {id}', 'بلاغ {id}'], 'sf.sp.from.shopper': ['Shopper', 'العميل'], 'sf.sp.from.support': ['Support', 'الدعم'],
  'sf.sp.reply': ['Reply to the shopper', 'رد على العميل'], 'sf.sp.closeCase': ['Close the case with this reply', 'اقفل البلاغ مع الرد ده'],
  'sf.sp.send': ['Send reply', 'ابعت الرد'], 'sf.sp.err': ['Write a reply first.', 'اكتب الرد الأول.'], 'sf.sp.sent': ['Reply added to {id}.', 'الرد اتضاف لـ{id}.'],
  'sf.sp.sentClosed': ['Reply added and {id} closed.', 'الرد اتضاف و{id} اتقفل.'], 'sf.sp.backList': ['Back to the list', 'ارجع للقايمة'],
  'sf.sp.caseMissing': ['That case is not in this browser.', 'البلاغ ده مش موجود في المتصفح ده.'],
  'sf.sp.ordersCap': ['All orders in this browser, newest first', 'كل الطلبات في المتصفح ده، الأحدث الأول'],
  'sf.sp.ordersEmpty': ['No orders yet. Place an order in the shop to see it here.', 'لسه مفيش طلبات. اطلب من المتجر عشان يظهر هنا.'],
  'sf.sp.orderH': ['Order {ref}', 'طلب {ref}'], 'sf.sp.contact': ['Contact', 'التواصل'], 'sf.sp.history': ['History', 'التاريخ'],
  'sf.sp.actions': ['Permitted actions', 'الإجراءات المسموحة'], 'sf.sp.cancel': ['Cancel order', 'الغي الطلب'],
  'sf.sp.noActions': ['No support action is allowed in this state.', 'مفيش إجراء دعم مسموح في الحالة دي.'],
  'sf.sp.payNote': ['Preview stand-in for the payment provider’s server notice. A real agent never marks a payment as paid by hand.', 'بديل في المعاينة لإشعار مقدم خدمة الدفع. الموظف الحقيقي عمره ما يعلّم الدفع إنه تم بإيده.'],
  'sf.sp.paid': ['Provider confirmed payment', 'مقدم الخدمة أكّد الدفع'], 'sf.sp.declined': ['Provider declined', 'مقدم الخدمة رفض'],
  'sf.sp.orderMissing': ['That order is not in this browser.', 'الطلب ده مش موجود في المتصفح ده.'],
  'sf.sp.returns': ['Returns and swaps', 'المرتجعات والتبديلات'], 'sf.sp.shopperView': ['Open shopper order page', 'افتح صفحة طلب العميل'],

  // finance
  'sf.fi.payCap': ['Payment status per order, kept separate from delivery status', 'حالة الدفع لكل طلب، منفصلة عن حالة التوصيل'],
  'sf.fi.codNote': ['Delivered does not mean remitted. Cash is reconciled only after the rider’s cash is counted against the order.', 'اتسلّم مش معناه إن الفلوس وصلت. الكاش بيتراجع بس بعد ما فلوس المندوب تتعد وتتطابق مع الطلب.'],
  'sf.fi.codCap': ['Cash collected by riders, waiting for reconciliation', 'كاش حصّله المناديب ومستني مراجعة'], 'sf.fi.reconcile': ['Reconcile', 'راجع واقفل'],
  'sf.fi.codEmpty': ['No collected cash to reconcile. Deliver a cash on delivery order in the dispatch screen to see it here.', 'مفيش كاش متحصّل للمراجعة. سلّم طلب دفع عند الاستلام من شاشة التوصيل عشان يظهر هنا.'],
  'sf.fi.codDone': ['{ref}: cash reconciled, {amt}.', '{ref}: الكاش اتراجع، {amt}.'],
  'sf.fi.refNote': ['A refund is “completed” only when the provider confirms it. Amounts follow the original order lines and their discount share.', 'الاسترداد بيبقى "تم" بس لما مقدم الخدمة يأكّده. المبالغ ماشية على سطور الطلب الأصلية ونصيبها من الخصم.'],
  'sf.fi.refCap': ['Refunds to move with the payment provider', 'استردادات محتاجة تمشي مع مقدم خدمة الدفع'],
  'sf.fi.send': ['Send refund request to provider', 'ابعت طلب الاسترداد لمقدم الخدمة'], 'sf.fi.confirm': ['Provider confirmed refund', 'مقدم الخدمة أكّد الاسترداد'],
  'sf.fi.refEmpty': ['No refunds waiting. A return for refund appears here after the fulfilment centre passes its inspection.', 'مفيش استردادات مستنية. الاسترجاع بيظهر هنا بعد ما المخزن يعدّي الفحص.'],
  'sf.fi.balNote': ['Example only. Kept sales come from delivered orders, after each line’s discount share, minus units returned for refund. Commission is a made-up 20%.', 'مثال بس. المبيعات اللي اتبقت من الطلبات المسلّمة بعد نصيب كل سطر من الخصم، ناقص القطع اللي رجعت باسترداد. العمولة 20٪ متخيّلة.'],
  'sf.fi.balCap': ['Seller balances per brand (example)', 'أرصدة البراندات (مثال)'],
  'sf.fi.platNote': ['Platform-funded discounts are shown in their own column and are not taken out of the balance. How they are settled is set in the seller contract.', 'الخصومات اللي على حساب المنصة معروضة في عمود لوحدها ومش متخصومة من الرصيد. طريقة تسويتها بيحددها عقد البراند.'],
  'sf.fi.totals': ['All brands', 'كل البراندات'], 'sf.fi.payEmpty': ['No payments yet. Place an order in the shop to see it here.', 'لسه مفيش مدفوعات. اطلب من المتجر عشان يظهر هنا.'],

  // admin
  'sf.ad.usersNote': ['Example accounts with made-up job titles. Real accounts are named, never shared, and access is removed the day someone leaves.', 'حسابات كمثال بمسميات وظيفية متخيّلة. الحسابات الحقيقية بأسامي أصحابها، ما بتتشاركش، والصلاحية بتتشال يوم ما حد يمشي.'],
  'sf.ad.usersCap': ['Role accounts (example)', 'حسابات الأدوار (مثال)'], 'sf.ad.req': ['Required', 'إجباري'], 'sf.ad.active': ['Active', 'شغّال'],
  'sf.job.brand': ['Brand operations coordinator', 'منسق عمليات البراند'], 'sf.job.merch': ['Catalogue and 3D editor', 'محرر الكتالوج والـ3D'], 'sf.job.fc': ['FC shift lead', 'مشرف وردية المخزن'],
  'sf.job.dispatch': ['Dispatch supervisor', 'مشرف التوصيل'], 'sf.job.support': ['Support agent', 'موظف خدمة عملاء'], 'sf.job.finance': ['Reconciliation analyst', 'محلل مراجعة الحسابات'], 'sf.job.admin': ['Platform administrator', 'مسؤول المنصة'],
  'sf.scope.brand': ['One label only: {brand}', 'براند واحد بس: {brand}'], 'sf.scope.all': ['All brands, own team’s screens', 'كل البراندات، شاشات فريقه بس'], 'sf.scope.admin': ['Users, flags and config', 'المستخدمين والمفاتيح والإعدادات'],
  'sf.ad.pause': ['Pause new orders', 'وقّف الطلبات الجديدة'],
  'sf.ad.pauseNote': ['Stops new checkouts only. Browsing, the 3D fitting room, order tracking, returns and support stay available.', 'بيوقف الطلبات الجديدة بس. التصفح وغرفة القياس 3D وتتبّع الطلبات والمرتجعات والدعم بيفضلوا شغالين.'],
  'sf.ad.paused': ['New orders paused. Browsing, tracking and support stay available.', 'الطلبات الجديدة اتوقفت. التصفح والتتبّع والدعم شغالين.'],
  'sf.ad.resumed': ['New orders open again.', 'الطلبات الجديدة رجعت تشتغل.'],
  'sf.ad.off3d': ['3D assets switched off: {n}', 'ملفات 3D مقفولة: {n}'], 'sf.ad.manage3d': ['Manage in merchandising 3D QA', 'اتحكم فيها من مراجعة الـ3D'],
  'sf.ad.cfgNote': ['Every order stores the config version it was placed under, so later changes never rewrite an old order.', 'كل طلب بيتخزن معاه نسخة الإعدادات اللي اتعمل عليها، فأي تغيير بعد كده عمره ما يغيّر طلب قديم.'],
  'sf.ad.cfgV': ['Config version', 'نسخة الإعدادات'], 'sf.ad.fitV': ['Size rules version', 'نسخة قواعد المقاسات'], 'sf.ad.retDays': ['Return window, days', 'مدة الاسترجاع، أيام'],
  'sf.ad.defDays': ['Defect window, days', 'مدة العيوب، أيام'], 'sf.ad.codLimit': ['Cash on delivery limit', 'أقصى مبلغ للدفع عند الاستلام'], 'sf.ad.cutoff': ['Same-day cutoff, Cairo time', 'آخر ميعاد لنفس اليوم، بتوقيت القاهرة'],
  'sf.ad.promosCap': ['Promo codes (example)', 'أكواد الخصم (مثال)'], 'sf.ad.platform': ['Platform', 'المنصة'], 'sf.ad.brandF': ['Brand', 'البراند'],
  'sf.ad.auditCap': ['Order events across all orders, newest first (up to 100)', 'أحداث كل الطلبات، الأحدث الأول (لحد 100)'],
  'sf.ad.auditEmpty': ['No events yet. Place an order in the shop to see it here.', 'لسه مفيش أحداث. اطلب من المتجر عشان يظهر هنا.'],
});

const ROLES = ['brand', 'merch', 'fc', 'dispatch', 'support', 'finance', 'admin'];
const SUBS = {
  brand: ['overview', 'products', 'stock', 'sales', 'settlement', 'offers'],
  merch: ['catalogue', 'qa3d', 'looks', 'reviews', 'sizes', 'offers'],
  fc: ['pick', 'stock', 'movements', 'returns'],
  dispatch: ['queue', 'pickups', 'capacity'],
  support: ['cases', 'orders'],
  finance: ['payments', 'cod', 'refunds', 'balances'],
  admin: ['users', 'flags', 'config', 'audit'],
};
const COMMISSION = 0.2; // example rate for the preview only
const CAP_DISTRICT = 'new-cairo-5';
const NOT_ACCEPTED = ['payment_pending', 'payment_checking', 'payment_failed', 'cancelled'];
const isAccepted = (o) => !NOT_ACCEPTED.includes(o.state);

const flagsNow = () => ({ pauseCheckout: false, off3d: [], ...store.get('flags', {}) });
const pname = (slug) => { const p = getProduct(slug); return p ? L(p.name) : slug; };
const bname = (id) => { const b = getBrand(id); return b ? L(b.n) : id; };
const sizeL = (s) => sizeLabel(s, lang());
const colorL = (c) => (COLORS[c] ? L(COLORS[c].n) : c);
const code = (s) => html`<bdi class="sku">${s}</bdi>`;
const netP = (l) => l.unitP * l.qty - (l.discP || 0);
const yesNo = (b) => (b ? t('sf.yes') : t('sf.no'));
const contactOf = (o) => o.contact || {};
const firstName = (o) => String(contactOf(o).name || (o.address && o.address.name) || '').trim().split(/\s+/)[0] || '';
const phoneOf = (o) => contactOf(o).phone || contactOf(o).mobile || '';
const distName = (o) => { const d = getDistrict(o.address && o.address.district); return d ? L(d.n) : ''; };
const pillKind = (s) => (s === 'approved' ? 'ok' : s === 'rejected' ? 'warn' : 'wait');
const isoDay = (d) => fmtDate(d + 'T12:00:00Z');

function table(caption, head, rows, cls = '') {
  return html`<div class="table-wrap" tabindex="0" role="region" aria-label="${caption}">
    <table class="${cls}"><caption>${caption}</caption>
      <thead><tr>${head.map((h) => html`<th scope="col">${h}</th>`)}</tr></thead>
      <tbody>${rows}</tbody></table></div>`;
}
const emptyBox = (text, path = 'shop', label = t('sf.goShop')) => html`<div class="sf-empty"><p>${text}</p><a class="btn btn-s" href="${href(path)}">${label}</a></div>`;
function actBtn(act, label, data = {}, kind = '') {
  const attrs = Object.entries(data).map(([k, v]) => `data-${k}="${esc(v)}"`).join(' ');
  return html`<button type="button" class="btn btn-s ${kind}" data-act="${act}" ${raw(attrs)}>${label}</button>`;
}
function selectField({ id, label, options, value, error, hint }) {
  const desc = [hint ? id + '-hint' : '', error ? id + '-err' : ''].filter(Boolean).join(' ');
  return html`<div class="field${error ? ' has-error' : ''}">
    <label for="${id}">${label}</label>
    <select id="${id}" name="${id}" ${desc ? raw(`aria-describedby="${desc}"`) : ''} ${error ? raw('aria-invalid="true"') : ''}>
      ${options.map((o) => html`<option value="${o.v}" ${o.v === value ? 'selected' : ''}>${o.l}</option>`)}
    </select>
    ${hint ? html`<p class="hint" id="${id}-hint">${hint}</p>` : ''}
    ${error ? html`<p class="error" id="${id}-err">${icon('alert', 'ic-xs')}<span>${error}</span></p>` : ''}
  </div>`;
}
function lifecycle(p) {
  if (p.archived) return t('sf.lc.archived');
  return productAvailable(p) > 0 ? t('sf.lc.live') : t('sf.lc.soldout');
}
function threeStatus(p) {
  if (!p.three) return t('sf.3d.none');
  return flagsNow().off3d.includes(p.slug) ? t('sf.3d.off') : t('sf.3d.ready');
}
const threeWhy = (p) => (!p.three && p.threeWhy && hasString('sf.why.' + p.threeWhy) ? t('sf.why.' + p.threeWhy) : '');
const itemsText = (o, r) => html`${r.items.map((it) => {
  const l = o.lines[it.line];
  return l ? html`<p class="sf-cell-line">${pname(l.slug)} · ${colorL(l.color)} · ${sizeL(l.size)} · ${t('ou.qty', { n: it.qty })} · ${code(l.sku)}</p>` : '';
})}`;

// Units that physically came back, walked in request order so each unit keeps the same
// share of the order discount that lineRefundP gives it.
function lineReturns(o) {
  const out = o.lines.map(() => ({ refundQty: 0, refundP: 0, swapQty: 0, used: 0 }));
  for (const r of o.returns || []) {
    if (r.resolution === 'problem' || r.state === 'booked') continue;
    for (const it of r.items) {
      const l = o.lines[it.line];
      const s = out[it.line];
      if (!l || !s) continue;
      if (r.resolution === 'refund') { s.refundP += lineRefundP({ ...l, returnedQty: s.used }, it.qty); s.refundQty += it.qty; } else s.swapQty += it.qty;
      s.used += it.qty;
    }
  }
  return out;
}
function brandLines(bid) {
  const out = [];
  orders().filter(isAccepted).forEach((o) => {
    const rets = lineReturns(o);
    o.lines.forEach((l, i) => { if (l.brand === bid) out.push({ o, l, r: rets[i] }); });
  });
  return out.sort((a, b) => b.o.createdAt - a.o.createdAt);
}
function balanceFor(bid) {
  const b = { grossP: 0, refundP: 0, platP: 0, units: 0 };
  orders().filter((o) => o.state === 'delivered').forEach((o) => {
    const rets = lineReturns(o);
    const promo = o.promo && CONFIG.promos[o.promo];
    const plat = !!(promo && promo.funded === 'platform');
    o.lines.forEach((l, i) => {
      if (l.brand !== bid) return;
      const r = rets[i];
      b.grossP += netP(l); b.refundP += r.refundP; b.units += l.qty - r.refundQty;
      if (plat) b.platP += (l.discP || 0) - (l.unitP * r.refundQty - r.refundP);
    });
  });
  b.keptP = b.grossP - b.refundP;
  b.commGrossP = Math.round(b.grossP * COMMISSION);
  b.commP = Math.round(b.keptP * COMMISSION);
  b.commRevP = b.commGrossP - b.commP;
  b.dueP = b.keptP - b.commP;
  return b;
}
const currentBrand = () => { const id = store.get('staffBrand', BRANDS[0].id); return getBrand(id) ? id : BRANDS[0].id; };

/* ---------------- brand ---------------- */
function brandOverview(bid) {
  const prods = PRODUCTS.filter((p) => p.brand === bid);
  const live = prods.filter((p) => !p.archived && productAvailable(p) > 0).length;
  const skus = prods.filter((p) => !p.archived).flatMap((p) => p.variants.map((v) => v.sku));
  const units = skus.reduce((s, k) => s + available(k), 0);
  const lines = brandLines(bid);
  const sold = lines.reduce((s, x) => s + x.l.qty, 0);
  const ret = lines.reduce((s, x) => s + x.r.refundQty, 0);
  const swapped = lines.reduce((s, x) => s + x.r.swapQty, 0);
  const warn = skus.filter((k) => available(k) <= 1).length;
  return html`<dl class="kv sf-kv">
      <dt>${t('sf.br.styles')}</dt><dd>${t('sf.br.stylesOf', { n: live, all: prods.length })}</dd>
      <dt>${t('sf.br.units')}</dt><dd>${nf(units)}</dd>
      <dt>${t('sf.br.sold')}</dt><dd>${nf(sold)}</dd>
      <dt>${t('sf.br.ret')}</dt><dd>${nf(ret)}</dd>
      <dt>${t('sf.br.swapped')}</dt><dd>${nf(swapped)}</dd>
    </dl>
    ${warn ? html`<p class="note note-warn">${icon('alert', 'ic-s')}<span>${t('sf.br.warnN', { n: warn })} <a href="${href('staff/brand/stock')}">${t('sf.br.seeStock')}</a></span></p>` : ''}
    <p class="hint">${t('sf.br.dataNote')}</p>`;
}
function brandProducts(bid) {
  const prods = PRODUCTS.filter((p) => p.brand === bid);
  return table(t('sf.br.productsCap'), [t('sf.col.style'), t('sf.col.lifecycle'), t('sf.col.colors'), t('sf.col.sizes'), t('sf.col.3d'), t('sf.col.measured')],
    prods.map((p) => html`<tr><th scope="row">${L(p.name)} ${code(p.styleCode)}</th><td>${lifecycle(p)}</td><td>${p.colors.map(colorL).join(', ')}</td>
      <td>${p.sizes.map(sizeL).join(', ')}</td><td>${threeStatus(p)}${threeWhy(p) ? html`<br><span class="muted small">${threeWhy(p)}</span>` : ''}</td><td>${yesNo(p.measured)}</td></tr>`));
}
function stockRows(list) {
  return list.map(({ p, v }) => {
    const s = stockRow(v.sku);
    const warn = s.available <= 1;
    return html`<tr class="${warn ? 'sf-warn' : ''}"><th scope="row">${L(p.name)}<br><span class="muted small">${colorL(v.color)} · ${sizeL(v.size)}</span></th><td>${code(v.sku)}</td>
      <td class="sf-num">${nf(s.onHand)}</td><td class="sf-num">${nf(s.alloc)}</td><td class="sf-num">${nf(s.hold)}</td><td class="sf-num">${nf(s.quarantine)}</td><td class="sf-num"><strong>${nf(s.available)}</strong></td>
      <td>${warn ? html`<span class="sf-flag">${icon('alert', 'ic-xs')}${s.available === 0 ? t('sf.br.replenOut') : t('sf.br.replen')}</span>` : ''}</td></tr>`;
  });
}
const stockHead = () => [t('sf.col.style'), t('sf.col.sku'), t('sf.col.onhand'), t('sf.col.alloc'), t('sf.col.hold'), t('sf.col.quar'), t('sf.col.avail'), t('sf.col.status')];
function brandStock(bid) {
  const list = PRODUCTS.filter((p) => p.brand === bid && !p.archived).flatMap((p) => p.variants.map((v) => ({ p, v })));
  return html`${note(t('sf.br.stockNote'), 'warn')}${table(t('sf.br.stockCap'), stockHead(), stockRows(list))}`;
}
function brandSales(bid) {
  const lines = brandLines(bid);
  if (!lines.length) return html`${note(t('sf.br.salesNote'))}${emptyBox(t('sf.br.salesEmpty'), 'brands/' + bid)}`;
  const retCell = (r) => {
    const parts = [];
    if (r.refundQty) parts.push(t('ou.returned', { n: r.refundQty }));
    if (r.swapQty) parts.push(`${t('rs.swapped')}: ${r.swapQty}`);
    return parts.length ? parts.join(', ') : '0';
  };
  return html`${note(t('sf.br.salesNote'))}${table(t('sf.br.salesCap'), [t('sf.col.date'), t('sf.col.style'), t('sf.col.color'), t('sf.col.size'), t('sf.col.qty'), t('sf.col.net'), t('sf.col.returned'), t('sf.col.state')],
    lines.map(({ o, l, r }) => html`<tr><td class="nowrap">${fmtDate(o.createdAt)}</td><th scope="row">${pname(l.slug)}</th><td>${colorL(l.color)}</td><td>${sizeL(l.size)}</td>
      <td class="sf-num">${nf(l.qty)}</td><td class="sf-num">${egp(netP(l))}</td><td>${retCell(r)}</td><td>${stateLabel(o, true)}</td></tr>`))}`;
}
function brandSettlement(bid) {
  const b = balanceFor(bid);
  const head = html`<p class="note">${exampleTag()}<span>${t('sf.br.stmtNote')}</span></p>`;
  if (!b.grossP) return html`${head}${emptyBox(t('sf.st.empty'), 'staff/dispatch/queue', t('sf.tab.dispatch.queue'))}`;
  const row = (label, amt, neg, strong) => html`<tr class="${strong ? 'sf-strong' : ''}"><th scope="row">${label}</th><td class="sf-num">${neg ? '-' : ''}${egp(amt)}</td></tr>`;
  return html`${head}${table(t('sf.br.stmtCap', { brand: bname(bid) }), [t('sf.col.desc'), t('sf.col.amount')], html`
      ${row(t('sf.st.gross'), b.grossP)}${row(t('sf.st.returns'), b.refundP, true)}${row(t('sf.st.kept'), b.keptP, false, true)}
      ${row(t('sf.st.commGross'), b.commGrossP, true)}${row(t('sf.st.commRev'), b.commRevP)}${row(t('sf.st.due'), b.dueP, false, true)}`, 'sf-stmt')}
    ${b.platP ? html`<p class="hint">${raw(esc(t('sf.st.platNote', { amt: '{amt}' })).replace('{amt}', egp(b.platP).s))}</p>` : ''}`;
}
let offerDraft = null;
let focusError = false;
const offerRange = (x) => t('sf.of.range', { from: isoDay(x.from), to: isoDay(x.to) });
function brandOffers(bid) {
  const prods = PRODUCTS.filter((p) => p.brand === bid && !p.archived);
  const d = offerDraft && offerDraft.brand === bid ? offerDraft : { values: {}, errors: {} };
  const v = d.values, e = d.errors;
  const mine = store.get('offerProposals', []).filter((x) => x.brand === bid);
  return html`${note(t('sf.of.note'))}
    <form id="sf-offer" class="sf-form" novalidate>
      <h3 class="sf-h3">${t('sf.of.h')}</h3>
      ${field({ id: 'of-title', label: t('sf.of.title'), value: v.title || '', error: e.title })}
      ${selectField({ id: 'of-style', label: t('sf.of.style'), value: v.slug || '', options: [{ v: '', l: t('sf.of.allStyles') }, ...prods.map((p) => ({ v: p.slug, l: L(p.name) }))] })}
      ${field({ id: 'of-pct', label: t('sf.of.pct'), value: v.pct || '', inputmode: 'numeric', hint: t('sf.of.pctHint'), error: e.pct, ltr: true })}
      <div class="sf-two">
        ${field({ id: 'of-from', label: t('sf.of.from'), type: 'date', value: v.from || '', error: e.from })}
        ${field({ id: 'of-to', label: t('sf.of.to'), type: 'date', value: v.to || '', error: e.to })}
      </div>
      <button type="submit" class="btn btn-ink">${t('sf.of.submit')}</button>
    </form>
    <h3 class="sf-h3">${t('sf.of.mine')}</h3>
    ${mine.length ? table(t('sf.of.mine'), [t('sf.col.offer'), t('sf.of.style'), t('sf.col.discount'), t('sf.col.dates'), t('sf.col.status')],
      mine.map((x) => html`<tr><th scope="row">${x.title}</th><td>${x.slug ? pname(x.slug) : t('sf.of.allStyles')}</td><td class="sf-num"><bdi>${nf(x.pct)}%</bdi></td>
        <td>${offerRange(x)}</td><td>${statusPill(t('sf.of.s.' + x.status), pillKind(x.status))}</td></tr>`))
      : html`<p class="muted">${t('sf.of.none')}</p>`}`;
}

/* ---------------- merchandising ---------------- */
function merchCatalogue() {
  return table(t('sf.mc.catCap'), [t('sf.col.style'), t('sf.col.brand'), t('sf.col.lifecycle'), t('sf.col.measured'), t('sf.col.3d'), t('sf.col.why')],
    PRODUCTS.map((p) => html`<tr><th scope="row">${L(p.name)} ${code(p.styleCode)}</th><td>${bname(p.brand)}</td><td>${lifecycle(p)}</td><td>${yesNo(p.measured)}</td>
      <td>${threeStatus(p)}</td><td>${threeWhy(p)}</td></tr>`));
}
function merchQa() {
  const off = flagsNow().off3d;
  return html`${note(t('sf.mc.qaNote'))}${table(t('sf.mc.qaCap'), [t('sf.col.style'), t('sf.col.brand'), t('sf.col.lifecycle'), t('sf.col.3d')],
    PRODUCTS.filter((p) => p.three).map((p) => {
      const isOn = !off.includes(p.slug);
      return html`<tr><th scope="row">${L(p.name)}</th><td>${bname(p.brand)}</td><td>${lifecycle(p)}</td>
        <td><label class="sf-switch" for="sw-${p.slug}"><input type="checkbox" role="switch" id="sw-${p.slug}" data-off3d="${p.slug}" ${isOn ? 'checked' : ''} aria-label="${t('sf.mc.switch', { name: L(p.name) })}"><span aria-hidden="true">${isOn ? t('sf.3d.ready') : t('sf.3d.off')}</span></label></td></tr>`;
    }))}`;
}
function merchLooks() {
  return table(t('sf.mc.looksCap'), [t('sf.col.style'), t('sf.col.creator'), t('sf.col.paid'), t('sf.col.pieces'), t('sf.col.instock')],
    LOOKS.map((lk) => {
      const out = lk.pieces.filter((pc) => { const p = getProduct(pc.slug); return !p || colorAvailable(p, pc.color) < 1; });
      return html`<tr><th scope="row"><a href="${href('looks/' + lk.slug)}">${L(lk.n)}</a></th><td>${L(CREATORS[lk.creator].n)}</td><td>${yesNo(lk.paid)}</td>
        <td>${lk.pieces.map((pc) => html`<p class="sf-cell-line">${pname(pc.slug)} · ${colorL(pc.color)}</p>`)}</td>
        <td>${out.length ? html`<span class="sf-flag">${icon('alert', 'ic-xs')}${t('sf.mc.outOf', { list: out.map((pc) => pname(pc.slug)).join(', ') })}</span>` : t('sf.yes')}</td></tr>`;
    }));
}
function merchReviews() {
  return html`${note(t('sf.mc.revNote', { n: REVIEW_MIN }))}${table(t('sf.mc.revCap'), [t('sf.col.style'), t('sf.col.brand'), t('sf.col.reviews'), t('sf.col.shown')],
    PRODUCTS.filter((p) => !p.archived).map((p) => html`<tr><th scope="row">${L(p.name)}</th><td>${bname(p.brand)}</td><td class="sf-num">${nf(p.rev || 0)}</td>
      <td>${(p.rev || 0) >= REVIEW_MIN ? t('sf.yes') : t('sf.mc.below', { n: REVIEW_MIN })}</td></tr>`))}`;
}
function merchSizes() {
  const fitName = (k) => (hasString('fit.cut.' + k) ? t('fit.cut.' + k) : k);
  const bands = [
    ...Object.entries(FIT_RULES.topEase).map(([k, [lo, hi]]) => ({ area: t('sf.mc.top'), k, lo, hi })),
    ...Object.entries(FIT_RULES.hipEase).map(([k, [lo, hi]]) => ({ area: t('sf.mc.hip'), k, lo, hi })),
  ];
  return html`${note(t('sf.mc.rulesNote'), 'warn')}
    <dl class="kv sf-kv"><dt>${t('sf.mc.rulesV')}</dt><dd>${code(FIT_RULES.version)}</dd></dl>
    ${table(t('sf.mc.rulesCap'), [t('sf.mc.area'), t('sf.mc.fit'), t('sf.mc.min'), t('sf.mc.max')],
      bands.map((b) => html`<tr><th scope="row">${b.area}</th><td>${fitName(b.k)}</td><td class="sf-num">${nf(b.lo)}</td><td class="sf-num">${nf(b.hi)}</td></tr>`))}
    <h3 class="sf-h3">${t('sf.mc.other')}</h3>
    <dl class="kv sf-kv">
      <dt>${t('sf.mc.outerExtra')}</dt><dd>${nf(FIT_RULES.outerExtra)}</dd>
      <dt>${t('sf.mc.minTop')}</dt><dd>${nf(FIT_RULES.minTopWoven)}</dd>
      <dt>${t('sf.mc.minHip')}</dt><dd>${nf(FIT_RULES.minHip)}</dd>
      <dt>${t('sf.mc.between')}</dt><dd>${nf(FIT_RULES.between)}</dd>
    </dl>`;
}
function merchOffers() {
  const list = store.get('offerProposals', []);
  if (!list.length) return emptyBox(t('sf.mc.offersEmpty'), 'staff/brand/offers', t('sf.mc.toBrand'));
  return table(t('sf.mc.offersCap'), [t('sf.col.brand'), t('sf.col.offer'), t('sf.of.style'), t('sf.col.discount'), t('sf.col.dates'), t('sf.col.status'), t('sf.col.action')],
    list.map((x) => html`<tr><td>${bname(x.brand)}</td><th scope="row">${x.title}</th><td>${x.slug ? pname(x.slug) : t('sf.of.allStyles')}</td><td class="sf-num"><bdi>${nf(x.pct)}%</bdi></td>
      <td>${offerRange(x)}</td><td>${statusPill(t('sf.of.s.' + x.status), pillKind(x.status))}</td>
      <td>${x.status === 'waiting' ? html`<div class="sf-acts">${actBtn('offer', t('sf.mc.approve'), { id: x.id, result: 'approved' }, 'btn-ink')}${actBtn('offer', t('sf.mc.reject'), { id: x.id, result: 'rejected' })}</div>` : ''}</td></tr>`));
}

/* ---------------- fulfilment centre ---------------- */
function fcPick() {
  const list = orders().filter((o) => ['confirmed', 'packing'].includes(o.state)).sort((a, b) => a.createdAt - b.createdAt);
  if (!list.length) return emptyBox(t('sf.fc.pickEmpty'));
  return table(t('sf.fc.pickCap'), [t('sf.col.ref'), t('sf.col.window'), t('sf.col.lines'), t('sf.col.state'), t('sf.col.action')],
    list.map((o) => html`<tr><th scope="row">${code(o.ref)}</th><td>${windowLabel(o.window)}</td><td class="sf-lines">${o.lines.map((l) => orderLine(l, { sku: true }))}</td>
      <td>${statusPill(stateLabel(o, true))}</td>
      <td>${actBtn('order-adv', o.state === 'confirmed' ? t('sf.fc.start') : t('sf.fc.packed'), { token: o.token, by: 'fc' }, 'btn-ink')}</td></tr>`));
}
function fcStock(ctx) {
  const bf = getBrand(ctx.query.get('brand')) ? ctx.query.get('brand') : '';
  const prob = ctx.query.get('problems') === '1';
  let list = PRODUCTS.filter((p) => !p.archived && (!bf || p.brand === bf)).flatMap((p) => p.variants.map((v) => ({ p, v })));
  if (prob) list = list.filter(({ v }) => { const s = stockRow(v.sku); return s.available <= 1 || s.quarantine > 0; });
  return html`<div class="sf-filters">
      ${selectField({ id: 'sf-fc-brand', label: t('sf.fc.brandF'), value: bf, options: [{ v: '', l: t('sf.all') }, ...BRANDS.map((b) => ({ v: b.id, l: L(b.n) }))] })}
      <label class="check-row" for="sf-fc-prob"><input type="checkbox" id="sf-fc-prob" ${prob ? 'checked' : ''}><span>${t('sf.fc.probF')}</span></label>
    </div>
    ${list.length ? table(t('sf.fc.ledgerCap', { n: list.length }), stockHead(), stockRows(list)) : html`<p class="muted">${t('sf.fc.noRows')}</p>`}`;
}
function fcMovements() {
  const mv = store.get('movements', []).slice(0, 100);
  if (!mv.length) return emptyBox(t('sf.fc.mvEmpty'));
  const lbl = (pre, k) => (hasString(pre + k) ? t(pre + k) : k);
  return table(t('sf.fc.mvCap'), [t('sf.col.time'), t('sf.col.sku'), t('sf.col.field'), t('sf.col.delta'), t('sf.col.reason'), t('sf.col.ref')],
    mv.map((m) => html`<tr><td class="nowrap">${fmtDateTime(m.at)}</td><td>${code(m.sku)}</td><td>${lbl('sf.f.', m.field)}</td>
      <td class="sf-num"><bdi>${m.delta > 0 ? '+' : ''}${m.delta}</bdi></td><td>${lbl('sf.r.', m.reason)}</td><td>${m.ref ? code(m.ref) : ''}</td></tr>`));
}
function returnsWhere(pred) {
  const out = [];
  orders().forEach((o) => (o.returns || []).forEach((r) => { if (pred(r, o)) out.push({ o, r }); }));
  return out.sort((a, b) => a.r.at - b.r.at);
}
function fcReturns() {
  const list = returnsWhere((r) => r.state === 'collected' && r.resolution !== 'problem');
  const body = list.length ? table(t('sf.fc.retCap'), [t('sf.col.request'), t('sf.col.ref'), t('sf.col.kind'), t('sf.col.lines'), t('sf.col.action')],
    list.map(({ o, r }) => html`<tr><th scope="row">${code(r.id)}</th><td>${code(o.ref)}</td><td>${retKindLabel(r)}</td><td>${itemsText(o, r)}</td>
      <td>${actBtn('ret-adv', t('sf.fc.pass'), { token: o.token, ret: r.id, by: 'fc' }, 'btn-ink')}</td></tr>`))
    : emptyBox(t('sf.fc.retEmpty'), 'account/orders', t('nav.track'));
  return html`${note(t('sf.fc.retNote'))}${body}`;
}

/* ---------------- dispatch ---------------- */
const maskedPhone = (o) => (phoneOf(o) ? html`<bdi dir="ltr">${maskPhone(phoneOf(o))}</bdi>` : '');
function dispatchQueue() {
  const list = orders().filter((o) => ['packed', 'dispatched', 'attempted'].includes(o.state));
  const top = note(t('sf.dp.note'));
  if (!list.length) return html`${top}${emptyBox(t('sf.dp.queueEmpty'), 'staff/fc/pick', t('sf.tab.fc.pick'))}`;
  const groups = new Map();
  list.sort((a, b) => (a.window.day + a.window.from).localeCompare(b.window.day + b.window.from)).forEach((o) => {
    if (!groups.has(o.window.id)) groups.set(o.window.id, []);
    groups.get(o.window.id).push(o);
  });
  return html`${top}${[...groups.values()].map((g) => html`<h3 class="sf-h3">${windowLabel(g[0].window)}</h3>
    ${table(t('sf.dp.queueCap', { win: windowText(g[0].window) }), [t('sf.col.ref'), t('sf.col.district'), t('sf.col.name'), t('sf.col.phone'), t('sf.col.state'), t('sf.col.cash'), t('sf.col.action')],
      g.map((o) => html`<tr><th scope="row">${code(o.ref)}</th><td>${distName(o)}</td><td>${firstName(o)}</td><td>${maskedPhone(o)}</td>
        <td>${statusPill(stateLabel(o, true), stateKind(o))}</td>
        <td class="sf-num">${o.payment.method === 'cod' ? egp(o.totalP) : html`<span class="muted">${t('sf.dp.prepaid')}</span>`}</td>
        <td><div class="sf-acts">${o.state === 'packed' ? actBtn('order-adv', t('sf.dp.hand'), { token: o.token, by: 'dispatch' }, 'btn-ink') : ''}${o.state === 'dispatched' ? html`${actBtn('order-adv', t('sf.dp.delivered'), { token: o.token, by: 'dispatch' }, 'btn-ink')}${actBtn('order-fail', t('sf.dp.fail'), { token: o.token })}` : ''}${o.state === 'attempted' ? actBtn('order-adv', t('sf.dp.again'), { token: o.token, by: 'dispatch' }, 'btn-ink') : ''}</div></td></tr>`))}`)}`;
}
function dispatchPickups() {
  const list = returnsWhere((r) => r.state === 'booked');
  const top = note(t('sf.dp.note'));
  if (!list.length) return html`${top}${emptyBox(t('sf.dp.pickEmpty'))}`;
  return html`${top}${table(t('sf.dp.pickCap'), [t('sf.col.request'), t('sf.col.ref'), t('sf.col.district'), t('sf.col.name'), t('sf.col.window'), t('sf.col.collect'), t('sf.col.bring'), t('sf.col.action')],
    list.map(({ o, r }) => {
      const rep = r.replacementSku && getVariant(r.replacementSku);
      return html`<tr><th scope="row">${code(r.id)}<br><span class="muted small">${retKindLabel(r)}</span></th><td>${code(o.ref)}</td><td>${distName(o)}</td><td>${firstName(o)}</td>
        <td>${r.window ? windowLabel(r.window) : ''}</td><td>${itemsText(o, r)}</td>
        <td>${rep ? html`<p class="sf-cell-line">${L(rep.product.name)} · ${colorL(rep.variant.color)} · ${sizeL(rep.variant.size)} · ${code(r.replacementSku)}</p>` : t('sf.dash')}</td>
        <td>${actBtn('ret-adv', t('sf.dp.collect'), { token: o.token, ret: r.id, by: 'dispatch' }, 'btn-ink')}</td></tr>`;
    }))}`;
}
function dispatchCapacity() {
  const dq = deliveryQuote(CAP_DISTRICT);
  const dist = getDistrict(CAP_DISTRICT);
  const kind = (s) => (s === 'open' ? 'ok' : s === 'full' ? 'warn' : '');
  return html`<p class="note">${exampleTag()}<span>${t('sf.dp.capNote')}</span></p>
    ${table(t('sf.dp.defsCap'), [t('sf.dp.id'), t('sf.dp.from'), t('sf.dp.to')],
      CONFIG.delivery.windows.map((w) => html`<tr><th scope="row">${code(w.id)}</th><td><bdi>${w.from}</bdi></td><td><bdi>${w.to}</bdi></td></tr>`))}
    ${table(t('sf.dp.slotsCap', { dist: L(dist.n) }), [t('sf.col.window'), t('sf.col.state'), t('sf.col.action')],
      dq.windows.map((w) => html`<tr><th scope="row">${windowLabel(w)}</th><td>${statusPill(t('sf.dp.s.' + w.state), kind(w.state))}</td>
        <td>${w.state === 'open' ? actBtn('slot-full', t('sf.dp.markFull'), { slot: w.id }) : ''}</td></tr>`))}`;
}

/* ---------------- support ---------------- */
let replyDraft = null;
const backLink = (path) => html`<a class="link-more" href="${href(path)}">${icon('back', 'ic-s')}${t('sf.sp.backList')}</a>`;
function supportCase(c) {
  const d = replyDraft && replyDraft.id === c.id ? replyDraft : { text: '', close: false, error: '' };
  const who = (by) => (hasString('sf.sp.from.' + by) ? t('sf.sp.from.' + by) : by);
  return html`${backLink('staff/support/cases')}
    <h3 class="sf-h3">${t('sf.sp.transcript', { id: c.id })}</h3>
    <dl class="kv sf-kv"><dt>${t('sf.col.topic')}</dt><dd><bdi>${c.topic}</bdi></dd>
      <dt>${t('sf.col.ref')}</dt><dd>${c.order ? (c.token ? html`<a href="${href('staff/support/orders', { order: c.token })}">${code(c.order)}</a>` : code(c.order)) : t('sf.dash')}</dd>
      <dt>${t('sf.col.state')}</dt><dd>${t('sf.sp.cs.' + c.state)}</dd></dl>
    <ol class="sf-log">${c.log.map((m) => html`<li class="${m.by === 'shopper' ? 'is-in' : 'is-out'}"><p class="sf-log-meta">${who(m.by)} · ${fmtDateTime(m.at)}</p><p class="sf-log-text">${m.text}</p></li>`)}</ol>
    ${note(t('sf.sp.never'), 'warn')}
    <form id="sf-reply" class="sf-form" novalidate data-case="${c.id}">
      ${field({ id: 'sf-reply-text', label: t('sf.sp.reply'), textarea: true, value: d.text, error: d.error })}
      <label class="check-row" for="sf-reply-close"><input type="checkbox" id="sf-reply-close" name="sf-reply-close" ${d.close ? 'checked' : ''}><span>${t('sf.sp.closeCase')}</span></label>
      <button type="submit" class="btn btn-ink">${t('sf.sp.send')}</button>
    </form>`;
}
function supportCases(ctx) {
  const all = cases();
  const id = ctx.query.get('case');
  if (id) {
    const c = all.find((x) => x.id === id);
    return c ? supportCase(c) : html`<p class="muted">${t('sf.sp.caseMissing')}</p>${backLink('staff/support/cases')}`;
  }
  const body = all.length ? table(t('sf.sp.casesCap'), [t('sf.col.case'), t('sf.col.topic'), t('sf.col.ref'), t('sf.col.state'), t('sf.col.last'), t('sf.col.action')],
    all.map((c) => {
      const last = c.log[c.log.length - 1];
      const txt = last ? String(last.text) : '';
      return html`<tr><th scope="row">${code(c.id)}</th><td><bdi>${c.topic}</bdi></td><td>${c.order ? code(c.order) : t('sf.dash')}</td>
        <td>${statusPill(t('sf.sp.cs.' + c.state), c.state === 'closed' ? 'ok' : 'wait')}</td><td class="sf-clip">${txt.length > 90 ? txt.slice(0, 90) + '...' : txt}</td>
        <td><a class="btn btn-s" href="${href('staff/support/cases', { case: c.id })}">${t('sf.open')}</a></td></tr>`;
    })) : emptyBox(t('sf.sp.casesEmpty'), 'help', t('sf.sp.goHelp'));
  return html`${note(t('sf.sp.never'), 'warn')}${body}`;
}
function supportOrder(o) {
  const payable = ['payment_checking', 'payment_pending'].includes(o.state);
  const acts = [];
  if (canCancel(o)) acts.push(actBtn('cancel', t('sf.sp.cancel'), { token: o.token }));
  if (payable) acts.push(actBtn('pay', t('sf.sp.paid'), { token: o.token, result: 'paid' }, 'btn-ink'), actBtn('pay', t('sf.sp.declined'), { token: o.token, result: 'declined' }));
  return html`${backLink('staff/support/orders')}
    <div class="sf-detail">
      <div class="sf-detail-main">
        <h3 class="sf-h3">${t('sf.sp.orderH', { ref: '' })}${code(o.ref)}</h3>
        <p class="sf-pills">${statusPill(stateLabel(o, true), stateKind(o))} <span class="muted">${payMethod(o)} · ${payLabel(o)}</span></p>
        <dl class="kv sf-kv"><dt>${t('sf.col.date')}</dt><dd>${fmtDateTime(o.createdAt)}</dd><dt>${t('sf.col.window')}</dt><dd>${windowLabel(o.window)}</dd>
          <dt>${t('sf.sp.contact')}</dt><dd>${firstName(o)}${phoneOf(o) ? html` · ${maskedPhone(o)}` : ''}</dd><dt>${t('sf.col.district')}</dt><dd>${distName(o)}</dd></dl>
        <h4 class="sf-h4">${t('sf.col.lines')}</h4>
        <div class="sf-lines">${o.lines.map((l) => orderLine(l, { sku: true }))}</div>
        ${orderTotals(o)}
        ${o.returns && o.returns.length ? html`<h4 class="sf-h4">${t('sf.sp.returns')}</h4><ul class="sf-list">${o.returns.map((r) => html`<li>${code(r.id)} · ${retKindLabel(r)} · ${retStateLabel(r)}${r.refundP ? html` · ${egp(r.refundP)}` : ''}</li>`)}</ul>` : ''}
        <h4 class="sf-h4">${t('sf.sp.actions')}</h4>
        ${acts.length ? html`<div class="sf-acts">${acts}</div>` : html`<p class="muted">${t('sf.sp.noActions')}</p>`}
        ${payable ? html`<p class="hint">${t('sf.sp.payNote')}</p>` : ''}
        <p><a class="link-more" href="${href('order/' + o.token)}">${t('sf.sp.shopperView')}${icon('chevron', 'ic-s')}</a></p>
      </div>
      <div class="sf-detail-side"><h4 class="sf-h4">${t('sf.sp.history')}</h4>${timeline(o, { staff: true })}</div>
    </div>
    ${note(t('sf.sp.never'), 'warn')}`;
}
function supportOrders(ctx) {
  const token = ctx.query.get('order');
  if (token) {
    const o = getOrder(token);
    return o ? supportOrder(o) : html`<p class="muted">${t('sf.sp.orderMissing')}</p>${backLink('staff/support/orders')}`;
  }
  const list = orders().slice().sort((a, b) => b.createdAt - a.createdAt);
  if (!list.length) return emptyBox(t('sf.sp.ordersEmpty'));
  return html`${table(t('sf.sp.ordersCap'), [t('sf.col.ref'), t('sf.col.date'), t('sf.col.state'), t('sf.col.payment'), t('sf.col.total'), t('sf.col.action')],
    list.map((o) => html`<tr><th scope="row">${code(o.ref)}</th><td class="nowrap">${fmtDate(o.createdAt)}</td><td>${statusPill(stateLabel(o, true), stateKind(o))}</td>
      <td>${payLabel(o)}</td><td class="sf-num">${egp(o.totalP)}</td><td><a class="btn btn-s" href="${href('staff/support/orders', { order: o.token })}">${t('sf.open')}</a></td></tr>`))}
    ${note(t('sf.sp.never'), 'warn')}`;
}

/* ---------------- finance ---------------- */
function financePayments() {
  const list = orders().slice().sort((a, b) => b.createdAt - a.createdAt);
  if (!list.length) return emptyBox(t('sf.fi.payEmpty'));
  return table(t('sf.fi.payCap'), [t('sf.col.ref'), t('sf.col.date'), t('sf.col.method'), t('sf.col.status'), t('sf.col.total'), t('sf.col.refunded')],
    list.map((o) => html`<tr><th scope="row">${code(o.ref)}</th><td class="nowrap">${fmtDate(o.createdAt)}</td><td>${payMethod(o)}</td><td>${payLabel(o)}</td>
      <td class="sf-num">${egp(o.totalP)}</td><td class="sf-num">${egp(o.payment.refundedP || 0)}</td></tr>`));
}
function financeCod() {
  const list = orders().filter((o) => o.payment.status === 'cod_collected');
  return html`${note(t('sf.fi.codNote'), 'warn')}${list.length ? table(t('sf.fi.codCap'), [t('sf.col.ref'), t('sf.col.date'), t('sf.col.amount'), t('sf.col.status'), t('sf.col.action')],
    list.map((o) => html`<tr><th scope="row">${code(o.ref)}</th><td class="nowrap">${o.deliveredAt ? fmtDateTime(o.deliveredAt) : ''}</td><td class="sf-num">${egp(o.totalP)}</td><td>${payLabel(o)}</td>
      <td>${actBtn('cod', t('sf.fi.reconcile'), { token: o.token }, 'btn-ink')}</td></tr>`))
    : emptyBox(t('sf.fi.codEmpty'), 'staff/dispatch/queue', t('sf.tab.dispatch.queue'))}`;
}
function financeRefunds() {
  const list = returnsWhere((r) => r.resolution === 'refund' && ['checked', 'refund_initiated'].includes(r.state));
  return html`${note(t('sf.fi.refNote'))}${list.length ? table(t('sf.fi.refCap'), [t('sf.col.request'), t('sf.col.ref'), t('sf.col.method'), t('sf.col.amount'), t('sf.col.state'), t('sf.col.action')],
    list.map(({ o, r }) => html`<tr><th scope="row">${code(r.id)}</th><td>${code(o.ref)}</td><td>${payMethod(o)}</td><td class="sf-num">${egp(r.refundP)}</td><td>${retStateLabel(r)}</td>
      <td>${actBtn('ret-adv', r.state === 'checked' ? t('sf.fi.send') : t('sf.fi.confirm'), { token: o.token, ret: r.id, by: 'finance' }, 'btn-ink')}</td></tr>`))
    : emptyBox(t('sf.fi.refEmpty'), 'staff/fc/returns', t('sf.tab.fc.returns'))}`;
}
function financeBalances() {
  const rows = BRANDS.map((b) => ({ b, x: balanceFor(b.id) }));
  const sum = (k) => rows.reduce((s, r) => s + r.x[k], 0);
  return html`<p class="note">${exampleTag()}<span>${t('sf.fi.balNote')}</span></p>
    ${table(t('sf.fi.balCap'), [t('sf.col.brand'), t('sf.col.units'), t('sf.col.kept'), t('sf.col.comm'), t('sf.col.balance'), t('sf.col.platDisc')], html`
      ${rows.map(({ b, x }) => html`<tr><th scope="row">${L(b.n)}</th><td class="sf-num">${nf(x.units)}</td><td class="sf-num">${egp(x.keptP)}</td><td class="sf-num">${egp(-x.commP)}</td>
        <td class="sf-num"><strong>${egp(x.dueP)}</strong></td><td class="sf-num">${egp(x.platP)}</td></tr>`)}
      <tr class="sf-strong"><th scope="row">${t('sf.fi.totals')}</th><td class="sf-num">${nf(sum('units'))}</td><td class="sf-num">${egp(sum('keptP'))}</td><td class="sf-num">${egp(-sum('commP'))}</td>
        <td class="sf-num">${egp(sum('dueP'))}</td><td class="sf-num">${egp(sum('platP'))}</td></tr>`)}
    <p class="hint">${t('sf.fi.platNote')}</p>`;
}

/* ---------------- admin ---------------- */
function adminUsers() {
  const scope = (r) => (r === 'brand' ? t('sf.scope.brand', { brand: L(BRANDS[0].n) }) : r === 'admin' ? t('sf.scope.admin') : t('sf.scope.all'));
  return html`<p class="note">${exampleTag()}<span>${t('sf.ad.usersNote')}</span></p>
    ${table(t('sf.ad.usersCap'), [t('sf.col.account'), t('sf.col.role'), t('sf.col.job'), t('sf.col.scope'), t('sf.col.mfa'), t('sf.col.status')],
      ROLES.map((r, i) => html`<tr><th scope="row">${code('acct-' + String(i + 1).padStart(2, '0'))}</th><td>${t('sf.role.' + r)}</td><td>${t('sf.job.' + r)}</td>
        <td>${scope(r)}</td><td><strong>${t('sf.ad.req')}</strong></td><td>${t('sf.ad.active')}</td></tr>`))}`;
}
function adminFlags() {
  const f = flagsNow();
  return html`<div class="sf-form">
      <label class="check-row" for="sf-pause"><input type="checkbox" id="sf-pause" ${f.pauseCheckout ? 'checked' : ''} aria-describedby="sf-pause-hint"><span>${t('sf.ad.pause')}</span></label>
      <p class="hint" id="sf-pause-hint">${t('sf.ad.pauseNote')}</p>
    </div>
    <p>${t('sf.ad.off3d', { n: f.off3d.length })} <a href="${href('staff/merch/qa3d')}">${t('sf.ad.manage3d')}</a></p>`;
}
function adminConfig() {
  return html`${note(t('sf.ad.cfgNote'))}
    <dl class="kv sf-kv">
      <dt>${t('sf.ad.cfgV')}</dt><dd>${code(CONFIG.version)}</dd>
      <dt>${t('sf.ad.fitV')}</dt><dd>${code(FIT_RULES.version)}</dd>
      <dt>${t('sf.ad.retDays')}</dt><dd>${nf(CONFIG.returns.days)}</dd>
      <dt>${t('sf.ad.defDays')}</dt><dd>${nf(CONFIG.returns.defectDays)}</dd>
      <dt>${t('sf.ad.codLimit')}</dt><dd>${egp(CONFIG.cod.limitP)}</dd>
      <dt>${t('sf.ad.cutoff')}</dt><dd><bdi>${String(CONFIG.delivery.cutoffHour).padStart(2, '0')}:00</bdi></dd>
    </dl>
    ${table(t('sf.ad.promosCap'), [t('sf.col.code'), t('sf.col.desc'), t('sf.col.funded')],
      Object.entries(CONFIG.promos).map(([k, p]) => html`<tr><th scope="row">${code(k)}</th><td>${L(p.n)}</td><td>${p.funded === 'platform' ? t('sf.ad.platform') : t('sf.ad.brandF')}</td></tr>`))}`;
}
function adminAudit() {
  const evs = orders().flatMap((o) => (o.events || []).map((e) => ({ o, e }))).sort((a, b) => b.e.at - a.e.at).slice(0, 100);
  if (!evs.length) return emptyBox(t('sf.ad.auditEmpty'));
  return table(t('sf.ad.auditCap'), [t('sf.col.time'), t('sf.col.ref'), t('sf.col.event'), t('sf.col.by')],
    evs.map(({ o, e }) => html`<tr><td class="nowrap">${fmtDateTime(e.at)}</td><td>${code(o.ref)}</td><td>${eventLabel(e)}${e.ret ? html` ${code(e.ret)}` : ''}${e.caseId ? html` ${code(e.caseId)}` : ''}</td><td>${byLabel(e)}</td></tr>`));
}

const SCREENS = {
  brand: { overview: brandOverview, products: brandProducts, stock: brandStock, sales: brandSales, settlement: brandSettlement, offers: brandOffers },
  merch: { catalogue: merchCatalogue, qa3d: merchQa, looks: merchLooks, reviews: merchReviews, sizes: merchSizes, offers: merchOffers },
  fc: { pick: fcPick, stock: fcStock, movements: fcMovements, returns: fcReturns },
  dispatch: { queue: dispatchQueue, pickups: dispatchPickups, capacity: dispatchCapacity },
  support: { cases: supportCases, orders: supportOrders },
  finance: { payments: financePayments, cod: financeCod, refunds: financeRefunds, balances: financeBalances },
  admin: { users: adminUsers, flags: adminFlags, config: adminConfig, audit: adminAudit },
};

/* ---------------- actions: every message is built from what shop.js returned ---------------- */
const stateMsg = (o) => t('sf.toast.state', { ref: o.ref, state: stateLabel(o, true) });
function advOrder(token, by) {
  const before = getOrder(token);
  if (!before) return null;
  const o = advanceOrder(token, by);
  if (!o || o.state === before.state) return null;
  if (o.state === 'delivered' && o.payment.status === 'cod_collected') return t('sf.dp.cashDone', { ref: o.ref, amt: egpText(o.totalP) });
  return stateMsg(o);
}
function advRet(token, id, by) {
  const before = getOrder(token);
  const r0 = before && before.returns.find((x) => x.id === id);
  if (!r0) return null;
  const o = advanceReturn(token, id, by);
  const r = o && o.returns.find((x) => x.id === id);
  return r && r.state !== r0.state ? t('sf.toast.ret', { id: r.id, state: retStateLabel(r) }) : null;
}
const ACTIONS = {
  'order-adv': (d) => advOrder(d.token, d.by),
  'order-fail': (d) => {
    const before = getOrder(d.token);
    if (!before) return null;
    const o = failDelivery(d.token, 'unreachable');
    return o && o.state !== before.state ? stateMsg(o) : null;
  },
  'ret-adv': (d) => advRet(d.token, d.ret, d.by),
  'slot-full': (d) => {
    markSlotFull(d.slot);
    const w = deliveryQuote(CAP_DISTRICT).windows.find((x) => x.id === d.slot);
    return w && w.state === 'full' ? t('sf.dp.fullDone', { win: windowText(w) }) : null;
  },
  cancel: (d) => {
    const before = getOrder(d.token);
    if (!before || !canCancel(before)) return null;
    const o = cancelOrder(d.token, 'support');
    return o && o.state === 'cancelled' ? stateMsg(o) : null;
  },
  pay: (d) => {
    const before = getOrder(d.token);
    if (!before || !['paid', 'declined'].includes(d.result)) return null;
    const o = resolvePayment(d.token, d.result);
    return o && o.state !== before.state ? t('sf.toast.state', { ref: o.ref, state: payLabel(o) }) : null;
  },
  cod: (d) => {
    const before = getOrder(d.token);
    if (!before || before.payment.status !== 'cod_collected') return null;
    const o = reconcileCod(d.token);
    return o && o.payment.status === 'cod_reconciled' ? t('sf.fi.codDone', { ref: o.ref, amt: egpText(o.totalP) }) : null;
  },
  offer: (d) => {
    const list = store.get('offerProposals', []);
    const x = list.find((p) => p.id === d.id);
    if (!x || x.status !== 'waiting' || !['approved', 'rejected'].includes(d.result)) return null;
    x.status = d.result; x.decidedAt = Date.now();
    store.set('offerProposals', list);
    const kept = store.get('offerProposals', []).find((p) => p.id === d.id);
    return kept && kept.status === d.result ? t('sf.mc.decided', { title: x.title, status: t('sf.of.s.' + d.result) }) : null;
  },
};
const say = (msg) => { toast(msg); announce(msg); };

/* ---------------- pages ---------------- */
function landing() {
  return {
    title: t('sf.title'), cls: 'page-staff',
    html: html`<div class="container mid">
      ${crumbs([{ href: href(''), label: t('c.home') }, { label: t('sf.title') }])}
      <p class="kicker">${t('sf.kicker')}</p>
      <h1 class="page-title">${t('sf.title')}</h1>
      <p class="page-sub">${t('sf.intro')}</p>
      ${note(t('sf.realNote'), 'warn')}
      <h2 class="sf-h2">${t('sf.rolesH')}</h2>
      <ul class="sf-roles">${ROLES.map((r) => html`<li><a class="sf-role" href="${href('staff/' + r)}">
        <span class="sf-role-name">${t('sf.role.' + r)}</span>
        <span class="sf-role-line"><strong>${t('sf.can')}</strong> ${t('sf.can.' + r)}</span>
        <span class="sf-role-line"><strong>${t('sf.cannot')}</strong> ${t('sf.cannot.' + r)}</span>
        <span class="sf-role-go">${icon('chevron', 'ic-s')}</span></a></li>`)}</ul>
    </div>`,
  };
}
function rolePage(ctx, role, sub) {
  const bid = role === 'brand' ? currentBrand() : null;
  const roleName = t('sf.role.' + role);
  const subLabel = t(`sf.tab.${role}.${sub}`);
  const body = SCREENS[role][sub](role === 'brand' ? bid : ctx);
  const pickBrand = bid ? html`<div class="sf-brandpick">${selectField({ id: 'sf-brand-pick', label: t('sf.br.pick'), value: bid, hint: t('sf.br.pickHint'), options: BRANDS.map((b) => ({ v: b.id, l: L(b.n) })) })}</div>` : '';
  return {
    title: `${subLabel} · ${roleName}`, cls: 'page-staff',
    html: html`<div class="container">
      ${crumbs([{ href: href('staff'), label: t('sf.title') }, { href: href('staff/' + role), label: roleName }, { label: subLabel }])}
      <p class="kicker">${t('sf.kicker')}</p>
      <h1 class="page-title sf-title">${roleName}${bid ? html` <span class="sf-title-sub">${bname(bid)}</span>` : ''}</h1>
      <p class="sf-bound"><span><strong>${t('sf.can')}</strong> ${t('sf.can.' + role)}</span> <span><strong>${t('sf.cannot')}</strong> ${t('sf.cannot.' + role)}</span></p>
      <p class="sf-review">${icon('lock', 'ic-xs')}<span>${t('sf.rolePageNote')}</span></p>
      ${pickBrand}
      <nav class="sf-tabs" aria-label="${t('sf.tabsLabel', { role: roleName })}"><ul>
        ${SUBS[role].map((s) => html`<li><a href="${href(`staff/${role}/${s}`)}" ${s === sub ? raw('aria-current="page"') : ''}>${t(`sf.tab.${role}.${s}`)}</a></li>`)}
      </ul></nav>
      <section class="sf-body" aria-labelledby="sf-h2"><h2 id="sf-h2" class="sf-h2">${subLabel}</h2>${body}</section>
    </div>`,
    mount(el, c) { mountRole(el, c, bid); },
  };
}
function mountRole(el, ctx, bid) {
  if (focusError) { focusError = false; const bad = el.querySelector('[aria-invalid="true"]'); if (bad) bad.focus(); }
  on(el, 'click', '[data-act]', (e, b) => {
    const fn = ACTIONS[b.dataset.act];
    if (!fn) return;
    say(fn({ ...b.dataset }) || t('sf.toast.nochange'));
    ctx.refresh();
  });
  on(el, 'change', '#sf-brand-pick', (e, s) => { store.set('staffBrand', s.value); offerDraft = null; ctx.refresh(); });
  on(el, 'change', '[data-off3d]', (e, input) => {
    const slug = input.dataset.off3d;
    const f = flagsNow();
    const off = f.off3d.filter((x) => x !== slug);
    if (!input.checked) off.push(slug);
    store.set('flags', { ...f, off3d: off });
    say(t(flagsNow().off3d.includes(slug) ? 'sf.mc.offT' : 'sf.mc.on', { name: pname(slug) }));
    ctx.refresh();
  });
  const fcFilter = () => {
    const b = el.querySelector('#sf-fc-brand'), p = el.querySelector('#sf-fc-prob');
    ctx.go('staff/fc/stock', { brand: b ? b.value : null, problems: p && p.checked ? 1 : null }, { replace: true });
  };
  on(el, 'change', '#sf-fc-brand', fcFilter);
  on(el, 'change', '#sf-fc-prob', fcFilter);
  on(el, 'change', '#sf-pause', (e, input) => {
    store.set('flags', { ...flagsNow(), pauseCheckout: input.checked });
    say(flagsNow().pauseCheckout ? t('sf.ad.paused') : t('sf.ad.resumed'));
    ctx.refresh();
  });
  on(el, 'submit', '#sf-offer', (e, f) => {
    e.preventDefault();
    const val = (n) => String(f.elements.namedItem(n).value || '').trim();
    const v = { title: val('of-title'), slug: val('of-style'), pct: normDigits(val('of-pct')), from: val('of-from'), to: val('of-to') };
    const err = {};
    const pct = /^\d{1,3}$/.test(v.pct) ? parseInt(v.pct, 10) : NaN;
    const isDate = (s) => /^\d{4}-\d{2}-\d{2}$/.test(s);
    if (!v.title) err.title = t('sf.of.err.title');
    if (!(pct >= 5 && pct <= 70)) err.pct = t('sf.of.err.pct');
    if (!isDate(v.from)) err.from = t('sf.of.err.from');
    if (!isDate(v.to) || (!err.from && v.to < v.from)) err.to = t('sf.of.err.to');
    if (Object.keys(err).length) { offerDraft = { brand: bid, values: v, errors: err }; focusError = true; ctx.refresh(); return; }
    const list = store.get('offerProposals', []);
    const id = 'OF-' + uid(6).toUpperCase();
    list.unshift({ id, brand: bid, title: v.title, slug: v.slug || null, pct, from: v.from, to: v.to, at: Date.now(), status: 'waiting' });
    store.set('offerProposals', list);
    offerDraft = null;
    say(store.get('offerProposals', []).some((x) => x.id === id) ? t('sf.of.sent') : t('sf.toast.nochange'));
    ctx.refresh();
  });
  on(el, 'submit', '#sf-reply', (e, f) => {
    e.preventDefault();
    const id = f.dataset.case;
    const text = String(f.elements.namedItem('sf-reply-text').value || '').trim();
    const close = f.elements.namedItem('sf-reply-close').checked;
    if (!text) { replyDraft = { id, text: '', close, error: t('sf.sp.err') }; focusError = true; ctx.refresh(); return; }
    const n0 = (cases().find((c) => c.id === id) || { log: [] }).log.length;
    replyCase(id, text, 'support', close);
    const c = cases().find((x) => x.id === id);
    const ok = !!c && c.log.length === n0 + 1 && c.log[c.log.length - 1].text === text;
    replyDraft = ok ? null : { id, text, close, error: '' };
    say(ok ? t(close && c.state === 'closed' ? 'sf.sp.sentClosed' : 'sf.sp.sent', { id }) : t('sf.toast.nochange'));
    ctx.refresh();
  });
}

export default function (ctx) {
  const [, role, sub, extra] = ctx.parts;
  if (!role) return landing();
  if (!ROLES.includes(role) || extra) return null;
  const s = sub || SUBS[role][0];
  if (!SUBS[role].includes(s)) return null;
  return rolePage(ctx, role, s);
}
