// strings.js : shared interface copy. Every entry is [English, Egyptian Arabic].
// Arabic here is a working draft for an Egyptian Arabic editor to review (blueprint section 17).
import { addStrings } from './core.js';

addStrings({
  // common
  'c.close': ['Close', 'إغلاق'], 'c.back': ['Back', 'رجوع'], 'c.continue': ['Continue', 'كمّل'], 'c.cancel': ['Cancel', 'إلغاء'],
  'c.save': ['Save', 'حفظ'], 'c.saved': ['Saved', 'اتحفظ'], 'c.remove': ['Remove', 'شيل'], 'c.undo': ['Undo', 'تراجع'], 'c.edit': ['Edit', 'تعديل'],
  'c.apply': ['Apply', 'تطبيق'], 'c.clear': ['Clear', 'مسح'], 'c.clearAll': ['Clear all', 'امسح الكل'], 'c.loadMore': ['Load more', 'اعرض أكتر'],
  'c.viewAll': ['View all', 'شوف الكل'], 'c.retry': ['Try again', 'جرّب تاني'], 'c.example': ['Example', 'مثال'], 'c.optional': ['optional', 'اختياري'],
  'c.cm': ['cm', 'سم'], 'c.kg': ['kg', 'كجم'], 'c.size': ['Size', 'المقاس'], 'c.color': ['Color', 'اللون'], 'c.qty': ['Quantity', 'الكمية'],
  'c.total': ['Total', 'الإجمالي'], 'c.subtotal': ['Subtotal', 'المجموع'], 'c.delivery': ['Delivery', 'التوصيل'], 'c.discount': ['Discount', 'الخصم'],
  'c.loading': ['Loading', 'جاري التحميل'], 'c.done': ['Done', 'تم'], 'c.next': ['Next', 'التالي'], 'c.previous': ['Previous', 'السابق'],
  'c.share': ['Share', 'مشاركة'], 'c.copyLink': ['Copy link', 'انسخ اللينك'], 'c.linkCopied': ['Link copied', 'اللينك اتنسخ'], 'c.download': ['Download', 'تحميل'],
  'c.help': ['Help', 'مساعدة'], 'c.all': ['All', 'الكل'], 'c.items': ['{n} items', '{n} قطعة'], 'c.item1': ['1 item', 'قطعة واحدة'],
  'c.was': ['Was', 'كان'], 'c.now': ['Now', 'دلوقتي'], 'c.from': ['From', 'من'], 'c.by': ['by', 'من'], 'c.and': ['and', 'و'],
  'c.exampleValue': ['Example value', 'قيمة كمثال'], 'c.home': ['Home', 'الرئيسية'], 'c.show': ['Show', 'اعرض'], 'c.hide': ['Hide', 'اخفي'],
  'c.select': ['Select', 'اختار'], 'c.selected': ['Selected', 'متختار'], 'c.details': ['Details', 'التفاصيل'], 'c.today': ['Today', 'النهارده'],

  // navigation
  'nav.shop': ['Shop', 'تسوّق'], 'nav.new': ['New In', 'وصل جديد'], 'nav.looks': ['Looks', 'لوكات'], 'nav.brands': ['Brands', 'البراندات'],
  'nav.fitting': ['3D Fitting Room', 'غرفة القياس 3D'], 'nav.fittingShort': ['Fitting Room', 'غرفة القياس'], 'nav.saved': ['Saved', 'المحفوظات'],
  'nav.account': ['Account', 'حسابي'], 'nav.bag': ['Bag', 'الشنطة'], 'nav.bagN': ['Bag, {n} items', 'الشنطة، {n} قطعة'], 'nav.search': ['Search', 'بحث'],
  'nav.searchPh': ['Search products, brands, looks', 'دوّر على منتج أو براند أو لوك'], 'nav.skip': ['Skip to content', 'انتقل للمحتوى'],
  'nav.primary': ['Primary', 'القائمة الرئيسية'], 'nav.lang': ['العربية', 'English'], 'nav.langLabel': ['Switch language to Arabic', 'غيّر اللغة للإنجليزي'],
  'nav.secure': ['Checkout', 'إتمام الطلب'], 'nav.backToBag': ['Back to bag', 'ارجع للشنطة'], 'nav.track': ['Track order', 'تتبّع الطلب'],
  'nav.homeLabel': ['{name} home', 'الصفحة الرئيسية لـ{name}'],

  // preview banner
  'banner.text': ['Preview with example data. No real orders, payments or deliveries.', 'معاينة ببيانات كمثال. مفيش طلبات أو دفع أو توصيل حقيقي.'],
  'banner.guide': ['Review guide', 'دليل المراجعة'], 'banner.hide': ['Hide notice', 'اخفي التنبيه'],

  // district and coverage
  'dist.deliverTo': ['Deliver to', 'التوصيل لـ'], 'dist.choose': ['Choose district', 'اختار المنطقة'],
  'dist.title': ['Where should we deliver?', 'نوصّل فين؟'],
  'dist.note': ['Your district decides delivery windows and fees. You can browse and build looks from anywhere.', 'المنطقة بتحدد مواعيد ورسوم التوصيل. تقدر تتفرج وتركّب لوكات من أي مكان.'],
  'dist.exampleNote': ['Example zone list. The delivery owner publishes the real zones, windows and fees.', 'قايمة مناطق كمثال. مسؤول التوصيل هو اللي بيحدد المناطق والمواعيد والرسوم الحقيقية.'],
  'dist.covered': ['We deliver here', 'بنوصّل هنا'], 'dist.notCovered': ['Not covered yet', 'لسه مش متغطية'],
  'dist.set': ['Delivery area set to {name}.', 'منطقة التوصيل بقت {name}.'],
  'dist.gov': ['Governorate', 'المحافظة'], 'dist.district': ['District', 'المنطقة'],
  'dist.no.title': ['We don’t deliver to {name} yet', 'لسه ما بنوصّلش لـ{name}'],
  'dist.no.body': ['You can still browse, save pieces and build looks in 3D. Ordering opens when your area is added.', 'تقدر تتفرج وتحفظ قطع وتركّب لوكات 3D. الطلب هيتفتح لما منطقتك تتضاف.'],
  'dist.wait.cta': ['Tell me when you deliver here', 'بلّغوني لما توصّلوا هنا'],
  'dist.wait.label': ['Mobile number', 'رقم الموبايل'], 'dist.wait.consent': ['Send me one message when my area opens. No marketing.', 'ابعتولي رسالة واحدة لما منطقتي تتفتح. من غير إعلانات.'],
  'dist.wait.done': ['You are on the list for {name}. We will send one message when it opens.', 'اتسجّلت في قايمة {name}. هنبعت رسالة واحدة لما تتفتح.'],
  'dist.wait.err': ['Enter a valid Egyptian mobile number, for example 01012345678.', 'اكتب رقم موبايل مصري صحيح، مثلاً 01012345678.'],
  'dist.change': ['Change district', 'غيّر المنطقة'],

  // promise
  'promise.title': ['One promise, three parts', 'وعد واحد من تلات حاجات'],
  'promise.1.t': ['Try the look on your avatar', 'جرّب اللوك على الأفاتار بتاعك'],
  'promise.1.b': ['A real 3D body you shape with your own measurements. No photos, no AI.', 'جسم 3D حقيقي بتظبطه بقياساتك. من غير صور ومن غير ذكاء اصطناعي.'],
  'promise.2.t': ['Get it in one box', 'استلمه في كرتونة واحدة'],
  'promise.2.b': ['Pieces from different brands leave our own fulfilment centre together, when stock and your area allow.', 'القطع من براندات مختلفة بتطلع من مخزننا مع بعض، لما المخزون ومنطقتك يسمحوا.'],
  'promise.3.t': ['Swap a size in one visit', 'بدّل المقاس في زيارة واحدة'],
  'promise.3.b': ['Our rider brings the new size and collects the old one at the same door, where the swap is eligible.', 'المندوب بتاعنا بيجيب المقاس الجديد وياخد القديم من نفس الباب، لو التبديل متاح.'],
  'promise.how': ['How delivery and exchanges work', 'التوصيل والتبديل بيشتغلوا إزاي'],

  // badges and cards
  'badge.3d': ['3D', '3D'], 'badge.3dLong': ['Try in 3D', 'جرّبه 3D'], 'badge.new': ['New', 'جديد'], 'badge.sale': ['Sale', 'تخفيض'],
  'badge.soldout': ['Sold out', 'خلص'], 'badge.low': ['Only {n} left', 'باقي {n} بس'],
  'card.colors': ['{n} colors', '{n} ألوان'], 'card.color1': ['1 color', 'لون واحد'], 'card.notEnough': ['Not enough reviews', 'مفيش تقييمات كفاية'],
  'card.rating': ['{avg} out of 5 from {n} verified reviews', '{avg} من 5 من {n} تقييم موثّق'],
  'card.sizes': ['In stock: {list}', 'متوفر: {list}'], 'card.save': ['Save {name}', 'احفظ {name}'], 'card.unsave': ['Remove {name} from saved', 'شيل {name} من المحفوظات'],
  'card.savedToast': ['Saved on this device', 'اتحفظ على الجهاز ده'], 'card.unsavedToast': ['Removed from saved', 'اتشال من المحفوظات'],
  'card.off': ['{n}% off', 'خصم {n}٪'],

  // footer
  'foot.shop': ['Shop', 'تسوّق'], 'foot.help': ['Help', 'مساعدة'], 'foot.about': ['About', 'عن المنصة'], 'foot.work': ['Work with us', 'اشتغل معانا'],
  'foot.delivery': ['Delivery and coverage', 'التوصيل والمناطق'], 'foot.returns': ['Exchanges and returns', 'التبديل والاسترجاع'],
  'foot.payments': ['Payments', 'الدفع'], 'foot.sizeguide': ['Size guide', 'دليل المقاسات'], 'foot.how3d': ['How 3D works', 'الـ3D بيشتغل إزاي'],
  'foot.contact': ['Contact us', 'كلّمنا'], 'foot.story': ['Our story', 'حكايتنا'], 'foot.sell': ['Sell with us', 'بيع معانا'],
  'foot.terms': ['Terms', 'الشروط'], 'foot.privacy': ['Privacy', 'الخصوصية'], 'foot.access': ['Accessibility', 'سهولة الاستخدام'], 'foot.cookies': ['Cookie settings', 'إعدادات الكوكيز'],
  'foot.staff': ['Staff and brand workspaces', 'مساحات الفريق والبراندات'], 'foot.guide': ['Review guide for this preview', 'دليل مراجعة المعاينة'],
  'foot.legal': ['Preview only. Legal seller, tax details and support hours are still to be confirmed. Brands, products, prices and reviews are fictional examples.', 'معاينة فقط. اسم البائع القانوني وبيانات الضرايب ومواعيد الدعم لسه هتتحدد. البراندات والمنتجات والأسعار والتقييمات أمثلة مش حقيقية.'],
  'foot.working': ['Working name, not final', 'اسم مؤقت مش نهائي'],

  // network and errors
  'net.offline': ['You are offline. What you see was loaded earlier. Orders cannot be placed until you are back online.', 'إنت أوفلاين. اللي قدامك اتحمّل قبل كده. مش هينفع تطلب غير لما النت يرجع.'],
  'net.back': ['You are back online.', 'النت رجع.'],
  'err.404.t': ['We can’t find that page', 'مش لاقيين الصفحة دي'],
  'err.404.b': ['The link may be old or mistyped. Nothing in your bag has changed.', 'ممكن اللينك قديم أو مكتوب غلط. شنطتك زي ما هي.'],
  'err.404.shop': ['Go to the shop', 'روح للمتجر'], 'err.404.home': ['Go to the home page', 'روح للرئيسية'],
  'err.load.t': ['This screen didn’t load', 'الصفحة دي ما اتحمّلتش'], 'err.load.b': ['Check your connection and try again. Your bag is safe.', 'راجع النت وجرّب تاني. شنطتك في أمان.'],

  // add to bag (shared)
  'bag.added': ['Added to bag: {name}, {size}', 'اتضاف للشنطة: {name}، {size}'], 'bag.view': ['View bag', 'شوف الشنطة'],
  'bag.err.soldout': ['That size just sold out. Your selection is kept.', 'المقاس ده لسه خالص. اختيارك زي ما هو.'],
  'bag.err.cap': ['You already have the most we can sell of this item ({n}).', 'معاك أقصى كمية نقدر نبيعها من القطعة دي ({n}).'],
  'bag.err.size': ['Choose a size first.', 'اختار المقاس الأول.'],
});
