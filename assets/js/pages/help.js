// help.js : help landing with FAQ search, plus one readable page per help topic.
// Every policy value, hour and fee shown here comes from the example configuration in
// data.js (blueprint sections 08, 09, 13). Nothing here is an approved commercial rule.
import { html, raw, t, addStrings, href, L, egp, icon, store, on, toast, announce, openDialog, normDigits } from '../core.js';
import { crumbs, note, exampleTag, field, normPhone } from '../ui.js';
import { CONFIG, DISTRICTS, GOVS, getDistrict, CATEGORIES } from '../data.js';
import { openCase, cases, getOrder, wipeLocalData } from '../shop.js';

addStrings({
  // landing
  'hp.title': ['Help', 'المساعدة'],
  'hp.sub': ['Answers about delivery, exchanges, payments, sizes and the 3D fitting room. This is a preview, so every number below is an example.', 'إجابات عن التوصيل والتبديل والدفع والمقاسات وغرفة القياس 3D. ده معاينة، فكل رقم تحت ده مثال.'],
  'hp.search': ['Search the questions', 'دوّر في الأسئلة'],
  'hp.searchPh': ['For example: swap a size', 'مثلاً: تبديل مقاس'],
  'hp.count': ['{n} questions', '{n} سؤال'], 'hp.count1': ['1 question', 'سؤال واحد'], 'hp.count0': ['No question matches', 'مفيش سؤال مطابق'],
  'hp.none': ['Nothing matched what you typed. Ask us directly and a person will answer.', 'مفيش حاجة طابقت اللي كتبته. كلّمنا على طول وحد من الفريق هيرد.'],
  'hp.noneCta': ['Ask us a question', 'اسألنا سؤال'],
  'hp.clear': ['Clear search', 'امسح البحث'],
  'hp.faqTitle': ['Common questions', 'أسئلة متكررة'],
  'hp.readMore': ['Read the full page', 'اقرا الصفحة كاملة'],
  'hp.topics': ['All help pages', 'كل صفحات المساعدة'],
  'hp.g.orders': ['Orders and delivery', 'الطلبات والتوصيل'],
  'hp.g.fit': ['Fit and 3D', 'المقاسات والـ3D'],
  'hp.g.about': ['About and legal', 'عن المنصة والقانوني'],
  'hp.support': ['Talking to a person', 'الكلام مع حد من الفريق'],
  'hp.hours': ['Staffed hours', 'مواعيد الفريق'],
  'hp.reply': ['First reply', 'أول رد'],
  'hp.supportNote': ['The real hours and reply target are an owner decision. These are the example values in this preview.', 'المواعيد وهدف الرد الحقيقيين قرار المالك. دي القيم المثال في المعاينة دي.'],
  'hp.trackCta': ['Track an order', 'تتبّع طلب'],
  'hp.related': ['Related pages', 'صفحات ليها علاقة'],
  'hp.draft': ['Draft, not legal text. To be written and approved by counsel.', 'مسوّدة، مش نص قانوني. هتتكتب وتتعتمد من المستشار القانوني.'],

  // topic titles
  'hp.t.delivery': ['Delivery and coverage', 'التوصيل والمناطق'],
  'hp.t.returns': ['Exchanges and returns', 'التبديل والاسترجاع'],
  'hp.t.payments': ['Payments', 'الدفع'],
  'hp.t.size-guide': ['Size guide', 'دليل المقاسات'],
  'hp.t.how-3d-works': ['How the 3D fitting room works', 'غرفة القياس 3D بتشتغل إزاي'],
  'hp.t.contact': ['Contact us', 'كلّمنا'],
  'hp.t.our-story': ['Our story', 'حكايتنا'],
  'hp.t.sell-with-us': ['Sell with us', 'بيع معانا'],
  'hp.t.terms': ['Terms of use', 'شروط الاستخدام'],
  'hp.t.privacy': ['Privacy', 'الخصوصية'],
  'hp.t.accessibility': ['Accessibility', 'سهولة الاستخدام'],
  'hp.t.cookies': ['Cookie settings', 'إعدادات الكوكيز'],

  // delivery
  'hp.d.intro': ['We deliver with our own team from our own fulfilment centre. No courier company sits between us and your door.', 'إحنا بنوصّل بفريقنا من المخزن بتاعنا. مفيش شركة شحن بينّا وبين بابك.'],
  'hp.d.who': ['Who brings the parcel', 'مين اللي بيجيب الطلب'],
  'hp.d.who1': ['Brands send their stock to our fulfilment centre. We pick, pack and deliver, and we also collect exchanges and returns.', 'البراندات بتبعت مخزونها للمخزن بتاعنا. إحنا بنجمّع ونعبّي ونوصّل، وكمان بنستلم التبديل والاسترجاع.'],
  'hp.d.who2': ['That means one team is responsible for the parcel and for the swap, and you never have to contact a brand or a rider yourself.', 'يعني فريق واحد مسؤول عن الطلب وعن التبديل، وإنت مش محتاج تكلّم براند ولا مندوب بنفسك.'],
  'hp.d.areas': ['Where we deliver', 'بنوصّل فين'],
  'hp.d.covered': ['We deliver here', 'بنوصّل هنا'],
  'hp.d.notCovered': ['Not covered yet', 'لسه مش متغطية'],
  'hp.d.areasNote': ['Example coverage list. The delivery owner publishes the real zones before launch.', 'قايمة تغطية كمثال. مسؤول التوصيل هو اللي ينشر المناطق الحقيقية قبل الإطلاق.'],
  'hp.d.windows': ['Windows, cutoff and fee', 'المواعيد وآخر وقت والرسوم'],
  'hp.d.winList': ['Example delivery windows', 'مواعيد توصيل كمثال'],
  'hp.d.cutoff': ['Order before {h} Cairo time and the same day can be offered, when a window still has capacity.', 'لو طلبت قبل {h} بتوقيت القاهرة، ممكن نعرض عليك نفس اليوم، لو فيه معاد لسه فاضي.'],
  'hp.d.days': ['You can pick a window up to {n} days ahead.', 'تقدر تختار معاد لحد {n} أيام قدام.'],
  'hp.d.fee': ['Example fee for the East Cairo zone: {fee}.', 'رسوم كمثال لمنطقة شرق القاهرة: {fee}.'],
  'hp.d.feeNote': ['The real fee comes from the delivery owner and can differ per district. No fee is written into the site.', 'الرسوم الحقيقية بتجي من مسؤول التوصيل وممكن تختلف من منطقة للتانية. مفيش رسوم مكتوبة جوه الموقع.'],
  'hp.d.onebox': ['One box from several brands', 'كرتونة واحدة من كذا براند'],
  'hp.d.onebox1': ['Because the stock already sits in one building, pieces from different brands can leave together in one box.', 'بما إن المخزون كله في مكان واحد، القطع من براندات مختلفة بتطلع مع بعض في كرتونة واحدة.'],
  'hp.d.onebox2': ['One box is only promised when three things allow it: every piece is in stock, your district is covered, and the window still has capacity. If one of them is missing we say so before you pay.', 'الكرتونة الواحدة بنوعد بيها بس لما تلات حاجات يسمحوا: كل قطعة متوفرة، ومنطقتك متغطية، والمعاد لسه فيه مكان. لو واحدة ناقصة بنقولك قبل ما تدفع.'],
  'hp.d.resched': ['Reschedule and missed deliveries', 'تغيير المعاد والتوصيل اللي ما تمّش'],
  'hp.d.resched1': ['You can move your window from the order page while a new window is still available and the order has not been dispatched.', 'تقدر تغيّر المعاد من صفحة الطلب، طالما فيه معاد تاني متاح والطلب لسه ما طلعش.'],
  'hp.d.resched2': ['If we cannot reach you, the order page shows what happened and offers a new window. We do not keep trying without telling you.', 'لو ما قدرناش نوصلك، صفحة الطلب هتوضّح اللي حصل وتعرض معاد جديد. مش هنفضل نحاول من غير ما نقولك.'],
  'hp.d.resched3': ['Cash orders are paid at the door. Nothing is collected on a visit that did not happen.', 'الطلبات بالكاش بتتدفع عند الباب. مفيش أي تحصيل في زيارة ما حصلتش.'],
  'hp.d.wait': ['Not in a covered district?', 'منطقتك مش متغطية؟'],
  'hp.d.waitIntro': ['Leave your district and mobile number and we will send one message when it opens. In this preview nothing is sent and the list stays in this browser.', 'سيبلنا منطقتك ورقم موبايلك وهنبعت رسالة واحدة لما تتفتح. في المعاينة دي مفيش حاجة بتتبعت والقايمة بتفضل في البراوزر ده.'],
  'hp.d.waitDist': ['District', 'المنطقة'],
  'hp.d.waitDistPh': ['Choose your district', 'اختار منطقتك'],
  'hp.d.errDist': ['Choose a district.', 'اختار المنطقة.'],
  'hp.d.errConsent': ['Tick the box so we are allowed to message you.', 'علّم على المربع عشان يكون من حقنا نبعتلك.'],
  'hp.d.waitBtn': ['Add me to the list', 'ضيفني للقايمة'],
  'hp.d.waitCount': ['{n} districts on the list in this browser', '{n} منطقة في القايمة في البراوزر ده'],

  // returns
  'hp.r.intro': ['Changed your mind, or the size is wrong? Start from the order page. One visit collects the old piece and hands you the new one.', 'غيّرت رأيك أو المقاس غلط؟ ابدأ من صفحة الطلب. زيارة واحدة بتاخد القطعة القديمة وتسلّمك الجديدة.'],
  'hp.r.steps': ['How it works, step by step', 'بتمشي إزاي، خطوة خطوة'],
  'hp.r.s1': ['Open the order and choose the item and quantity, then pick exchange, refund or report a problem.', 'افتح الطلب واختار القطعة والكمية، وبعدين اختار تبديل أو استرجاع أو بلاغ مشكلة.'],
  'hp.r.s2': ['For an exchange we reserve the replacement size and the pickup window together. If either one fails, nothing is booked and we say why.', 'في التبديل بنحجز المقاس البديل والمعاد مع بعض. لو واحد منهم ما نجحش، مفيش حجز وبنقولك السبب.'],
  'hp.r.s3': ['One visit: the rider hands over the new size and takes the old piece with its tags.', 'زيارة واحدة: المندوب يسلّم المقاس الجديد وياخد القطعة القديمة بالتيكيت بتاعها.'],
  'hp.r.s4': ['For a refund the piece is collected, checked at the fulfilment centre, then the refund is sent to your payment provider.', 'في الاسترجاع بناخد القطعة، نراجعها في المخزن، وبعدين نبعت الاسترداد لمقدم خدمة الدفع.'],
  'hp.r.window': ['How long you have', 'عندك قد إيه'],
  'hp.r.w1': ['{n} days to return without giving a reason.', '{n} يوم ترجّع من غير ما تقول سبب.'],
  'hp.r.w2': ['{n} days for a piece that arrived defective.', '{n} يوم للقطعة اللي وصلت بعيب.'],
  'hp.r.wNote': ['These two numbers are draft wording based on Egypt consumer protection rules. Counsel reviews and approves the final policy, and your legal rights always come before any site rule.', 'الرقمين دول صيغة مسوّدة مبنية على قواعد حماية المستهلك في مصر. المستشار القانوني هو اللي يراجع ويعتمد السياسة النهائية، وحقوقك القانونية فوق أي قاعدة في الموقع.'],
  'hp.r.not': ['What is usually not eligible', 'إيه اللي عادة مش مقبول'],
  'hp.r.n1': ['Worn or washed pieces, or pieces without their tags.', 'قطع ملبوسة أو مغسولة، أو من غير التيكيت بتاعها.'],
  'hp.r.n2': ['Underwear and swimwear once the hygiene seal is opened.', 'الملابس الداخلية والمايوهات بعد فتح الغلاف الصحي.'],
  'hp.r.n3': ['Pieces altered or tailored after delivery.', 'القطع اللي اتعدّلت أو اتفصّلت بعد الاستلام.'],
  'hp.r.n4': ['Examples only. A defect is handled under the defect rule, not this list.', 'أمثلة بس. العيب بيتعامل معاه بقاعدة العيوب، مش بالقايمة دي.'],
  'hp.r.money': ['How the money comes back', 'الفلوس بترجع إزاي'],
  'hp.r.m1': ['Card and wallet refunds go back to the same method you paid with.', 'استرداد الكارت والمحفظة بيرجع لنفس الطريقة اللي دفعت بيها.'],
  'hp.r.m2': ['Cash orders are refunded by an approved payout method. Which method is still to be confirmed with finance and counsel.', 'الطلبات بالكاش بترجع بطريقة صرف معتمدة. الطريقة لسه هتتحدد مع المالية والمستشار القانوني.'],
  'hp.r.m3': ['No forced store credit. We never replace your refund with a voucher without your agreement.', 'مفيش رصيد متجر بالعافية. عمرنا ما نحوّل استردادك لكوبون من غير موافقتك.'],
  'hp.r.m4': ['We tell you when the refund was sent and give you a reference. We never say the money has arrived before your provider confirms it.', 'بنقولك الاسترداد اتبعت إمتى وبندّيك رقم مرجعي. وعمرنا ما نقول إن الفلوس وصلت قبل ما مقدم الخدمة يأكد.'],
  'hp.r.ex': ['A worked example', 'مثال محسوب'],
  'hp.r.exIntro': ['Two pieces, one order discount, one piece returned. The discount is split across the lines, so the refund follows the line and not the full price.', 'قطعتين وخصم على الطلب وقطعة واحدة ترجع. الخصم بيتقسّم على القطع، فالاسترداد بيمشي على سطر القطعة مش على السعر الكامل.'],
  'hp.r.exItem': ['Item', 'القطعة'], 'hp.r.exPrice': ['Price', 'السعر'],
  'hp.r.exDisc': ['Share of the discount', 'نصيبها من الخصم'], 'hp.r.exKept': ['Value kept', 'القيمة بعد الخصم'],
  'hp.r.exA': ['Jacket', 'جاكيت'], 'hp.r.exB': ['Tee', 'تيشيرت'],
  'hp.r.exCap': ['Example with no delivery fee and no tax. Whether delivery and tax come back depends on the approved policy.', 'مثال من غير رسوم توصيل ولا ضرايب. رجوع التوصيل والضرايب بيعتمد على السياسة المعتمدة.'],
  'hp.r.exOut': ['Return the tee in full and the merchandise refund is {v}, not {p}.', 'رجّع التيشيرت كله والاسترداد بيكون {v}، مش {p}.'],
  'hp.r.start': ['Start from your order', 'ابدأ من طلبك'],
  'hp.r.startBody': ['Open the order with the link we gave you, or find it from Track order.', 'افتح الطلب باللينك اللي بعتناه، أو لاقيه من تتبّع الطلب.'],

  // payments
  'hp.p.intro': ['You can pay cash at the door or with a card or wallet on the payment provider page. We never see your card number.', 'تقدر تدفع كاش عند الباب أو بكارت أو محفظة على صفحة مقدم خدمة الدفع. إحنا عمرنا ما نشوف رقم كارتك.'],
  'hp.p.cod': ['Cash on delivery', 'الدفع عند الاستلام'],
  'hp.p.cod1': ['Pay the rider when the parcel reaches you. The order page shows the exact amount due at the door.', 'ادفع للمندوب لما الطلب يوصلك. صفحة الطلب بتوضّح المبلغ المطلوب بالظبط عند الباب.'],
  'hp.p.cod2': ['Example limit: cash is offered for orders up to {v}. Above that, pay with a card or wallet.', 'حد كمثال: الكاش متاح للطلبات لحد {v}. فوق كده ادفع بكارت أو محفظة.'],
  'hp.p.card': ['Card and wallet', 'الكارت والمحفظة'],
  'hp.p.card1': ['Card and wallet payments open a page hosted by the payment provider. You type your details there, not here.', 'الدفع بالكارت أو المحفظة بيفتح صفحة عند مقدم خدمة الدفع. بتكتب بياناتك هناك، مش هنا.'],
  'hp.p.card2': ['We never see or store card numbers or security codes, and we never ask for them by message, phone or in a support case.', 'إحنا عمرنا ما نشوف أو نخزّن أرقام كروت ولا أكواد الأمان، وعمرنا ما نطلبهم برسالة ولا تليفون ولا في تيكيت دعم.'],
  'hp.p.card3': ['The payment provider is still to be chosen. In this preview the whole payment step is simulated in your browser.', 'مقدم خدمة الدفع لسه هيتحدد. في المعاينة دي خطوة الدفع كلها محاكاة في البراوزر بتاعك.'],
  'hp.p.check': ['What Checking payment means', 'يعني إيه بنتأكد من الدفع'],
  'hp.p.check1': ['Coming back from the provider page is not proof that the payment went through. Only the provider notification confirms it.', 'رجوعك من صفحة مقدم الخدمة مش دليل إن الدفع تم. إشعار مقدم الخدمة هو اللي بيأكد.'],
  'hp.p.check2': ['While we wait, the order says Checking payment and keeps your items held for a short time.', 'وإحنا مستنيين، الطلب بيقول بنتأكد من الدفع وبيحجز قطعك لوقت قصير.'],
  'hp.p.check3': ['Do not pay again. A second attempt can take a second amount. If the first payment failed, the order page offers a safe way to try again.', 'ما تدفعش تاني. المحاولة التانية ممكن تاخد مبلغ تاني. لو الدفع الأول فشل، صفحة الطلب هتعرض عليك طريقة آمنة تجرّب تاني.'],
  'hp.p.rec': ['Receipts', 'الفواتير'],
  'hp.p.rec1': ['The order page keeps the amount, the lines and the payment state, and you can open it again from the link we sent.', 'صفحة الطلب بتحفظ المبلغ والقطع وحالة الدفع، وتقدر تفتحها تاني من اللينك اللي بعتناه.'],
  'hp.p.rec2': ['The legal seller, the tax details and the receipt format are still to be confirmed by finance and counsel, so this preview shows an order summary and not a tax invoice.', 'اسم البائع القانوني وبيانات الضرايب وشكل الفاتورة لسه هتتأكد من المالية والمستشار القانوني، فالمعاينة دي بتعرض ملخص طلب مش فاتورة ضريبية.'],
  'hp.p.ref': ['Refund timing', 'توقيت الاسترداد'],
  'hp.p.ref1': ['We send the refund request to your provider and show you the date and the reference on the order page.', 'بنبعت طلب الاسترداد لمقدم الخدمة ونوضّحلك التاريخ والرقم المرجعي في صفحة الطلب.'],
  'hp.p.ref2': ['How long it takes to appear is the provider and the bank, not us. We will not tell you the money arrived until they confirm it.', 'مدة ظهور الفلوس بتعتمد على مقدم الخدمة والبنك، مش علينا. ومش هنقولك وصلت غير لما يأكدوا.'],

  // size guide
  'hp.s.intro': ['Measure yourself once with a soft tape, write the numbers down, and every size table and 3D fit note on the site becomes easy to read.', 'قيس نفسك مرة بشريط قياس طري، اكتب الأرقام، وبعدها كل جدول مقاسات وكل ملاحظة 3D على الموقع تبقى سهلة.'],
  'hp.s.body': ['Measuring your body', 'قياس جسمك'],
  'hp.s.bodyNote': ['Stand relaxed, keep the tape level and do not pull it tight. Numbers are in centimetres.', 'اوقف مرتاح، خلّي الشريط مستوي وما تشدّهوش. الأرقام بالسنتيمتر.'],
  'hp.s.chest': ['Chest', 'الصدر'],
  'hp.s.chestH': ['Around the fullest part of the chest, under the arms, tape level at the back.', 'حول أوسع جزء في الصدر، تحت الإبط، والشريط مستوي من ورا.'],
  'hp.s.waist': ['Waist', 'الوسط'],
  'hp.s.waistH': ['Around the narrowest part of the waist, usually just above the navel. Breathe out normally.', 'حول أضيق جزء في الوسط، عادة فوق السرة شوية. اطلع نفسك عادي.'],
  'hp.s.hips': ['Hips', 'الأرداف'],
  'hp.s.hipsH': ['Around the fullest part of the hips, feet together.', 'حول أوسع جزء في الأرداف، والرجلين جنب بعض.'],
  'hp.s.height': ['Height', 'الطول'],
  'hp.s.heightH': ['Barefoot, back to a wall, from the floor to the top of your head.', 'من غير حدوة، ضهرك على الحيطة، من الأرض لأعلى الراس.'],
  'hp.s.garment': ['Why garment tables look different', 'ليه جداول القطع مختلفة'],
  'hp.s.g1': ['Your body measurement is the full circumference, all the way around.', 'قياس جسمك هو المحيط الكامل، لفّة كاملة.'],
  'hp.s.g2': ['A garment table is often measured laid flat, pit to pit. Laid flat is about half the circumference, so a 56 cm flat chest is about 112 cm around.', 'جدول القطعة غالباً بيتقاس والقطعة مفرودة، من إبط لإبط. المفرود حوالي نص المحيط، فـ56 سم مفرود يساوي حوالي 112 سم محيط.'],
  'hp.s.g3': ['On this site we show the garment circumference and the flat value under it, so you can compare with either number.', 'في الموقع ده بنعرض محيط القطعة والقيمة المفرودة تحتها، فتقدر تقارن بأي رقم من الاتنين.'],
  'hp.s.g4': ['The gap between your chest and the garment chest is the room you will feel. More room is not better or worse, it is the look the designer wanted.', 'الفرق بين صدرك وصدر القطعة هو الراحة اللي هتحسها. الراحة الزيادة مش أحسن ولا أوحش، دي الشكل اللي المصمم قصده.'],
  'hp.s.fits': ['Fit words we use', 'كلمات القصّة اللي بنستخدمها'],
  'hp.s.fRegular': ['Regular: follows the body with normal room. Take your usual size.', 'عادي: ماشي مع الجسم براحة طبيعية. خد مقاسك المعتاد.'],
  'hp.s.fRelaxed': ['Relaxed: a few centimetres of extra room, softer shape.', 'مريح: كم سنتيمتر راحة زيادة وشكل أهدى.'],
  'hp.s.fOversized': ['Oversized: wide on purpose, dropped shoulder. Taking a smaller size changes the design, it does not fix it.', 'أوفرسايز: واسع بقصد والكتف نازل. لو خدت مقاس أصغر بتغيّر التصميم، مش بتصلّحه.'],
  'hp.s.room': ['Between two sizes? Check the chest first for tops and the waist and hips for bottoms, then decide how much room you like.', 'بين مقاسين؟ راجع الصدر الأول في الحاجات الفوقانية، والوسط والأرداف في التحتانية، وبعدها قرّر الراحة اللي تحبها.'],
  'hp.s.cta': ['Open the 3D Fitting Room', 'افتح غرفة القياس 3D'],

  // how 3d works
  'hp.h.intro': ['The fitting room draws a real 3D body and real 3D garments in your browser. There is no photo, no AI and no server rendering anywhere in it.', 'غرفة القياس بترسم جسم 3D حقيقي وقطع 3D حقيقية في البراوزر بتاعك. مفيش صور ولا ذكاء اصطناعي ولا رندر على سيرفر.'],
  'hp.h.real': ['What it really is', 'هي بالظبط إيه'],
  'hp.h.r1': ['A rigged 3D model with artist-built shapes, rendered live on your device.', 'موديل 3D مجهّز بأشكال اتعملت بإيد فنان، وبيترسم مباشرة على جهازك.'],
  'hp.h.r2': ['You never upload a photo and we never scan your face or body. There is no body scan feature on this site.', 'عمرك ما تحمّل صورة وإحنا عمرنا ما نسكان وشك ولا جسمك. مفيش حاجة اسمها سكان للجسم في الموقع ده.'],
  'hp.h.r3': ['No AI model guesses your shape, and no cloud service renders the picture.', 'مفيش موديل ذكاء اصطناعي بيخمّن شكلك، ومفيش خدمة سحابية بترسم الصورة.'],
  'hp.h.two': ['Two separate outputs', 'مخرجين منفصلين'],
  'hp.h.t1': ['The preview shows the silhouette and the colour, so you can see the shape of the piece on a body like yours.', 'المعاينة بتوضّح الشكل الخارجي واللون، فتشوف قصّة القطعة على جسم شبه جسمك.'],
  'hp.h.t2': ['The size suggestion is a separate calculation. It only uses the measurements you typed and the measurements taken on the real garment.', 'ترشيح المقاس حساب منفصل. بيستخدم بس القياسات اللي كتبتها وقياسات القطعة الحقيقية.'],
  'hp.h.t3': ['The preview is not a fitting proof. When two sizes are close we say so and show the table instead of picking for you.', 'المعاينة مش دليل قياس. لما مقاسين يكونوا قريبين بنقولك وبنعرض الجدول بدل ما نختار بدالك.'],
  'hp.h.look': ['Appearance controls', 'تحكّمات الشكل'],
  'hp.h.l1': ['Skin tone, hair, beard and head cover are visual only. They never change a size suggestion.', 'لون البشرة والشعر والدقن وتغطية الراس شكل بس. عمرهم ما يغيّروا ترشيح المقاس.'],
  'hp.h.l2': ['Presentation and body presets are a starting point you can edit. Nothing is required to see a style in 3D.', 'الاختيارات الجاهزة للجسم نقطة بداية وتقدر تعدّلها. مفيش حاجة إلزامية عشان تشوف القطعة 3D.'],
  'hp.h.priv': ['Your measurements', 'قياساتك'],
  'hp.h.p1': ['Measurements stay on this device by default. They are not sent to brands, creators, riders or ad tools.', 'القياسات بتفضل على الجهاز ده افتراضياً. وما بتتبعتش لبراندات ولا صنّاع محتوى ولا مندوبين ولا أدوات إعلانات.'],
  'hp.h.p2': ['You can delete them from the fitting room or from the privacy page at any time.', 'تقدر تمسحها من غرفة القياس أو من صفحة الخصوصية في أي وقت.'],
  'hp.h.p3': ['A shared look is shown on a neutral mannequin, never on your body.', 'اللوك اللي بتشاركه بيتعرض على مانيكان محايد، مش على جسمك.'],
  'hp.h.no3d': ['If 3D cannot run', 'لو الـ3D ما شتغلش'],
  'hp.h.n1': ['Some phones and browsers have no WebGL, or it is switched off. Then the fitting room is not available.', 'بعض الموبايلات والبراوزرات مفيهاش WebGL أو بتكون مقفولة. في الحالة دي غرفة القياس مش متاحة.'],
  'hp.h.n2': ['You still get the real photos, the full garment measurement table and the size guide, and you can still buy and choose a size.', 'بتفضل معاك الصور الحقيقية وجدول قياسات القطعة كامل ودليل المقاسات، وتقدر تشتري وتختار مقاس عادي.'],
  'hp.h.ready': ['Which styles are 3D-ready', 'أنهي قطع جاهزة 3D'],
  'hp.h.y1': ['A style gets a 3D badge only after a sample was measured, a model was built and checked across body ranges and approved by SKU.', 'القطعة بتاخد علامة 3D بس بعد ما يتقاس سامبل ويتعمل موديل ويتراجع على مقاسات أجسام مختلفة ويتعتمد لكل SKU.'],
  'hp.h.y2': ['Styles without the badge are waiting for a sample, a measurement or an approval. Some fabrics and trims are harder to model honestly, so we leave them out rather than show a wrong shape.', 'القطع من غير العلامة مستنية سامبل أو قياس أو اعتماد. فيه أقمشة وتفاصيل صعب نعملها بصدق، فنسيبها بدل ما نعرض شكل غلط.'],
  'hp.h.y3': ['If a model turns out wrong we switch off that one asset. The rest of the site keeps working.', 'لو موديل طلع غلط بنقفل الأصل ده لوحده. وباقي الموقع يفضل شغال.'],

  // contact
  'hp.c.intro': ['Send one message and a person answers. In this preview the case is created in your browser only and nothing is sent to anyone.', 'ابعت رسالة واحدة وحد من الفريق يرد. في المعاينة دي التيكيت بيتعمل في البراوزر بس ومفيش حاجة بتتبعت لحد.'],
  'hp.c.form': ['Send a message', 'ابعت رسالة'],
  'hp.c.topic': ['What is it about', 'الموضوع بخصوص إيه'],
  'hp.c.topicPh': ['Choose a topic', 'اختار الموضوع'],
  'hp.c.tp.order': ['An order or a delivery', 'طلب أو توصيل'],
  'hp.c.tp.swap': ['An exchange or a return', 'تبديل أو استرجاع'],
  'hp.c.tp.payment': ['A payment or a refund', 'دفع أو استرداد'],
  'hp.c.tp.size': ['Sizes or the 3D fitting room', 'المقاسات أو غرفة القياس'],
  'hp.c.tp.access': ['An accessibility barrier', 'مشكلة في سهولة الاستخدام'],
  'hp.c.tp.other': ['Something else', 'حاجة تانية'],
  'hp.c.ref': ['Order reference', 'رقم الطلب'],
  'hp.c.refHint': ['Looks like KH-12345. Leave it empty if it is not about an order.', 'شكله زي KH-12345. سيبه فاضي لو مش بخصوص طلب.'],
  'hp.c.msg': ['Your message', 'رسالتك'],
  'hp.c.msgHint': ['What happened, and what you want us to do.', 'إيه اللي حصل، وعايزنا نعمل إيه.'],
  'hp.c.name': ['Your name', 'اسمك'],
  'hp.c.phone': ['Mobile number', 'رقم الموبايل'],
  'hp.c.phoneHint': ['So we can call you back if writing is slower.', 'عشان نكلمك لو الكتابة هتطوّل.'],
  'hp.c.send': ['Send the message', 'ابعت الرسالة'],
  'hp.c.errTopic': ['Choose a topic.', 'اختار الموضوع.'],
  'hp.c.errMsg': ['Write a few words about the problem.', 'اكتب كلمتين عن المشكلة.'],
  'hp.c.errName': ['Write the name we should use.', 'اكتب الاسم اللي ننده بيه.'],
  'hp.c.warn': ['Never send card numbers, security codes or your body measurements in a message. We will never ask for them.', 'عمرك ما تبعت رقم كارت ولا كود أمان ولا قياسات جسمك في رسالة. وإحنا عمرنا ما نطلبهم.'],
  'hp.c.linked': ['This message will be linked to order {ref}.', 'الرسالة دي هتترابط بالطلب {ref}.'],
  'hp.c.done': ['Your case is open. Case number {id}.', 'التيكيت بتاعك مفتوح. رقمه {id}.'],
  'hp.c.donePreview': ['Created in this browser only. In the real site the same summary also reaches you through an approved channel.', 'اتعمل في البراوزر ده بس. في الموقع الحقيقي نفس الملخص بيوصلك كمان على قناة معتمدة.'],
  'hp.c.next': ['What happens next', 'بيحصل إيه بعد كده'],
  'hp.c.n1': ['You get a case number straight away. Keep it, it is the fastest way to find the conversation again.', 'بتاخد رقم تيكيت على طول. احفظه، هو أسرع طريقة تلاقي الكلام تاني.'],
  'hp.c.n2': ['One person owns the case from start to finish, so you do not explain it twice.', 'حد واحد مسؤول عن التيكيت من الأول للآخر، فمش هتشرح مرتين.'],
  'hp.c.n3': ['They can see the order, the lines, the payment and the delivery history, so you do not have to send screenshots.', 'بيشوف الطلب والقطع والدفع وتاريخ التوصيل، فمش محتاج تبعت صور للشاشة.'],
  'hp.c.n4': ['Anything that needs a legal or a money decision goes to the person allowed to approve it, not to the rider at your door.', 'أي حاجة محتاجة قرار قانوني أو مالي بتروح للشخص اللي من حقه يعتمدها، مش للمندوب عند بابك.'],
  'hp.c.list': ['Your earlier cases', 'التيكيتات اللي فتحتها قبل كده'],
  'hp.c.listNote': ['Stored in this browser only.', 'محفوظة في البراوزر ده بس.'],
  'hp.c.open': ['Open', 'مفتوح'], 'hp.c.closed': ['Closed', 'مقفول'],
  'hp.c.caseOrder': ['Order {ref}', 'الطلب {ref}'],

  // our story
  'hp.o.intro': ['Three people started this. We describe ourselves by what we own in the business, not by titles, because the names and the launch dates are not decided yet.', 'تلات ناس بدأوا ده. بنوصف نفسنا بالشغل اللي كل واحد مسؤول عنه، مش بألقاب، لأن الأسامي وتواريخ الإطلاق لسه ما اتحددتش.'],
  'hp.o.who': ['Who does what', 'مين بيعمل إيه'],
  'hp.o.p1': ['One of us owns operations and customer experience: how the site reads, how an order moves, what support promises and what we refuse to promise. If a page says something we cannot do, that is theirs to fix.', 'واحد مننا مسؤول عن التشغيل وتجربة العميل: الموقع بيقرا إزاي، والطلب بيتحرك إزاي، والدعم بيوعد بإيه، وإيه اللي بنرفض نوعد بيه. لو صفحة قالت حاجة ما نقدرش نعملها، هو اللي يصلّحها.'],
  'hp.o.p2': ['One of us owns merchandising and the brand relationships, after years of running a clothing brand. That is why we ask every brand for a measured sample before a single fit claim goes on a page.', 'واحد مننا مسؤول عن الاختيار وعلاقات البراندات، بعد سنين وهو صاحب براند لبس. وده سبب إننا بنطلب من كل براند سامبل مقاس قبل أي كلمة عن المقاسات على أي صفحة.'],
  'hp.o.p3': ['One of us funds the company and owns the cost of the fulfilment centre and the delivery team. That is a choice: we carry the warehouse and the riders so the one-box parcel and the one-visit swap are ours to deliver, not a courier promise.', 'واحد مننا بيموّل الشركة وشايل تكلفة المخزن وفريق التوصيل. وده قرار: إحنا شايلين المخزن والمندوبين عشان الكرتونة الواحدة والتبديل في زيارة واحدة يكونوا مسؤوليتنا، مش وعد شركة شحن.'],
  'hp.o.promise': ['What we promise a shopper', 'بنوعد المتسوّق بإيه'],
  'hp.o.promiseText': ['Try the look on your avatar. Get it in one box. Swap a size in one visit.', 'جرّب اللوك على الأفاتار بتاعك. استلمه في كرتونة واحدة. بدّل المقاس في زيارة واحدة.'],
  'hp.o.promiseNote': ['Each part has a condition, and the site checks the condition before it promises anything.', 'كل جزء له شرط، والموقع بيتأكد من الشرط قبل ما يوعد بأي حاجة.'],
  'hp.o.plan': ['The launch plan', 'خطة الإطلاق'],
  'hp.o.pl1': ['One delivery zone in East Cairo, so the windows and the swap visits are real and not optimistic.', 'منطقة توصيل واحدة في شرق القاهرة، عشان المواعيد وزيارات التبديل تكون حقيقية مش تفاؤل.'],
  'hp.o.pl2': ['One fulfilment centre, so every brand ships to one address and one box is possible.', 'مخزن واحد، عشان كل براند يبعت لعنوان واحد وتبقى الكرتونة الواحدة ممكنة.'],
  'hp.o.pl3': ['6 to 8 brands to start, chosen for measured samples and steady stock rather than follower counts.', 'من 6 لـ8 براندات في الأول، مختارين على أساس سامبلات مقاسة ومخزون ثابت، مش عدد المتابعين.'],
  'hp.o.pl4': ['We grow the zone after the flow is boring: parcels out, swaps done, almost nothing escalated.', 'بنكبّر المنطقة بعد ما الشغل يبقى ممل: الطلبات طالعة، والتبديلات ماشية، ومفيش تقريباً أي حاجة بتتصعّد.'],
  'hp.o.nameNote': ['The names, the final brand name and the dates are not published because they are not decided.', 'الأسامي والاسم النهائي للبراند والتواريخ مش منشورة لأنها لسه ما اتحددتش.'],

  // sell with us
  'hp.w.intro': ['We stock your pieces in our fulfilment centre, sell them next to a 3D fitting room, and handle delivery, swaps and support with our own team.', 'بناخد قطعك في المخزن بتاعنا، ونبيعها جنب غرفة قياس 3D، وبنتولى التوصيل والتبديل والدعم بفريقنا.'],
  'hp.w.get': ['What a brand gets', 'البراند بياخد إيه'],
  'hp.w.g1': ['A brand page, your pieces inside creator looks, and search that understands Arabic and English spellings of your name.', 'صفحة للبراند، وقطعك جوه لوكات صنّاع المحتوى، وبحث بيفهم اسمك بالعربي وبالإنجليزي.'],
  'hp.w.g2': ['3D for the styles that qualify, built by our artist from your sample, at our cost.', '3D للقطع المؤهّلة، بيعملها الفنان بتاعنا من السامبل بتاعك، على حسابنا.'],
  'hp.w.g3': ['One warehouse, one delivery team, one support team. You do not talk to a shopper about a size swap.', 'مخزن واحد وفريق توصيل واحد وفريق دعم واحد. إنت مش هتكلّم متسوّق عن تبديل مقاس.'],
  'hp.w.g4': ['A brand workspace with your stock, orders, returns and reasons, so you see why pieces come back.', 'مساحة شغل للبراند فيها مخزونك وطلباتك والمرتجعات وأسبابها، فتشوف القطع بترجع ليه.'],
  'hp.w.must': ['What a brand has to do', 'البراند لازم يعمل إيه'],
  'hp.w.m1': ['Send stock to our fulfilment centre, labelled per variant. We do not sell from your shelf.', 'تبعت المخزون للمخزن بتاعنا، متظبّط لكل مقاس ولون. إحنا ما بنبيعش من رفّك.'],
  'hp.w.m2': ['Supply one measured sample per style, and tell us the real grading between sizes. No sample, no fit claim and no 3D.', 'تبعت سامبل مقاس لكل قطعة، وتقولنا الفرق الحقيقي بين المقاسات. من غير سامبل مفيش كلام عن المقاسات ومفيش 3D.'],
  'hp.w.m3': ['Give written rights to use your photos, names and marks on the site and in our own posts, with an end date.', 'تدّينا حق مكتوب نستخدم صورك وأسماءك وعلاماتك على الموقع وفي بوستاتنا، وبتاريخ انتهاء.'],
  'hp.w.m4': ['Keep stock steady for the styles we feature, and tell us early when a run is ending.', 'تخلّي مخزون القطع اللي بنعرضها ثابت، وتقولنا بدري لما دفعة تقرّب تخلص.'],
  'hp.w.m5': ['Commission, payout timing and the agreement itself are not published here. They are negotiated per brand and approved by finance and counsel.', 'العمولة ومواعيد التحويل والعقد نفسه مش منشورين هنا. بيتفق عليهم مع كل براند ويعتمدوا من المالية والمستشار القانوني.'],
  'hp.w.form': ['Apply', 'قدّم'],
  'hp.w.formNote': ['In this preview nothing is sent. Your answers stay in this browser so the founders can see the form working.', 'في المعاينة دي مفيش حاجة بتتبعت. ردودك بتفضل في البراوزر ده عشان المؤسسين يشوفوا الفورم شغال.'],
  'hp.w.brand': ['Brand name', 'اسم البراند'],
  'hp.w.contact': ['Contact name', 'اسم المسؤول'],
  'hp.w.phone': ['Mobile number', 'رقم الموبايل'],
  'hp.w.cat': ['Main category', 'أهم تصنيف'],
  'hp.w.catPh': ['Choose a category', 'اختار تصنيف'],
  'hp.w.msg': ['Tell us about the brand', 'كلّمنا عن البراند'],
  'hp.w.msgHint': ['How long you have been running, how many styles, where you produce.', 'شغال من إمتى، وكام قطعة، وبتنتج فين.'],
  'hp.w.send': ['Send the application', 'ابعت الطلب'],
  'hp.w.errBrand': ['Write the brand name.', 'اكتب اسم البراند.'],
  'hp.w.errContact': ['Write the contact name.', 'اكتب اسم المسؤول.'],
  'hp.w.errCat': ['Choose a category.', 'اختار تصنيف.'],
  'hp.w.done': ['Saved in this browser. Nothing was sent.', 'اتحفظ في البراوزر ده. مفيش حاجة اتبعتت.'],
  'hp.w.count': ['{n} applications saved in this browser', '{n} طلب محفوظ في البراوزر ده'],

  // terms
  'hp.tm.intro': ['A plain-language summary of how using this site is meant to work. It is a draft for discussion, not the contract.', 'ملخص بكلام بسيط عن استخدام الموقع المفروض يشتغل إزاي. ده مسوّدة للمناقشة، مش العقد.'],
  'hp.tm.who': ['Who you are buying from', 'بتشتري من مين'],
  'hp.tm.w1': ['We list pieces from independent Egyptian brands, hold their stock in our fulfilment centre and deliver with our own team.', 'بنعرض قطع من براندات مصرية مستقلة، وبنمسك مخزونها في المخزن بتاعنا، وبنوصّل بفريقنا.'],
  'hp.tm.w2': ['The legal seller on the receipt, the tax treatment and the invoice format are still to be confirmed by finance and counsel.', 'البائع القانوني في الفاتورة والمعاملة الضريبية وشكل الفاتورة لسه هتتأكد من المالية والمستشار القانوني.'],
  'hp.tm.order': ['Orders and prices', 'الطلبات والأسعار'],
  'hp.tm.o1': ['An order exists after we accept it, and a prepaid order after the provider confirms the payment. A page that loaded is not an order.', 'الطلب بيبقى موجود بعد ما نقبله، والطلب المدفوع مقدّم بعد ما مقدم الخدمة يأكد الدفع. مجرد إن صفحة فتحت ما يبقاش طلب.'],
  'hp.tm.o2': ['Prices, fees and stock are rechecked before the order is accepted. If a price changed, we show the old and the new total and ask you to accept.', 'الأسعار والرسوم والمخزون بيتراجعوا قبل قبول الطلب. ولو السعر اتغيّر، بنوضّح الإجمالي القديم والجديد ونسألك توافق.'],
  'hp.tm.o3': ['Adding a piece to the bag does not hold it. Stock is held for a short, disclosed time at checkout only.', 'إضافة القطعة للشنطة ما بتحجزهاش. الحجز بيحصل لوقت قصير معروف في خطوة الدفع بس.'],
  'hp.tm.use': ['Using the site', 'استخدام الموقع'],
  'hp.tm.u1': ['Use it to shop. Do not scrape it, resell its content or try to reach other people data.', 'استخدمه عشان تتسوّق. ما تسحبش بياناته ولا تبيع محتواه ولا تحاول توصل لبيانات ناس تانية.'],
  'hp.tm.u2': ['Brand names, photos and creator content belong to their owners and are used under agreements with an end date.', 'أسامي البراندات والصور ومحتوى صنّاع المحتوى ملك أصحابها وبنستخدمها باتفاقات لها تاريخ انتهاء.'],
  'hp.tm.u3': ['Sponsored looks are labelled as a paid partnership wherever they appear.', 'اللوكات المدفوعة مكتوب عليها شراكة مدفوعة في أي مكان تظهر فيه.'],
  'hp.tm.rights': ['Your rights come first', 'حقوقك الأول'],
  'hp.tm.r1': ['Nothing on this site reduces your statutory rights as a consumer in Egypt. If a site rule and the law disagree, the law wins.', 'مفيش حاجة في الموقع ده بتقلّل حقوقك القانونية كمستهلك في مصر. ولو قاعدة في الموقع اختلفت مع القانون، القانون هو اللي يتطبّق.'],
  'hp.tm.r2': ['Support can escalate to someone who is allowed to approve an exception. A rider at your door never decides a legal question.', 'الدعم بيقدر يصعّد لحد من حقه يعتمد استثناء. والمندوب عند بابك عمره ما يقرر حاجة قانونية.'],
  'hp.tm.prev': ['This preview', 'المعاينة دي'],
  'hp.tm.pv': ['In this preview no order, payment, delivery or message is real. Everything is stored in your browser and can be deleted from the privacy page.', 'في المعاينة دي مفيش طلب ولا دفع ولا توصيل ولا رسالة حقيقية. كل حاجة محفوظة في البراوزر وتقدر تمسحها من صفحة الخصوصية.'],

  // privacy
  'hp.pv.intro': ['A plain-language summary of what we keep and what we refuse to keep. It is a draft for discussion, not the published policy.', 'ملخص بكلام بسيط عن اللي بنحفظه واللي بنرفض نحفظه. ده مسوّدة للمناقشة، مش السياسة المنشورة.'],
  'hp.pv.meas': ['Your measurements', 'قياساتك'],
  'hp.pv.m1': ['Measurements stay on your device by default. There is no account sync unless you ask for it after a privacy review.', 'القياسات بتفضل على جهازك افتراضياً. مفيش مزامنة بالحساب غير لو طلبتها بعد مراجعة خصوصية.'],
  'hp.pv.m2': ['They are never shared with brands, creators, riders or ad tools, and they never go into analytics events or logs.', 'عمرها ما تتشارك مع براندات ولا صنّاع محتوى ولا مندوبين ولا أدوات إعلانات، وعمرها ما تدخل أحداث التحليلات ولا السجلات.'],
  'hp.pv.m3': ['You can delete them from the device whenever you want. Deleting them does not cancel an order you already placed.', 'تقدر تمسحها من الجهاز في أي وقت. ومسحها ما بيلغيش طلب عملته قبل كده.'],
  'hp.pv.m4': ['A shared look uses a neutral mannequin, so sharing never exposes your shape.', 'اللوك اللي بتشاركه بيستخدم مانيكان محايد، فالمشاركة عمرها ما توضّح شكل جسمك.'],
  'hp.pv.cards': ['Payments', 'الدفع'],
  'hp.pv.c1': ['Card numbers and security codes are typed on the payment provider page. We do not receive them, store them or log them.', 'أرقام الكروت وأكواد الأمان بتتكتب على صفحة مقدم خدمة الدفع. إحنا ما بناخدهاش ولا بنخزّنها ولا بنسجّلها.'],
  'hp.pv.order': ['Order information', 'بيانات الطلب'],
  'hp.pv.o1': ['To deliver we need a name, a mobile number and an address. We ask for nothing else to get a parcel to a door.', 'عشان نوصّل محتاجين اسم ورقم موبايل وعنوان. ومش بنطلب أي حاجة تانية عشان الطلب يوصل الباب.'],
  'hp.pv.o2': ['Order and tax records are kept for the period the law requires. That is separate from deleting an optional profile.', 'سجلات الطلبات والضرايب بتتحفظ للمدة اللي القانون بيطلبها. ودي حاجة منفصلة عن مسح بروفايل اختياري.'],
  'hp.pv.o3': ['A private order link is unguessable and scoped to that order. An order number on its own does not open anything.', 'لينك الطلب الخاص صعب يتخمّن وبيفتح الطلب ده بس. ورقم الطلب لوحده ما بيفتحش أي حاجة.'],
  'hp.pv.store': ['What this preview keeps in your browser', 'المعاينة دي بتحفظ إيه في البراوزر'],
  'hp.pv.storeNote': ['This list is read live from this browser right now. There is no server behind this preview.', 'القايمة دي بتتقرا من البراوزر ده دلوقتي. مفيش سيرفر ورا المعاينة دي.'],
  'hp.pv.storeEmpty': ['Nothing is stored in this browser yet.', 'مفيش حاجة محفوظة في البراوزر ده لسه.'],
  'hp.pv.wipe': ['Delete everything this preview stored', 'امسح كل اللي المعاينة حفظته'],
  'hp.pv.wipeQ': ['Delete all preview data?', 'نمسح كل بيانات المعاينة؟'],
  'hp.pv.wipeBody': ['This removes the bag, saved items, measurements, orders, cases and settings from this browser. It cannot be undone.', 'ده هيشيل الشنطة والمحفوظات والقياسات والطلبات والتيكيتات والإعدادات من البراوزر ده. ومش ممكن يترجع.'],
  'hp.pv.wipeYes': ['Delete it all', 'امسح الكل'],
  'hp.pv.wipeDone': ['Preview data deleted from this browser.', 'بيانات المعاينة اتمسحت من البراوزر ده.'],
  'hp.pv.ask': ['Still to be decided by counsel', 'لسه المستشار القانوني هو اللي يحدد'],
  'hp.pv.ask1': ['Retention periods, the lawful basis for each purpose, age handling, data export and deletion requests, and any cross-border processing.', 'مدد الحفظ والأساس القانوني لكل غرض والتعامل مع السن وطلبات تصدير ومسح البيانات وأي معالجة خارج البلد.'],

  // accessibility
  'hp.a.intro': ['The site should work with a keyboard, with a screen reader, at large text sizes and in Arabic right to left. If it does not, that is a bug and we want to hear it.', 'الموقع المفروض يشتغل بالكيبورد ومع قارئ الشاشة وبخط كبير وبالعربي من اليمين للشمال. لو مش بيعمل كده، ده عيب وعايزين نعرفه.'],
  'hp.a.commit': ['What we hold ourselves to', 'إحنا ملتزمين بإيه'],
  'hp.a.c1': ['Every action works from the keyboard, with a focus outline you can see, and focus returns where you left it after a sheet closes.', 'كل حاجة تتعمل من الكيبورد، وفيه إطار تركيز باين، والتركيز يرجع مكانه بعد ما أي نافذة تتقفل.'],
  'hp.a.c2': ['Real labels, headings and landmarks, so a screen reader reads a page in order and not as a pile of buttons.', 'ليبلات وعناوين ومناطق حقيقية، فقارئ الشاشة بيقرا الصفحة بترتيب مش كأكوام أزرار.'],
  'hp.a.c3': ['Text scales to 200 percent and the layout reflows. Nothing needs a horizontal scroll on a 320 pixel screen.', 'الخط بيكبر لـ200 بالمية والتخطيط بيتظبط. مفيش حاجة محتاجة تسحب يمين وشمال على شاشة 320 بكسل.'],
  'hp.a.c4': ['Arabic is a full right to left layout, not a mirrored afterthought. Numbers, prices and times stay readable.', 'العربي تخطيط كامل من اليمين للشمال، مش انعكاس متسرّع. والأرقام والأسعار والمواعيد تفضل مقروءة.'],
  'hp.a.c5': ['Reduced motion is respected. The 3D view never spins on its own.', 'بنحترم تقليل الحركة. والـ3D عمره ما يلف من نفسه.'],
  'hp.a.c6': ['Touch targets are at least 44 pixels, and errors are written in text next to the field, never colour alone.', 'أماكن اللمس 44 بكسل على الأقل، والأخطاء مكتوبة نص جنب الحقل، مش باللون لوحده.'],
  'hp.a.c7': ['Anything you can do by dragging the 3D view, you can also do with buttons, and every size you can see you can also read in a table.', 'أي حاجة تعملها بسحب الـ3D تقدر تعملها بأزرار كمان، وأي مقاس تشوفه تقدر تقراه في جدول.'],
  'hp.a.c8': ['Target: WCAG 2.2 AA, tested with a keyboard and a screen reader in both languages before launch.', 'الهدف: WCAG 2.2 AA، متختبر بالكيبورد وقارئ الشاشة بالّغتين قبل الإطلاق.'],
  'hp.a.motion': ['Reduce motion', 'قلّل الحركة'],
  'hp.a.motionLabel': ['Reduce motion on this device', 'قلّل الحركة على الجهاز ده'],
  'hp.a.motionHint': ['Turns off the small animations. If your phone or computer already asks for reduced motion, we follow that too.', 'بيقفل الحركات الصغيرة. ولو موبايلك أو كمبيوترك طالب أصلاً تقليل الحركة، بنمشي عليه كمان.'],
  'hp.a.motionOn': ['Motion reduced on this device.', 'الحركة اتقلّلت على الجهاز ده.'],
  'hp.a.motionOff': ['Motion back to normal on this device.', 'الحركة رجعت عادي على الجهاز ده.'],
  'hp.a.report': ['Report a barrier', 'بلّغ عن مشكلة'],
  'hp.a.r1': ['Tell us the page, what you were using (keyboard, screen reader, zoom, phone) and what stopped you. Choose the accessibility topic in the form.', 'قولنا الصفحة، وإنت بتستخدم إيه (كيبورد، قارئ شاشة، تكبير، موبايل)، وإيه اللي وقّفك. واختار موضوع سهولة الاستخدام في الفورم.'],
  'hp.a.r2': ['An accessibility barrier is treated as a defect with an owner, not as a feature request.', 'مشكلة سهولة الاستخدام بتتعامل كعيب له مسؤول، مش كطلب ميزة.'],

  // cookies
  'hp.k.intro': ['This preview has no tracking at all. The two choices below exist so the founders can see what the real consent screen will look like.', 'المعاينة دي مفيهاش أي تتبّع خالص. الاختيارين تحت موجودين عشان المؤسسين يشوفوا شكل شاشة الموافقة الحقيقية.'],
  'hp.k.needed': ['Always on: strictly necessary', 'شغال دايماً: ضروري'],
  'hp.k.neededBody': ['Your bag, your language and your delivery district are kept on this device because the site cannot work without them. They are not used to follow you anywhere.', 'الشنطة واللغة ومنطقة التوصيل بيتحفظوا على الجهاز ده لأن الموقع ما ينفعش يشتغل من غيرهم. وما بيتستخدموش عشان يتبعوك في أي مكان.'],
  'hp.k.choices': ['Your choices', 'اختياراتك'],
  'hp.k.analytics': ['Analytics', 'التحليلات'],
  'hp.k.analyticsHint': ['Counting which pages and which 3D styles get used, with no measurements and no card data in any event.', 'عدّ الصفحات والقطع 3D اللي بتتستخدم، من غير أي قياسات ولا بيانات كروت في أي حدث.'],
  'hp.k.marketing': ['Marketing', 'الإعلانات'],
  'hp.k.marketingHint': ['Measuring ads and showing you pieces you looked at, on other sites.', 'قياس الإعلانات وعرض قطع بصّيت عليها، على مواقع تانية.'],
  'hp.k.off': ['Both are off until you switch them on. Nothing is pre-ticked.', 'الاتنين مقفولين لحد ما تفتحهم. مفيش حاجة متعلّمة مقدماً.'],
  'hp.k.save': ['Save my choices', 'احفظ اختياراتي'],
  'hp.k.saved': ['Your cookie choices are saved on this device.', 'اختياراتك اتحفظت على الجهاز ده.'],
  'hp.k.current': ['Saved on this device: analytics {a}, marketing {m}.', 'المحفوظ على الجهاز ده: التحليلات {a}، الإعلانات {m}.'],
  'hp.k.on': ['on', 'مفتوح'], 'hp.k.offWord': ['off', 'مقفول'],
  'hp.k.change': ['You can change this at any time from this page, and a change replaces the old choice.', 'تقدر تغيّر ده في أي وقت من الصفحة دي، والتغيير بيحل محل الاختيار القديم.'],

  // FAQ
  'hp.q.1': ['Where do you deliver?', 'بتوصّلوا فين؟'],
  'hp.a.1': ['One East Cairo zone at launch, as an example. Pick your district and the site tells you straight away whether we deliver there.', 'منطقة واحدة شرق القاهرة في الإطلاق، كمثال. اختار منطقتك والموقع يقولك على طول لو بنوصّل هناك.'],
  'hp.q.2': ['How much is delivery?', 'التوصيل بكام؟'],
  'hp.a.2': ['The example fee for the East Cairo zone is shown on the delivery page and again in the bag before you pay. The real fee comes from the delivery owner.', 'الرسوم المثال لمنطقة شرق القاهرة موجودة في صفحة التوصيل وكمان في الشنطة قبل ما تدفع. والرسوم الحقيقية بتجي من مسؤول التوصيل.'],
  'hp.q.3': ['Will pieces from different brands arrive together?', 'القطع من براندات مختلفة هتوصل مع بعض؟'],
  'hp.a.3': ['Usually yes, because all the stock sits in one fulfilment centre. We only promise one box when stock, your district and the window allow it.', 'عادة أيوه، لأن المخزون كله في مخزن واحد. وبنوعد بكرتونة واحدة بس لما المخزون ومنطقتك والمعاد يسمحوا.'],
  'hp.q.4': ['How do I swap a size?', 'أبدّل المقاس إزاي؟'],
  'hp.a.4': ['Open the order, choose the item and the new size. We reserve the replacement and the pickup window together, then one visit does both.', 'افتح الطلب واختار القطعة والمقاس الجديد. بنحجز البديل والمعاد مع بعض، وزيارة واحدة تعمل الاتنين.'],
  'hp.q.5': ['How long do I have to return something?', 'عندي قد إيه أرجّع حاجة؟'],
  'hp.a.5': ['Draft wording: 14 days without a reason and 30 days for a defect. Counsel reviews the final policy and the law comes before any site rule.', 'صيغة مسوّدة: 14 يوم من غير سبب و30 يوم للعيب. المستشار القانوني يراجع السياسة النهائية والقانون فوق أي قاعدة في الموقع.'],
  'hp.q.6': ['Can I pay cash?', 'أقدر أدفع كاش؟'],
  'hp.a.6': ['Yes, up to the example cash limit. Above it, pay with a card or a wallet on the provider page.', 'أيوه، لحد الحد المثال للكاش. وفوقه ادفع بكارت أو محفظة على صفحة مقدم الخدمة.'],
  'hp.q.7': ['The order says Checking payment. Should I pay again?', 'الطلب بيقول بنتأكد من الدفع. أدفع تاني؟'],
  'hp.a.7': ['No. Wait for the provider to confirm. Paying again can take a second amount. The order page shows a safe way to retry if the first payment failed.', 'لأ. استنى مقدم الخدمة يأكد. الدفع تاني ممكن ياخد مبلغ تاني. وصفحة الطلب هتوضّح طريقة آمنة تجرّب تاني لو الأول فشل.'],
  'hp.q.8': ['Do you upload my photo to try clothes on me?', 'بتحمّلوا صورتي عشان تجرّبوا اللبس عليّا؟'],
  'hp.a.8': ['No. There is no photo upload and no AI in the fitting room. You type measurements and your browser draws a 3D body.', 'لأ. مفيش تحميل صور ومفيش ذكاء اصطناعي في غرفة القياس. إنت بتكتب قياسات والبراوزر بيرسم جسم 3D.'],
  'hp.q.9': ['Who can see my measurements?', 'مين يشوف قياساتي؟'],
  'hp.a.9': ['Only you. They stay on your device by default, are never shared with brands, creators, riders or ad tools, and you can delete them.', 'إنت بس. بتفضل على جهازك افتراضياً، وعمرها ما تتشارك مع براندات ولا صنّاع محتوى ولا مندوبين ولا أدوات إعلانات، وتقدر تمسحها.'],
  'hp.q.10': ['Which size should I take?', 'آخد أنهي مقاس؟'],
  'hp.a.10': ['Compare your chest, waist or hips with the garment table on the product page. Where two sizes are close we say which one sits closer instead of choosing for you.', 'قارن صدرك أو وسطك أو أردافك بجدول القطعة في صفحة المنتج. ولما مقاسين يكونوا قريبين بنقولك أنهي واحد أقرب بدل ما نختار بدالك.'],
  'hp.q.11': ['My phone cannot open the 3D room. Can I still buy?', 'موبايلي ما بيفتحش غرفة 3D. أقدر أشتري؟'],
  'hp.a.11': ['Yes. Without WebGL you get the real photos, the full measurement table and the size guide, and everything else works.', 'أيوه. من غير WebGL بتاخد الصور الحقيقية وجدول القياسات كامل ودليل المقاسات، وكل حاجة تانية شغالة.'],
  'hp.q.12': ['Is anything on this site real?', 'فيه حاجة حقيقية في الموقع ده؟'],
  'hp.a.12': ['The screens, the languages and the 3D are real. The brands, prices, stock, payments, deliveries and messages are examples simulated in your browser.', 'الشاشات واللغتين والـ3D حقيقيين. والبراندات والأسعار والمخزون والدفع والتوصيل والرسايل أمثلة محاكاة في البراوزر بتاعك.'],
});

/* ---------------- shared pieces ---------------- */
const GROUPS = [
  { id: 'orders', topics: ['delivery', 'returns', 'payments', 'contact'] },
  { id: 'fit', topics: ['size-guide', 'how-3d-works'] },
  { id: 'about', topics: ['our-story', 'sell-with-us', 'terms', 'privacy', 'accessibility', 'cookies'] },
];
const FAQ = [
  { n: 1, to: 'delivery' }, { n: 2, to: 'delivery' }, { n: 3, to: 'delivery' }, { n: 4, to: 'returns' },
  { n: 5, to: 'returns' }, { n: 6, to: 'payments' }, { n: 7, to: 'payments' }, { n: 8, to: 'how-3d-works' },
  { n: 9, to: 'privacy' }, { n: 10, to: 'size-guide' }, { n: 11, to: 'how-3d-works' }, { n: 12, to: 'terms' },
];
const topicTitle = (slug) => t('hp.t.' + slug);
const sec = (title, body) => html`<section class="hp-sec"><h2>${title}</h2>${body}</section>`;
const ul = (items) => html`<ul class="hp-list">${items.map((x) => html`<li>${x}</li>`)}</ul>`;
const ol = (items) => html`<ol class="hp-steps">${items.map((x) => html`<li>${x}</li>`)}</ol>`;
const draftNote = () => note(t('hp.draft'), 'warn');

// A select with a real visible label, matching field() from ui.js.
function selectField({ id, label, value = '', options, error, hint, placeholder }) {
  const desc = [hint ? id + '-hint' : '', error ? id + '-err' : ''].filter(Boolean).join(' ');
  return html`<div class="field${error ? ' has-error' : ''}">
    <label for="${id}">${label}</label>
    <select id="${id}" name="${id}" ${desc ? raw(`aria-describedby="${desc}"`) : ''} ${error ? raw('aria-invalid="true"') : ''}>
      <option value="" ${value ? '' : raw('selected')}>${placeholder}</option>
      ${options.map((o) => html`<option value="${o.v}" ${o.v === value ? raw('selected') : ''}>${o.label}</option>`)}
    </select>
    ${hint ? html`<p class="hint" id="${id}-hint">${hint}</p>` : ''}
    ${error ? html`<p class="error" id="${id}-err">${icon('alert', 'ic-xs')}<span>${error}</span></p>` : ''}
  </div>`;
}
const errorSummary = (errors, titleText) => {
  const keys = Object.keys(errors);
  if (!keys.length) return '';
  return html`<div class="error-summary" role="alert"><h2>${titleText}</h2>
    <ul>${keys.map((k) => html`<li>${errors[k]}</li>`)}</ul></div>`;
};
// Forms keep what the shopper typed: the values live here and the page re-renders from them.
const forms = {
  wait: { district: '', phone: '', consent: false, errors: {}, done: null },
  contact: { topic: '', ref: '', msg: '', name: '', phone: '', errors: {}, done: null },
  brand: { brand: '', contact: '', phone: '', cat: '', msg: '', errors: {}, done: null },
};
function failForm(ctx, state, errors) {
  state.errors = errors;
  ctx.refresh();
  const first = Object.keys(errors)[0];
  setTimeout(() => { const f = document.getElementById(first); if (f) f.focus(); }, 0);
}
const fieldVal = (el, id) => { const f = el.querySelector('#' + id); return f ? f.value : ''; };

/* ---------------- topic: delivery ---------------- */
function tDelivery(ctx) {
  const st = forms.wait;
  const uncovered = DISTRICTS.filter((d) => !d.zone);
  const list = store.get('waitlist', []);
  const win = CONFIG.delivery;
  const body = html`
    ${sec(t('hp.d.who'), html`<p>${t('hp.d.who1')}</p><p>${t('hp.d.who2')}</p>`)}
    ${sec(t('hp.d.areas'), html`
      <div class="hp-areas">${GOVS.map((g) => {
        const inGov = DISTRICTS.filter((d) => d.gov === g.id);
        if (!inGov.length) return '';
        return html`<div class="hp-area"><h3>${L(g.n)}</h3>
          <ul class="hp-dists">${inGov.map((d) => html`<li><span>${L(d.n)}</span>
            <span class="hp-dist-state ${d.zone ? 'is-ok' : ''}">${d.zone ? t('hp.d.covered') : t('hp.d.notCovered')}</span></li>`)}</ul></div>`;
      })}</div>
      <p class="hint">${exampleTag()} ${t('hp.d.areasNote')}</p>`)}
    ${sec(t('hp.d.windows'), html`
      <p class="hp-label">${t('hp.d.winList')} ${exampleTag()}</p>
      <ul class="hp-wins">${win.windows.map((w) => html`<li><bdi>${w.from}</bdi> - <bdi>${w.to}</bdi></li>`)}</ul>
      <p>${raw(t('hp.d.cutoff', { h: `<bdi>${String(win.cutoffHour).padStart(2, '0')}:00</bdi>` }))}</p>
      <p>${t('hp.d.days', { n: win.days })}</p>
      <p>${raw(t('hp.d.fee', { fee: String(egp(CONFIG.delivery.zones.east.feeP)) }))} ${exampleTag()}</p>
      ${note(t('hp.d.feeNote'))}`)}
    ${sec(t('hp.d.onebox'), html`<p>${t('hp.d.onebox1')}</p>${note(t('hp.d.onebox2'), 'warn')}`)}
    ${sec(t('hp.d.resched'), ul([t('hp.d.resched1'), t('hp.d.resched2'), t('hp.d.resched3')]))}
    ${sec(t('hp.d.wait'), html`
      <p>${t('hp.d.waitIntro')}</p>
      ${st.done ? note(st.done, 'ok') : ''}
      ${errorSummary(st.errors, t('hp.d.wait'))}
      <form id="hp-wait" novalidate>
        ${selectField({ id: 'wl-district', label: t('hp.d.waitDist'), value: st.district, error: st.errors['wl-district'],
          placeholder: t('hp.d.waitDistPh'), options: uncovered.map((d) => ({ v: d.id, label: L(d.n) })) })}
        ${field({ id: 'wl-phone', label: t('dist.wait.label'), value: st.phone, type: 'tel', inputmode: 'tel', ltr: true,
          autocomplete: 'tel', error: st.errors['wl-phone'], hint: t('dist.wait.err') })}
        <label class="check-row"><input type="checkbox" id="wl-consent" ${st.consent ? raw('checked') : ''} ${st.errors['wl-consent'] ? raw('aria-invalid="true" aria-describedby="wl-consent-err"') : ''}>
          <span>${t('dist.wait.consent')}</span></label>
        ${st.errors['wl-consent'] ? html`<p class="error" id="wl-consent-err">${icon('alert', 'ic-xs')}<span>${st.errors['wl-consent']}</span></p>` : ''}
        <button type="submit" class="btn btn-primary">${t('hp.d.waitBtn')}</button>
      </form>
      ${list.length ? html`<p class="hint">${t('hp.d.waitCount', { n: list.length })}</p>` : ''}`)}`;
  return {
    body,
    related: ['returns', 'payments', 'contact'],
    mount(el) {
      on(el, 'submit', '#hp-wait', (e) => {
        e.preventDefault();
        st.district = fieldVal(el, 'wl-district');
        st.phone = fieldVal(el, 'wl-phone');
        st.consent = !!el.querySelector('#wl-consent').checked;
        const errors = {};
        if (!st.district) errors['wl-district'] = t('hp.d.errDist');
        const phone = normPhone(st.phone);
        if (!phone) errors['wl-phone'] = t('dist.wait.err');
        if (!st.consent) errors['wl-consent'] = t('hp.d.errConsent');
        if (Object.keys(errors).length) { failForm(ctx, st, errors); return; }
        const d = getDistrict(st.district);
        const all = store.get('waitlist', []);
        all.unshift({ district: st.district, phone, at: Date.now() });
        store.set('waitlist', all);
        st.errors = {};
        st.done = t('dist.wait.done', { name: L(d.n) });
        st.district = ''; st.phone = ''; st.consent = false;
        announce(st.done);
        toast(t('c.saved'));
        ctx.refresh();
      });
    },
  };
}

/* ---------------- topic: returns ---------------- */
function tReturns() {
  const r = CONFIG.returns;
  const rows = [
    { name: t('hp.r.exA'), price: 100000, disc: 10000, kept: 90000 },
    { name: t('hp.r.exB'), price: 60000, disc: 6000, kept: 54000 },
  ];
  return {
    related: ['delivery', 'payments', 'contact'],
    body: html`
      ${sec(t('hp.r.steps'), ol([t('hp.r.s1'), t('hp.r.s2'), t('hp.r.s3'), t('hp.r.s4')]))}
      ${sec(t('hp.r.window'), html`
        ${draftNote()}
        ${ul([t('hp.r.w1', { n: r.days }), t('hp.r.w2', { n: r.defectDays })])}
        <p class="hint">${t('hp.r.wNote')}</p>`)}
      ${sec(t('hp.r.not'), html`${ul([t('hp.r.n1'), t('hp.r.n2'), t('hp.r.n3')])}<p class="hint">${exampleTag()} ${t('hp.r.n4')}</p>`)}
      ${sec(t('hp.r.money'), ul([t('hp.r.m1'), t('hp.r.m2'), t('hp.r.m3'), t('hp.r.m4')]))}
      ${sec(t('hp.r.ex'), html`
        <p>${t('hp.r.exIntro')}</p>
        <div class="table-wrap"><table><caption>${exampleTag()} ${t('hp.r.exCap')}</caption>
          <thead><tr><th scope="col">${t('hp.r.exItem')}</th><th scope="col">${t('hp.r.exPrice')}</th>
            <th scope="col">${t('hp.r.exDisc')}</th><th scope="col">${t('hp.r.exKept')}</th></tr></thead>
          <tbody>${rows.map((x) => html`<tr><th scope="row">${x.name}</th><td>${egp(x.price)}</td><td>${egp(x.disc)}</td><td>${egp(x.kept)}</td></tr>`)}</tbody>
        </table></div>
        <p>${raw(t('hp.r.exOut', { v: String(egp(54000)), p: String(egp(60000)) }))}</p>`)}
      ${sec(t('hp.r.start'), html`<p>${t('hp.r.startBody')}</p>
        <p><a class="btn" href="${href('track')}">${t('hp.trackCta')}</a></p>`)}`,
  };
}

/* ---------------- topic: payments ---------------- */
function tPayments() {
  return {
    related: ['returns', 'delivery', 'contact'],
    body: html`
      ${sec(t('hp.p.cod'), html`<p>${t('hp.p.cod1')}</p>
        <p>${raw(t('hp.p.cod2', { v: String(egp(CONFIG.cod.limitP)) }))} ${exampleTag()}</p>`)}
      ${sec(t('hp.p.card'), ul([t('hp.p.card1'), t('hp.p.card2'), t('hp.p.card3')]))}
      ${sec(t('hp.p.check'), html`<p>${t('hp.p.check1')}</p><p>${t('hp.p.check2')}</p>${note(t('hp.p.check3'), 'warn')}`)}
      ${sec(t('hp.p.rec'), html`<p>${t('hp.p.rec1')}</p><p>${t('hp.p.rec2')}</p>`)}
      ${sec(t('hp.p.ref'), html`<p>${t('hp.p.ref1')}</p><p>${t('hp.p.ref2')}</p>
        <p><a class="btn" href="${href('track')}">${t('hp.trackCta')}</a></p>`)}`,
  };
}

/* ---------------- topic: size guide ---------------- */
// Line drawings for the four body measurements, stroke only, following the text colour.
const BODY = '<path d="M24 4.5a5 5 0 1 1 0 10 5 5 0 0 1 0-10Z"/><path d="M24 15c-4 0-7 1.6-8.6 4.4L13 29l3 1.4-1 13.6h4l1 32h3l.8-24h.4l.8 24h3l1-32h4l-1-13.6 3-1.4-2.4-9.6C31 16.6 28 15 24 15Z"/>';
const TAPE = { chest: '<path d="M11 28h26"/><path d="m11 28 3-2.5M11 28l3 2.5M37 28l-3-2.5M37 28l3 2.5"/>',
  waist: '<path d="M12 40h24"/><path d="m12 40 3-2.5M12 40l3 2.5M36 40l-3-2.5M36 40l3 2.5"/>',
  hips: '<path d="M11 50h26"/><path d="m11 50 3-2.5M11 50l3 2.5M37 50l-3-2.5M37 50l3 2.5"/>',
  height: '<path d="M43 5v86"/><path d="m43 5-2.5 3M43 5l2.5 3M43 91l-2.5-3M43 91l2.5 3M38 5h10M38 91h10"/>' };
const bodyFig = (key) => raw(`<svg class="hp-fig" viewBox="0 0 48 96" width="48" height="96" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round">${BODY}${TAPE[key]}</svg>`);
function tSizeGuide() {
  const steps = [
    { k: 'chest', label: t('hp.s.chest'), how: t('hp.s.chestH') },
    { k: 'waist', label: t('hp.s.waist'), how: t('hp.s.waistH') },
    { k: 'hips', label: t('hp.s.hips'), how: t('hp.s.hipsH') },
    { k: 'height', label: t('hp.s.height'), how: t('hp.s.heightH') },
  ];
  return {
    related: ['how-3d-works', 'returns', 'contact'],
    body: html`
      ${sec(t('hp.s.body'), html`
        <p>${t('hp.s.bodyNote')}</p>
        <ol class="hp-measure">${steps.map((s, i) => html`<li><span class="hp-measure-fig">${bodyFig(s.k)}</span>
          <div><h3><span class="hp-measure-n">${i + 1}</span> ${s.label}</h3><p>${s.how}</p></div></li>`)}</ol>`)}
      ${sec(t('hp.s.garment'), ul([t('hp.s.g1'), t('hp.s.g2'), t('hp.s.g3'), t('hp.s.g4')]))}
      ${sec(t('hp.s.fits'), html`${ul([t('hp.s.fRegular'), t('hp.s.fRelaxed'), t('hp.s.fOversized')])}
        ${note(t('hp.s.room'))}
        <p><a class="btn" href="${href('fitting-room')}">${icon('cube', 'ic-s')}${t('hp.s.cta')}</a></p>`)}`,
  };
}

/* ---------------- topic: how 3D works ---------------- */
function tHow3d() {
  return {
    related: ['size-guide', 'privacy', 'contact'],
    body: html`
      ${sec(t('hp.h.real'), ul([t('hp.h.r1'), t('hp.h.r2'), t('hp.h.r3')]))}
      ${sec(t('hp.h.two'), html`<p>${t('hp.h.t1')}</p><p>${t('hp.h.t2')}</p>${note(t('hp.h.t3'))}`)}
      ${sec(t('hp.h.look'), ul([t('hp.h.l1'), t('hp.h.l2')]))}
      ${sec(t('hp.h.priv'), html`${ul([t('hp.h.p1'), t('hp.h.p2'), t('hp.h.p3')])}
        <p><a class="link-more" href="${href('help/privacy')}">${t('hp.t.privacy')}${icon('chevron', 'ic-s')}</a></p>`)}
      ${sec(t('hp.h.no3d'), html`<p>${t('hp.h.n1')}</p><p>${t('hp.h.n2')}</p>`)}
      ${sec(t('hp.h.ready'), html`${ul([t('hp.h.y1'), t('hp.h.y2'), t('hp.h.y3')])}
        <p><a class="btn" href="${href('fitting-room')}">${icon('cube', 'ic-s')}${t('hp.s.cta')}</a></p>`)}`,
  };
}

/* ---------------- topic: contact ---------------- */
const CONTACT_TOPICS = ['order', 'swap', 'payment', 'size', 'access', 'other'];
function tContact(ctx) {
  const st = forms.contact;
  const token = ctx.query.get('order');
  const order = token ? getOrder(token) : null;
  if (order && !st.ref) st.ref = order.ref;
  const mine = cases();
  const body = html`
    ${note(t('hp.c.warn'), 'warn')}
    ${order ? note(t('hp.c.linked', { ref: order.ref }), 'ok') : ''}
    ${st.done ? html`<div class="hp-done"><h2>${t('hp.c.done', { id: st.done })}</h2>
      <p class="muted">${t('hp.c.donePreview')}</p></div>` : ''}
    ${sec(t('hp.c.form'), html`
      ${errorSummary(st.errors, t('hp.c.form'))}
      <form id="hp-contact" novalidate>
        ${selectField({ id: 'ct-topic', label: t('hp.c.topic'), value: st.topic, error: st.errors['ct-topic'],
          placeholder: t('hp.c.topicPh'), options: CONTACT_TOPICS.map((x) => ({ v: x, label: t('hp.c.tp.' + x) })) })}
        ${field({ id: 'ct-ref', label: t('hp.c.ref'), value: st.ref, optional: true, ltr: true, hint: t('hp.c.refHint') })}
        ${field({ id: 'ct-msg', label: t('hp.c.msg'), value: st.msg, textarea: true, error: st.errors['ct-msg'], hint: t('hp.c.msgHint') })}
        ${field({ id: 'ct-name', label: t('hp.c.name'), value: st.name, autocomplete: 'name', error: st.errors['ct-name'] })}
        ${field({ id: 'ct-phone', label: t('hp.c.phone'), value: st.phone, type: 'tel', inputmode: 'tel', ltr: true,
          autocomplete: 'tel', error: st.errors['ct-phone'], hint: t('hp.c.phoneHint') })}
        <button type="submit" class="btn btn-primary">${t('hp.c.send')}</button>
      </form>`)}
    ${sec(t('hp.c.next'), ol([t('hp.c.n1'), t('hp.c.n2'), t('hp.c.n3'), t('hp.c.n4')]))}
    ${sec(t('hp.support'), html`<dl class="kv"><dt>${t('hp.hours')}</dt><dd>${L(CONFIG.support.hours)}</dd>
      <dt>${t('hp.reply')}</dt><dd>${L(CONFIG.support.reply)}</dd></dl>
      <p class="hint">${exampleTag()} ${t('hp.supportNote')}</p>`)}
    ${mine.length ? sec(t('hp.c.list'), html`
      <p class="hint">${t('hp.c.listNote')}</p>
      <ul class="hp-cases">${mine.map((c) => html`<li>
        <span class="hp-case-id"><bdi>${c.id}</bdi></span>
        <span class="hp-case-topic">${t('hp.c.tp.' + (CONTACT_TOPICS.includes(c.topic) ? c.topic : 'other'))}</span>
        ${c.order ? html`<span class="hp-case-order">${t('hp.c.caseOrder', { ref: c.order })}</span>` : ''}
        <span class="hp-case-state">${t(c.state === 'closed' ? 'hp.c.closed' : 'hp.c.open')}</span></li>`)}</ul>`) : ''}`;
  return {
    body,
    related: ['delivery', 'returns', 'payments'],
    mount(el) {
      on(el, 'submit', '#hp-contact', (e) => {
        e.preventDefault();
        st.topic = fieldVal(el, 'ct-topic');
        st.ref = fieldVal(el, 'ct-ref');
        st.msg = fieldVal(el, 'ct-msg');
        st.name = fieldVal(el, 'ct-name');
        st.phone = fieldVal(el, 'ct-phone');
        const errors = {};
        if (!st.topic) errors['ct-topic'] = t('hp.c.errTopic');
        if (st.msg.trim().length < 5) errors['ct-msg'] = t('hp.c.errMsg');
        if (!st.name.trim()) errors['ct-name'] = t('hp.c.errName');
        if (!normPhone(st.phone)) errors['ct-phone'] = t('dist.wait.err');
        if (Object.keys(errors).length) { failForm(ctx, st, errors); return; }
        const msg = st.ref && !order ? `[${st.ref}] ${st.msg.trim()}` : st.msg.trim();
        const c = openCase(order ? order.token : null, st.topic, msg);
        st.errors = {};
        st.done = c.id;
        st.msg = '';
        announce(t('hp.c.done', { id: c.id }));
        toast(t('hp.c.done', { id: c.id }));
        ctx.refresh();
      });
    },
  };
}

/* ---------------- topic: our story ---------------- */
function tStory() {
  return {
    related: ['sell-with-us', 'delivery', 'contact'],
    body: html`
      ${sec(t('hp.o.who'), html`<p>${t('hp.o.p1')}</p><p>${t('hp.o.p2')}</p><p>${t('hp.o.p3')}</p>
        <p class="hint">${t('hp.o.nameNote')}</p>`)}
      ${sec(t('hp.o.promise'), html`<p class="hp-quote">${t('hp.o.promiseText')}</p>
        <p class="muted">${t('hp.o.promiseNote')}</p>`)}
      ${sec(t('hp.o.plan'), ul([t('hp.o.pl1'), t('hp.o.pl2'), t('hp.o.pl3'), t('hp.o.pl4')]))}`,
  };
}

/* ---------------- topic: sell with us ---------------- */
function tSell(ctx) {
  const st = forms.brand;
  const leads = store.get('brandLeads', []);
  const body = html`
    ${sec(t('hp.w.get'), ul([t('hp.w.g1'), t('hp.w.g2'), t('hp.w.g3'), t('hp.w.g4')]))}
    ${sec(t('hp.w.must'), html`${ul([t('hp.w.m1'), t('hp.w.m2'), t('hp.w.m3'), t('hp.w.m4')])}
      <p class="hint">${t('hp.w.m5')}</p>`)}
    ${sec(t('hp.w.form'), html`
      ${note(t('hp.w.formNote'))}
      ${st.done ? note(t('hp.w.done'), 'ok') : ''}
      ${errorSummary(st.errors, t('hp.w.form'))}
      <form id="hp-brand" novalidate>
        ${field({ id: 'bl-brand', label: t('hp.w.brand'), value: st.brand, error: st.errors['bl-brand'] })}
        ${field({ id: 'bl-contact', label: t('hp.w.contact'), value: st.contact, autocomplete: 'name', error: st.errors['bl-contact'] })}
        ${field({ id: 'bl-phone', label: t('hp.w.phone'), value: st.phone, type: 'tel', inputmode: 'tel', ltr: true,
          autocomplete: 'tel', error: st.errors['bl-phone'], hint: t('dist.wait.err') })}
        ${selectField({ id: 'bl-cat', label: t('hp.w.cat'), value: st.cat, error: st.errors['bl-cat'],
          placeholder: t('hp.w.catPh'), options: CATEGORIES.map((c) => ({ v: c.id, label: L(c.n) })) })}
        ${field({ id: 'bl-msg', label: t('hp.w.msg'), value: st.msg, textarea: true, optional: true, hint: t('hp.w.msgHint') })}
        <button type="submit" class="btn btn-primary">${t('hp.w.send')}</button>
      </form>
      ${leads.length ? html`<p class="hint">${t('hp.w.count', { n: leads.length })}</p>` : ''}`)}`;
  return {
    body,
    related: ['our-story', 'terms', 'contact'],
    mount(el) {
      on(el, 'submit', '#hp-brand', (e) => {
        e.preventDefault();
        st.brand = fieldVal(el, 'bl-brand');
        st.contact = fieldVal(el, 'bl-contact');
        st.phone = fieldVal(el, 'bl-phone');
        st.cat = fieldVal(el, 'bl-cat');
        st.msg = fieldVal(el, 'bl-msg');
        const errors = {};
        if (!st.brand.trim()) errors['bl-brand'] = t('hp.w.errBrand');
        if (!st.contact.trim()) errors['bl-contact'] = t('hp.w.errContact');
        const phone = normPhone(st.phone);
        if (!phone) errors['bl-phone'] = t('dist.wait.err');
        if (!st.cat) errors['bl-cat'] = t('hp.w.errCat');
        if (Object.keys(errors).length) { failForm(ctx, st, errors); return; }
        const all = store.get('brandLeads', []);
        all.unshift({ brand: st.brand.trim(), contact: st.contact.trim(), phone, cat: st.cat, msg: st.msg.trim(), at: Date.now() });
        store.set('brandLeads', all);
        st.errors = {}; st.done = true;
        st.brand = ''; st.contact = ''; st.phone = ''; st.cat = ''; st.msg = '';
        announce(t('hp.w.done'));
        toast(t('hp.w.done'));
        ctx.refresh();
      });
    },
  };
}

/* ---------------- topic: terms ---------------- */
function tTerms() {
  return {
    related: ['privacy', 'returns', 'payments'],
    body: html`
      ${draftNote()}
      ${sec(t('hp.tm.who'), html`<p>${t('hp.tm.w1')}</p><p>${t('hp.tm.w2')}</p>`)}
      ${sec(t('hp.tm.order'), ul([t('hp.tm.o1'), t('hp.tm.o2'), t('hp.tm.o3')]))}
      ${sec(t('hp.tm.use'), ul([t('hp.tm.u1'), t('hp.tm.u2'), t('hp.tm.u3')]))}
      ${sec(t('hp.tm.rights'), html`<p>${t('hp.tm.r1')}</p><p>${t('hp.tm.r2')}</p>`)}
      ${sec(t('hp.tm.prev'), html`<p>${t('hp.tm.pv')}</p>`)}`,
  };
}

/* ---------------- topic: privacy ---------------- */
function tPrivacy(ctx) {
  const keys = store.keys().sort();
  return {
    related: ['terms', 'how-3d-works', 'cookies'],
    body: html`
      ${draftNote()}
      ${sec(t('hp.pv.meas'), ul([t('hp.pv.m1'), t('hp.pv.m2'), t('hp.pv.m3'), t('hp.pv.m4')]))}
      ${sec(t('hp.pv.cards'), html`<p>${t('hp.pv.c1')}</p>`)}
      ${sec(t('hp.pv.order'), ul([t('hp.pv.o1'), t('hp.pv.o2'), t('hp.pv.o3')]))}
      ${sec(t('hp.pv.store'), html`
        <p class="hint">${t('hp.pv.storeNote')}</p>
        ${keys.length ? html`<ul class="hp-keys">${keys.map((k) => html`<li><bdi>${k}</bdi></li>`)}</ul>`
          : html`<p class="muted">${t('hp.pv.storeEmpty')}</p>`}
        <button type="button" class="btn" id="hp-wipe" ${keys.length ? '' : raw('disabled')}>${icon('trash', 'ic-s')}${t('hp.pv.wipe')}</button>`)}
      ${sec(t('hp.pv.ask'), html`<p>${t('hp.pv.ask1')}</p>`)}`,
    mount(el) {
      on(el, 'click', '#hp-wipe', () => {
        openDialog({
          title: t('hp.pv.wipeQ'), id: 'hp-wipe-dialog',
          body: html`<p>${t('hp.pv.wipeBody')}</p>`,
          footer: html`<button type="button" class="btn" data-close="1">${t('c.cancel')}</button>
            <button type="button" class="btn btn-primary" id="hp-wipe-yes" data-autofocus>${t('hp.pv.wipeYes')}</button>`,
          onMount(panel, close) {
            panel.querySelector('#hp-wipe-yes').addEventListener('click', () => {
              wipeLocalData();
              close();
              toast(t('hp.pv.wipeDone'));
              announce(t('hp.pv.wipeDone'));
              ctx.refresh();
            });
          },
        });
      });
    },
  };
}

/* ---------------- topic: accessibility ---------------- */
function tAccessibility() {
  const on1 = store.get('reduceMotion', false);
  return {
    related: ['contact', 'how-3d-works', 'terms'],
    body: html`
      ${sec(t('hp.a.commit'), ul([t('hp.a.c1'), t('hp.a.c2'), t('hp.a.c3'), t('hp.a.c4'), t('hp.a.c5'), t('hp.a.c6'), t('hp.a.c7'), t('hp.a.c8')]))}
      ${sec(t('hp.a.motion'), html`
        <label class="check-row"><input type="checkbox" id="hp-motion" ${on1 ? raw('checked') : ''}>
          <span>${t('hp.a.motionLabel')}</span></label>
        <p class="hint" id="hp-motion-hint">${t('hp.a.motionHint')}</p>`)}
      ${sec(t('hp.a.report'), html`<p>${t('hp.a.r1')}</p><p>${t('hp.a.r2')}</p>
        <p><a class="btn" href="${href('help/contact')}">${t('hp.t.contact')}</a></p>`)}`,
    mount(el) {
      on(el, 'change', '#hp-motion', (e, box) => {
        store.set('reduceMotion', !!box.checked);
        const msg = t(box.checked ? 'hp.a.motionOn' : 'hp.a.motionOff');
        toast(msg); announce(msg);
      });
    },
  };
}

/* ---------------- topic: cookies ---------------- */
function tCookies() {
  const c = store.get('consent', { analytics: false, marketing: false, at: null });
  const word = (v) => t(v ? 'hp.k.on' : 'hp.k.offWord');
  return {
    related: ['privacy', 'terms', 'contact'],
    body: html`
      ${sec(t('hp.k.needed'), html`<p>${t('hp.k.neededBody')}</p>`)}
      ${sec(t('hp.k.choices'), html`
        <p class="hint">${t('hp.k.off')}</p>
        <form id="hp-consent" novalidate>
          <label class="check-row"><input type="checkbox" id="ck-analytics" ${c.analytics ? raw('checked') : ''}>
            <span><strong>${t('hp.k.analytics')}</strong><br><span class="small muted">${t('hp.k.analyticsHint')}</span></span></label>
          <label class="check-row"><input type="checkbox" id="ck-marketing" ${c.marketing ? raw('checked') : ''}>
            <span><strong>${t('hp.k.marketing')}</strong><br><span class="small muted">${t('hp.k.marketingHint')}</span></span></label>
          <button type="submit" class="btn btn-primary">${t('hp.k.save')}</button>
        </form>
        ${c.at ? html`<p class="hint">${t('hp.k.current', { a: word(c.analytics), m: word(c.marketing) })}</p>` : ''}
        <p class="hint">${t('hp.k.change')}</p>`)}`,
    mount(el) {
      on(el, 'submit', '#hp-consent', (e) => {
        e.preventDefault();
        store.set('consent', {
          analytics: !!el.querySelector('#ck-analytics').checked,
          marketing: !!el.querySelector('#ck-marketing').checked,
          at: Date.now(),
        });
        toast(t('hp.k.saved')); announce(t('hp.k.saved'));
      });
    },
  };
}

const INTRO = {
  delivery: 'hp.d.intro', returns: 'hp.r.intro', payments: 'hp.p.intro', 'size-guide': 'hp.s.intro',
  'how-3d-works': 'hp.h.intro', contact: 'hp.c.intro', 'our-story': 'hp.o.intro', 'sell-with-us': 'hp.w.intro',
  terms: 'hp.tm.intro', privacy: 'hp.pv.intro', accessibility: 'hp.a.intro', cookies: 'hp.k.intro',
};
const TOPICS = {
  delivery: tDelivery, returns: tReturns, payments: tPayments, 'size-guide': tSizeGuide,
  'how-3d-works': tHow3d, contact: tContact, 'our-story': tStory, 'sell-with-us': tSell,
  terms: tTerms, privacy: tPrivacy, accessibility: tAccessibility, cookies: tCookies,
};

/* ---------------- landing ---------------- */
const norm = (s) => normDigits(String(s)).toLowerCase().replace(/[\u064B-\u0652\u0640]/g, '').replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه');
function landing() {
  const faqs = FAQ.map((f) => ({ ...f, q: t('hp.q.' + f.n), a: t('hp.a.' + f.n) }));
  return {
    title: t('hp.title'),
    cls: 'page-help',
    html: html`<div class="container narrow hp-landing">
      <h1 class="page-title">${t('hp.title')}</h1>
      <p class="page-sub">${t('hp.sub')}</p>

      <form class="hp-search" id="hp-search" role="search" autocomplete="off" novalidate>
        <label for="hp-q">${t('hp.search')}</label>
        <div class="hp-search-row">
          ${icon('search', 'ic-s')}
          <input type="search" id="hp-q" name="q" placeholder="${t('hp.searchPh')}" enterkeyhint="search" aria-describedby="hp-count">
          <button type="button" class="btn btn-s" id="hp-clear">${t('c.clear')}</button>
        </div>
      </form>
      <p class="hp-count" id="hp-count" role="status" aria-live="polite">${t('hp.count', { n: faqs.length })}</p>

      <section class="hp-sec" aria-labelledby="hp-faq-h">
        <h2 id="hp-faq-h">${t('hp.faqTitle')}</h2>
        <div id="hp-faq-list">
          ${faqs.map((f) => html`<details class="acc" data-faq="${norm(f.q + ' ' + f.a + ' ' + topicTitle(f.to))}">
            <summary><span>${f.q}</span>${icon('down', 'ic-s')}</summary>
            <div class="acc-body"><p>${f.a}</p>
              <p><a class="link-more" href="${href('help/' + f.to)}">${t('hp.readMore')}: ${topicTitle(f.to)}${icon('chevron', 'ic-s')}</a></p></div>
          </details>`)}
        </div>
        <p class="hp-none" id="hp-none" hidden>${t('hp.none')}
          <a class="link-more" href="${href('help/contact')}">${t('hp.noneCta')}${icon('chevron', 'ic-s')}</a></p>
      </section>

      <section class="hp-sec" aria-labelledby="hp-topics-h">
        <h2 id="hp-topics-h">${t('hp.topics')}</h2>
        <div class="hp-groups">${GROUPS.map((g) => html`<nav class="hp-group" aria-labelledby="hp-g-${g.id}">
          <h3 id="hp-g-${g.id}">${t('hp.g.' + g.id)}</h3>
          <ul>${g.topics.map((slug) => html`<li><a href="${href('help/' + slug)}">${topicTitle(slug)}${icon('chevron', 'ic-s')}</a></li>`)}</ul>
        </nav>`)}</div>
      </section>

      <section class="hp-sec" aria-labelledby="hp-support-h">
        <h2 id="hp-support-h">${t('hp.support')}</h2>
        <dl class="kv"><dt>${t('hp.hours')}</dt><dd>${L(CONFIG.support.hours)}</dd>
          <dt>${t('hp.reply')}</dt><dd>${L(CONFIG.support.reply)}</dd></dl>
        <p class="hint">${exampleTag()} ${t('hp.supportNote')}</p>
        <div class="row">
          <a class="btn btn-primary" href="${href('help/contact')}">${t('hp.t.contact')}</a>
          <a class="btn" href="${href('track')}">${icon('truck', 'ic-s')}${t('hp.trackCta')}</a>
        </div>
      </section>
    </div>`,
    mount(el) {
      const input = el.querySelector('#hp-q');
      const count = el.querySelector('#hp-count');
      const none = el.querySelector('#hp-none');
      const items = [...el.querySelectorAll('[data-faq]')];
      const apply = () => {
        const q = norm(input.value).trim();
        let n = 0;
        items.forEach((it) => {
          const hit = !q || it.dataset.faq.includes(q);
          it.hidden = !hit;
          if (hit) n++; else it.open = false;
        });
        count.textContent = n === 0 ? t('hp.count0') : n === 1 ? t('hp.count1') : t('hp.count', { n });
        none.hidden = n > 0;
      };
      on(el, 'input', '#hp-q', apply);
      on(el, 'submit', '#hp-search', (e) => e.preventDefault());
      on(el, 'click', '#hp-clear', () => { input.value = ''; apply(); input.focus(); });
    },
  };
}

/* ---------------- route ---------------- */
export default function (ctx) {
  const slug = ctx.parts[1];
  if (!slug) return landing();
  const build = TOPICS[slug];
  if (!build) return null; // unknown topic: the router shows its own 404
  const page = build(ctx);
  const title = topicTitle(slug);
  const related = (page.related || []).filter((s) => s !== slug);
  return {
    title,
    cls: 'page-help',
    html: html`<div class="container narrow hp-topic">
      ${crumbs([{ label: t('c.home'), href: href('') }, { label: t('hp.title'), href: href('help') }, { label: title }])}
      <h1 class="page-title">${title}</h1>
      <p class="page-sub">${t(INTRO[slug])}</p>
      ${page.body}
      ${related.length ? html`<nav class="hp-related" aria-labelledby="hp-rel-h">
        <h2 id="hp-rel-h">${t('hp.related')}</h2>
        <ul>${related.map((s) => html`<li><a href="${href('help/' + s)}">${topicTitle(s)}${icon('chevron', 'ic-s')}</a></li>`)}</ul>
      </nav>` : ''}
      <p class="hp-back"><a class="link-more" href="${href('help')}">${icon('back', 'ic-s')}${t('hp.title')}</a></p>
    </div>`,
    mount(el, c) { if (page.mount) page.mount(el, c); },
  };
}
