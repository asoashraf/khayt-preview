// pages/fitting.js : the 3D Fitting Room.
// The poster and all buying controls work before any 3D code is loaded. The 3D runtime (avatar3d.js + three)
// is fetched only when the shopper asks for the avatar. Size guidance always comes from typed measurements.
import { html, raw, t, L, lang, addStrings, href, go, on, icon, store, toast, announce, openDialog, egp, nf, parseNum, reducedMotion, buildQuery } from '../core.js';
import { getProduct, getLook, COLORS, liveProducts, sizeLabel, curPrice } from '../data.js';
import { available, productAvailable, findVariant, addToBag, measurements, appearance, fitPref, deleteMeasurements, saveOutfit, saved, BODY_PRESETS, RANGES, DEFAULT_LOOK } from '../shop.js';
import { recommend, explain, neededKeys, FIT_RULES } from '../fit.js';
import { measureTable, flyToBag, copyText, note, pickColor } from '../ui.js';
import { garmentSVG } from '../art.js';

addStrings({
  'fr.title': ['3D Fitting Room', 'غرفة القياس 3D'],
  'fr.sub': ['Shape an avatar with your own measurements and see how a size sits. Real 3D drawn on your device: no photos, no AI.', 'شكّل أفاتار بقياساتك وشوف المقاس هيقعد إزاي. 3D حقيقي بيترسم على جهازك: من غير صور ومن غير ذكاء اصطناعي.'],
  'fr.limit': ['The preview shows shape and color. The size suggestion comes only from the measurements you type and the measured garment.', 'المعاينة بتوريك الشكل واللون. ترشيح المقاس بييجي بس من القياسات اللي بتكتبها ومن قياسات القطعة نفسها.'],
  'fr.back': ['Back to {name}', 'ارجع لـ{name}'], 'fr.back.look': ['Back to the look', 'ارجع للّوك'],
  'fr.start.default': ['Use default avatar', 'استخدم الأفاتار الافتراضي'], 'fr.start.mine': ['Open on my avatar', 'افتح على الأفاتار بتاعي'], 'fr.start.adjust': ['Adjust measurements', 'عدّل القياسات'],
  'fr.start.note': ['The 3D view loads only when you choose one of these.', 'عرض الـ3D بيتحمّل بس لما تختار واحد من دول.'],
  'fr.loading': ['Loading the 3D view', 'بنحمّل عرض الـ3D'],
  'fr.fail.t': ['The 3D view did not load', 'عرض الـ3D ما اتحمّلش'], 'fr.fail.b': ['Check your connection and try again. Photos and the size table still work.', 'راجع الاتصال وجرّب تاني. الصور وجدول المقاسات شغالين.'],
  'fr.nogl.t': ['3D is not available on this device or browser', 'الـ3D مش متاح على الجهاز أو المتصفح ده'], 'fr.nogl.b': ['You can still pick a size from the photos and the measurement table, and buy as usual.', 'تقدر برضه تختار المقاس من الصور وجدول القياسات وتشتري عادي.'],
  'fr.lost.t': ['The 3D view stopped', 'عرض الـ3D وقف'], 'fr.lost.b': ['Your bag and measurements are safe. Restart the view to carry on.', 'الشنطة والقياسات في أمان. شغّل العرض تاني وكمّل.'], 'fr.lost.btn': ['Restart 3D', 'شغّل الـ3D تاني'],
  'fr.unavail': ['Preview unavailable for these measurements', 'المعاينة مش متاحة للقياسات دي'],
  'fr.unavail.b': ['We kept your numbers exactly as typed and still use them for the size suggestion. The avatar is only drawn inside the preview range.', 'سبنا أرقامك زي ما كتبتها ولسه بنستخدمها في ترشيح المقاس. الأفاتار بيترسم جوه حدود المعاينة بس.'],
  'fr.unavail.edit': ['Check my measurements', 'راجع قياساتي'],
  'fr.unsup.t': ['{name} is not available in 3D', '{name} مش متاح 3D'],
  'fr.why.queue': ['Its 3D model is still being prepared.', 'موديل الـ3D بتاعه لسه بيتجهّز.'], 'fr.why.qa': ['Its 3D model is in quality check and is not shown until it passes.', 'موديل الـ3D بتاعه في مراجعة الجودة ومش هيظهر غير لما يعدّي.'],
  'fr.why.print': ['Its print is not mapped to 3D yet.', 'الطبعة اللي عليه لسه ما اتركّبتش 3D.'], 'fr.why.na': ['This type of item is not shown in 3D.', 'النوع ده من القطع ما بيتعرضش 3D.'],
  'fr.why.off': ['Its 3D model is switched off while we fix it.', 'موديل الـ3D بتاعه مقفول لحد ما نصلّحه.'],
  'fr.unsup.b': ['Use the real photos and the size table instead. Buying works as usual.', 'استخدم الصور وجدول المقاسات بدلها. الشراء شغال عادي.'],
  'fr.unsup.photos': ['See photos', 'شوف الصور'], 'fr.unsup.guide': ['Size table', 'جدول المقاسات'], 'fr.unsup.other': ['Try other pieces in 3D', 'جرّب قطع تانية 3D'],
  'fr.view.group': ['View controls', 'التحكم في العرض'], 'fr.view.front': ['Front', 'قدام'], 'fr.view.side': ['Side', 'جنب'], 'fr.view.back': ['Back', 'ضهر'],
  'fr.view.rotl': ['Rotate left', 'لف شمال'], 'fr.view.rotr': ['Rotate right', 'لف يمين'], 'fr.view.zin': ['Zoom in', 'قرّب'], 'fr.view.zout': ['Zoom out', 'بعّد'], 'fr.view.reset': ['Reset view', 'رجّع العرض'],
  'fr.canvas': ['3D preview of the outfit on the avatar. Arrow keys rotate and zoom. The same controls are in the buttons below.', 'معاينة 3D للّبس على الأفاتار. الأسهم بتلف وبتقرّب. نفس التحكم موجود في الزراير اللي تحت.'],
  'fr.canvas.hint': ['Drag to rotate. Pinch or use the buttons to zoom.', 'اسحب عشان تلف. قرّب بصباعين أو بالزراير.'],
  'fr.live.h': ['What you are looking at', 'إنت شايف إيه'], 'fr.live.piece': ['{name} by {brand}, {color}, size {size}', '{name} من {brand}، {color}، مقاس {size}'],
  'fr.live.view': ['View: {v}', 'العرض: {v}'], 'fr.live.body.default': ['Default avatar, {h} cm tall. Add your measurements to see your own shape.', 'أفاتار افتراضي طوله {h} سم. ضيف قياساتك عشان تشوف شكلك إنت.'],
  'fr.live.body.mine': ['Avatar built from your measurements.', 'الأفاتار معمول من قياساتك.'], 'fr.live.body.mix': ['Avatar built from your measurements, with default values where you have not typed one.', 'الأفاتار معمول من قياساتك، مع قيم افتراضية في اللي ما كتبتوش.'],
  'fr.live.body.shared': ['Neutral mannequin. Nothing about the sender is shown.', 'مانيكان محايد. مفيش أي حاجة عن اللي بعت اللينك.'],
  'fr.live.none': ['The 3D view is not open. The pieces and sizes below are still correct.', 'عرض الـ3D مش مفتوح. القطع والمقاسات اللي تحت صح برضه.'],
  'fr.live.empty': ['No pieces on the avatar yet.', 'مفيش قطع على الأفاتار لسه.'],
  'fr.note.tight': ['{name}, {size}: somewhere the measured garment is narrower than the body, so it is drawn skin-tight. Expect it to feel tight.', '{name}، {size}: القطعة في حتة أضيق من الجسم، فاترسمت لازقة. غالبًا هتبقى ضيقة.'],
  'fr.note.floor': ['{name}, {size}: the measured length reaches the floor at this height.', '{name}، {size}: الطول المتقاس بيوصل للأرض على الطول ده.'],
  'fr.note.failed': ['{name} could not be drawn. Use the photos and the size table.', '{name} ما اترسمش. استخدم الصور وجدول المقاسات.'],
  'fr.live.notRendered': ['In the outfit but not drawn in 3D: {list}', 'في اللبس بس مش مرسوم 3D: {list}'],
  'fr.live.compare': ['Comparing {name}: size {a} is solid, size {b} is the red see-through outline.', 'مقارنة {name}: مقاس {a} هو المصمت، ومقاس {b} هو الخط الأحمر الشفاف.'],
  'fr.tabs': ['Fitting room controls', 'تحكم غرفة القياس'], 'fr.tab.outfit': ['Outfit', 'اللبس'], 'fr.tab.measure': ['Measurements', 'القياسات'], 'fr.tab.look': ['Appearance', 'الشكل'], 'fr.tab.fit': ['Fit and size', 'المقاس'], 'fr.tab.style': ['Styling', 'التنسيق'],
  'fr.panel.hide': ['Hide controls', 'اخفي التحكم'], 'fr.panel.show': ['Show controls', 'اظهر التحكم'], 'fr.undo': ['Undo', 'تراجع'], 'fr.undo.done': ['Last change undone', 'رجّعنا آخر تغيير'], 'fr.reset': ['Reset changes', 'رجّع زي ما كان'], 'fr.reset.done': ['Back to how it was when you opened this page', 'رجع زي ما كان لما فتحت الصفحة'],
  'fr.role.top': ['Top', 'فوق'], 'fr.role.bottom': ['Bottom', 'تحت'], 'fr.role.outer': ['Outer layer', 'طبقة خارجية'], 'fr.role.onepiece': ['Dress or one-piece', 'فستان أو قطعة واحدة'],
  'fr.add.top': ['Add a top', 'ضيف قطعة فوق'], 'fr.add.bottom': ['Add a bottom', 'ضيف قطعة تحت'], 'fr.add.outer': ['Add an outer layer', 'ضيف طبقة خارجية'], 'fr.add.onepiece': ['Add a dress', 'ضيف فستان'],
  'fr.piece.change': ['Change', 'غيّر'], 'fr.piece.changeN': ['Change {name}', 'غيّر {name}'], 'fr.piece.remove': ['Remove {name} from the outfit', 'شيل {name} من اللبس'], 'fr.piece.photos': ['Photos and details', 'الصور والتفاصيل'],
  'fr.piece.color': ['Color: {name}', 'اللون: {name}'], 'fr.piece.size': ['Size: {size}', 'المقاس: {size}'], 'fr.piece.out': ['Sold out in this color and size', 'خلص في اللون والمقاس ده'], 'fr.piece.low': ['Only {n} left', 'باقي {n} بس'],
  'fr.piece.add': ['Add to bag', 'ضيف للشنطة'], 'fr.piece.table': ['Size table', 'جدول المقاسات'], 'fr.piece.outOpt': ['{size}, sold out', '{size}، خلص'], 'fr.piece.colorOut': ['{name}, sold out', '{name}، خلص'],
  'fr.rule.onepiece': ['A dress takes the place of a top and a bottom, so those were taken off.', 'الفستان بياخد مكان القطعة اللي فوق واللي تحت، فشلناهم.'], 'fr.rule.sep': ['A top or a bottom takes the place of a dress, so the dress was taken off.', 'القطعة اللي فوق أو تحت بتاخد مكان الفستان، فشلنا الفستان.'],
  'fr.rule.note': ['One piece per layer. Combinations that have not been checked together are not drawn.', 'قطعة واحدة في كل طبقة. التركيبات اللي ما اتراجعتش مع بعض ما بتترسمش.'],
  'fr.pick.empty': ['No 3D-ready pieces in stock for this layer right now.', 'مفيش قطع جاهزة 3D ومتوفرة للطبقة دي دلوقتي.'], 'fr.pick.note': ['Pieces with an approved 3D model, in stock.', 'قطع ليها موديل 3D معتمد ومتوفرة.'],
  'fr.list.h': ['In the outfit, not drawn in 3D', 'في اللبس ومش مرسوم 3D'], 'fr.list.b': ['These stay in your outfit as a shopping list. You can still pick a color and size and add them to the bag.', 'دول بيفضلوا في اللبس كقايمة شراء. تقدر تختار اللون والمقاس وتضيفهم للشنطة.'],
  'fr.empty': ['The outfit is empty. Add a piece to start.', 'اللبس فاضي. ضيف قطعة عشان تبدأ.'],
  'fr.m.intro': ['In cm, measured on your body, not on clothes.', 'بالسنتيمتر ومتقاسة على جسمك مش على هدومك.'], 'fr.m.need': ['Needed for this outfit', 'المطلوب للّبس ده'], 'fr.m.neednone': ['These pieces need no body measurements for a size suggestion.', 'القطع دي مش محتاجة قياسات جسم عشان ترشيح المقاس.'],
  'fr.m.height': ['Height', 'الطول'], 'fr.m.chest': ['Chest, around the fullest part', 'محيط الصدر عند أعرض حتة'], 'fr.m.waist': ['Waist, around the narrowest part', 'محيط الوسط عند أضيق حتة'], 'fr.m.hips': ['Hips, around the fullest part', 'محيط الأرداف عند أعرض حتة'], 'fr.m.weight': ['Weight', 'الوزن'],
  'fr.m.height.hint': ['Changes the avatar and where hems fall. Not used for the size suggestion.', 'بيغيّر الأفاتار ومكان نهاية القطعة. مش داخل في ترشيح المقاس.'],
  'fr.m.weight.hint': ['Visual only. It shapes the avatar where you have not typed a measurement and is never used for size suggestions.', 'للشكل بس. بيظبط الأفاتار في اللي ما كتبتوش، وعمره ما بيدخل في ترشيح المقاس.'],
  'fr.m.adv': ['Advanced: full body', 'متقدم: الجسم كله'], 'fr.m.bad': ['Enter a number in cm, for example 96 or 96.5.', 'اكتب رقم بالسنتيمتر، مثلًا 96 أو 96.5.'], 'fr.m.badkg': ['Enter a number in kg, for example 70.', 'اكتب رقم بالكيلو، مثلًا 70.'],
  'fr.m.out': ['Outside the preview range ({a} to {b}). Your number is kept.', 'بره حدود المعاينة (من {a} لـ{b}). رقمك محفوظ زي ما هو.'],
  'fr.m.minus': ['{label}: 1 less', '{label}: نقّص 1'], 'fr.m.plus': ['{label}: 1 more', '{label}: زوّد 1'],
  'fr.m.local': ['Measurements stay on this device. They are never sent to brands, creators or riders and never go into a share link.', 'القياسات بتفضل على الجهاز ده. ما بتتبعتش لبراندات ولا صنّاع محتوى ولا مناديب، ومش بتدخل في أي لينك مشاركة.'],
  'fr.m.digits': ['Arabic or English digits and decimals both work. Arrow keys change a value by 1.', 'الأرقام العربي أو الإنجليزي والكسور شغالين. الأسهم بتغيّر القيمة بـ1.'],
  'fr.m.delete': ['Delete measurements from this device', 'امسح القياسات من الجهاز ده'], 'fr.m.deleted': ['Measurements deleted from this device', 'القياسات اتمسحت من الجهاز ده'], 'fr.m.none': ['No measurements are stored on this device.', 'مفيش قياسات محفوظة على الجهاز ده.'],
  'fr.m.help': ['How to measure', 'إزاي تقيس'], 'fr.m.draw': ['Where to measure: 1 chest, 2 waist, 3 hips. Keep the tape level and snug, not tight. Measure from the front, tape flat across the back.', 'أماكن القياس: 1 الصدر، 2 الوسط، 3 الأرداف. خلّي المازورة مستوية ومظبوطة من غير شد. قيس من قدام والمازورة مفرودة على الضهر.'],
  'fr.m.saved': ['Saved on this device', 'اتحفظ على الجهاز ده'],
  'fr.a.intro': ['Visual only. Nothing here changes a size suggestion.', 'للشكل بس. مفيش حاجة هنا بتغيّر ترشيح المقاس.'],
  'fr.a.pres': ['Body preset', 'شكل الجسم الأساسي'], 'fr.a.pres.f': ['Feminine proportions', 'نِسب أنثوية'], 'fr.a.pres.m': ['Masculine proportions', 'نِسب ذكورية'], 'fr.a.pres.n': ['Neutral proportions', 'نِسب محايدة'], 'fr.a.pres.x': ['Prefer not to say', 'أفضّل ما أقولش'],
  'fr.a.pres.hint': ['Sets the starting shape only where you have not typed a measurement.', 'بيحدد الشكل المبدئي بس في اللي ما كتبتوش.'],
  'fr.a.skin': ['Skin tone', 'لون البشرة'], 'fr.a.tone': ['Tone {n}', 'درجة {n}'],
  'fr.a.hairLen': ['Hair length', 'طول الشعر'], 'fr.a.len.none': ['None', 'من غير'], 'fr.a.len.short': ['Short', 'قصير'], 'fr.a.len.medium': ['Medium', 'متوسط'], 'fr.a.len.long': ['Long', 'طويل'],
  'fr.a.hairStyle': ['Hair style', 'شكل الشعر'], 'fr.a.st.straight': ['Straight', 'ناعم'], 'fr.a.st.wavy': ['Wavy', 'مموّج'], 'fr.a.st.curly': ['Curly', 'كيرلي'], 'fr.a.st.tied': ['Tied back', 'مربوط'],
  'fr.a.hairColor': ['Hair color', 'لون الشعر'], 'fr.a.hc.0': ['Black', 'أسود'], 'fr.a.hc.1': ['Dark brown', 'بني غامق'], 'fr.a.hc.2': ['Brown', 'بني'], 'fr.a.hc.3': ['Light brown', 'بني فاتح'], 'fr.a.hc.4': ['Auburn', 'أحمر نحاسي'], 'fr.a.hc.5': ['Grey', 'رمادي'],
  'fr.a.cover': ['Head cover', 'غطا الراس'], 'fr.a.cover.on': ['Wear a head cover', 'البس غطا راس'], 'fr.a.coverColor': ['Cover color', 'لون الغطا'],
  'fr.a.beard': ['Beard', 'الدقن'], 'fr.a.bd.none': ['None', 'من غير'], 'fr.a.bd.stubble': ['Stubble', 'خفيفة'], 'fr.a.bd.short': ['Short', 'قصيرة'], 'fr.a.bd.full': ['Full', 'كاملة'], 'fr.a.beardColor': ['Beard color', 'لون الدقن'],
  'fr.f.pref': ['Fit preference', 'تحب اللبس إزاي'], 'fr.f.sug': ['Size suggestion', 'ترشيح المقاس'], 'fr.f.showing': ['On the avatar now: {size}', 'على الأفاتار دلوقتي: {size}'], 'fr.f.use': ['Show {size} on the avatar', 'اعرض {size} على الأفاتار'],
  'fr.f.typed': ['Suggestions use only the measurements you typed. The body preset, weight and appearance never change them.', 'الترشيح بيعتمد بس على القياسات اللي كتبتها. شكل الجسم الأساسي والوزن والشكل ما بيغيّروش فيه.'],
  'fr.f.add': ['Add my measurements', 'ضيف قياساتي'], 'fr.f.alert': ['Ask for a stock alert on the product page', 'اطلب تنبيه توفّر من صفحة المنتج'],
  'fr.f.compare': ['Compare two sizes', 'قارن مقاسين'], 'fr.f.compare.piece': ['Piece to compare', 'القطعة اللي هتقارنها'], 'fr.f.compare.with': ['Compare {size} with', 'قارن {size} مع'], 'fr.f.compare.off': ['No comparison', 'من غير مقارنة'],
  'fr.f.compare.note': ['Solid: {a}. Red see-through outline: {b}.', 'المصمت: {a}. الخط الأحمر الشفاف: {b}.'], 'fr.f.compare.diff': ['{b} compared with {a}, measured on the garment:', '{b} مقارنة بـ{a}، بقياس القطعة نفسها:'],
  'fr.f.compare.same': ['Same on every measured point.', 'زي بعض في كل القياسات.'], 'fr.f.compare.one': ['This piece comes in one size.', 'القطعة دي مقاس واحد.'], 'fr.f.compare.need': ['Add a 3D piece to compare sizes.', 'ضيف قطعة 3D عشان تقارن المقاسات.'],
  'fr.s.intro': ['Ideas to try side by side. They are choices, not rules, and they never read your body, size or skin tone.', 'أفكار تجرّبها جنب بعض. دي اختيارات مش قواعد، وما بتبصّش على جسمك ولا مقاسك ولا لون بشرتك.'],
  'fr.s.on': ['Show styling ideas', 'اعرض أفكار التنسيق'], 'fr.s.off': ['Styling ideas are off.', 'أفكار التنسيق مقفولة.'],
  'fr.s.palette': ['Palette', 'باليتة الألوان'], 'fr.s.pal.none': ['No palette', 'من غير باليتة'], 'fr.s.pal.cool': ['Cool', 'باردة'], 'fr.s.pal.warm': ['Warm', 'دافية'], 'fr.s.pal.neutral': ['Neutral', 'محايدة'], 'fr.s.pal.contrast': ['High contrast', 'تباين عالي'],
  'fr.s.pal.b': ['Pick a palette to see which colors of each piece belong to it.', 'اختار باليتة عشان تشوف ألوان كل قطعة اللي جواها.'], 'fr.s.pal.nomatch': ['No color of this piece is in the palette.', 'مفيش لون من القطعة دي في الباليتة.'], 'fr.s.try': ['Try {color} on {name}', 'جرّب {color} على {name}'],
  'fr.s.ideas': ['Pairing notes', 'ملاحظات التنسيق'],
  'fr.s.tip.contrast': ['{a} next to {b} keeps the contrast high.', '{a} جنب {b} بيخلّي التباين عالي.'], 'fr.s.tip.tonal': ['{a} and {b} are close in tone, so the outfit reads as one line.', '{a} و{b} قريبين في الدرجة، فاللبس باين كخط واحد.'],
  'fr.s.tip.outerShort': ['{outer} ends above the hem of {inner}, so a band of {inner} shows below it.', '{outer} بيخلص قبل نهاية {inner}، فبيبان جزء من {inner} من تحته.'],
  'fr.s.tip.outerLong': ['{outer} is longer than {inner} and covers it from the side and back.', '{outer} أطول من {inner} وبيغطيه من الجنب والضهر.'],
  'fr.s.tip.loose': ['Both {a} and {b} are cut loose. A closer piece on one of them shows more of the other shape.', '{a} و{b} الاتنين قصّتهم واسعة. قطعة أقرب للجسم في واحد منهم بتبيّن شكل التاني أكتر.'],
  'fr.s.tip.open': ['{outer} is worn open, so it adds coverage without hiding the line of {inner}.', '{outer} مفتوح، فبيزوّد التغطية من غير ما يخبّي خط {inner}.'],
  'fr.s.tip.one': ['Add a second piece to see pairing notes.', 'ضيف قطعة تانية عشان تشوف ملاحظات التنسيق.'],
  'fr.s.alt': ['Try a different shape', 'جرّب شكل تاني'], 'fr.s.alt.shorter': ['Shorter: {name}', 'أقصر: {name}'], 'fr.s.alt.longer': ['Longer: {name}', 'أطول: {name}'], 'fr.s.alt.relaxed': ['More relaxed: {name}', 'أوسع: {name}'], 'fr.s.alt.closer': ['Closer cut: {name}', 'أقرب للجسم: {name}'],
  'fr.s.swapped': ['{a} swapped for {b}', '{a} اتبدّل بـ{b}'],
  'fr.act.h': ['Buy and keep', 'اشتري واحفظ'], 'fr.act.add1': ['Add to bag · {price}', 'ضيف للشنطة · {price}'], 'fr.act.addAll': ['Add all {n} pieces · {price}', 'ضيف الـ{n} قطع · {price}'],
  'fr.act.added1': ['Added to bag: {name}, {size}', 'اتضاف للشنطة: {name}، {size}'], 'fr.act.added': ['{n} pieces added to bag', '{n} قطع اتضافوا للشنطة'],
  'fr.act.partial.t': ['Some pieces cannot be added', 'فيه قطع مش هينفع تتضاف'], 'fr.act.partial.b': ['Not available in the chosen color and size:', 'مش متوفرين في اللون والمقاس اللي اخترتهم:'], 'fr.act.partial.go': ['Add the other {n}', 'ضيف الـ{n} الباقيين'],
  'fr.act.none': ['None of these pieces can be added in the chosen color and size.', 'ولا قطعة من دول ينفع تتضاف باللون والمقاس اللي اخترتهم.'],
  'fr.act.save': ['Save outfit', 'احفظ اللبس'], 'fr.save.title': ['Save this outfit', 'احفظ اللبس ده'], 'fr.save.name': ['Outfit name', 'اسم اللبس'], 'fr.save.default': ['My outfit {n}', 'لبسي {n}'],
  'fr.save.note': ['Saved on this device with the products, colors and sizes. No measurements are stored with it.', 'بيتحفظ على الجهاز ده بالمنتجات والألوان والمقاسات. مفيش قياسات بتتحفظ معاه.'], 'fr.save.done': ['Outfit saved', 'اللبس اتحفظ'], 'fr.save.view': ['View saved', 'شوف المحفوظات'], 'fr.save.err': ['Give the outfit a name.', 'اكتب اسم للّبس.'],
  'fr.act.image': ['Download image', 'نزّل صورة'], 'fr.image.need': ['Open the 3D view first.', 'افتح عرض الـ3D الأول.'], 'fr.image.done': ['Image downloaded. It shows the avatar as you see it now.', 'الصورة اتنزّلت. فيها الأفاتار زي ما إنت شايفه دلوقتي.'],
  'fr.act.share': ['Copy share link', 'انسخ لينك المشاركة'],
  'fr.share.note': ['The share link holds products, colors and sizes only. Whoever opens it sees a neutral mannequin, never your measurements or avatar.', 'لينك المشاركة فيه المنتجات والألوان والمقاسات بس. اللي يفتحه بيشوف مانيكان محايد، مش قياساتك ولا الأفاتار بتاعك.'],
  'fr.shared.t': ['Shared outfit', 'لبس متشارك'], 'fr.shared.b': ['You are seeing it on a neutral mannequin. Nothing about the sender was shared.', 'إنت شايفه على مانيكان محايد. مفيش أي حاجة عن اللي بعته اتشاركت.'], 'fr.shared.btn': ['Try it on my avatar', 'جرّبه على الأفاتار بتاعي'],
});

/* Swatch colours for the appearance panel. Same lists as PALETTE in avatar3d.js, repeated here so the panel
   can be drawn before the 3D runtime is downloaded. */
const SKIN = ['#f1d3bd', '#e3b791', '#cd9a70', '#b07a52', '#8a5a3a', '#5c3b27'];
const HAIR = ['#1c1714', '#3a2a1e', '#6b4a2f', '#a8763e', '#7a2e1f', '#8f8f8f'];
const COVER = [['black', '#252320'], ['white', '#f4f1ea'], ['sand', '#d6c4a3'], ['navy', '#1f2a44'], ['burgundy', '#6d2433'], ['sage', '#a3b096']];
const ROLES = ['top', 'bottom', 'outer', 'onepiece'];
const BODY_KEYS = ['height', 'chest', 'waist', 'hips', 'weight'];
const TABS = ['outfit', 'measure', 'look', 'fit', 'style'];
// Named palettes are merchandising choices over colour ids. EXAMPLE lists for the preview.
const PALETTES = {
  cool: ['navy', 'sky', 'grey', 'charcoal', 'teal', 'lilac', 'white', 'black', 'sage'],
  warm: ['sand', 'camel', 'choc', 'terracotta', 'mustard', 'olive', 'burgundy', 'offwhite', 'rose'],
  neutral: ['black', 'white', 'offwhite', 'grey', 'charcoal', 'sand', 'camel', 'navy'],
  contrast: ['black', 'white', 'burgundy', 'navy', 'mustard', 'teal', 'terracotta'],
};
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const clone = (o) => JSON.parse(JSON.stringify(o ?? null));

/* ---------------- session state: survives tab changes, language switches and re-renders ---------------- */
let S = null;
let mod3d = null; // the lazily imported avatar3d.js module

const flags = () => store.get('flags', {});
const can3d = (p) => !!(p && p.three && p.layer && !(flags().off3d || []).includes(p.slug));
const why3d = (p) => ((flags().off3d || []).includes(p.slug) ? 'off' : (p.threeWhy || 'queue'));
function defaultSize(p, color) {
  if (p.sizes.length === 1) return p.sizes[0];
  const rec = recommend(p, measurements(), fitPref(), color);
  if ((rec.status === 'ok' || rec.status === 'between') && rec.size) return rec.size;
  return p.sizes[Math.min(1, p.sizes.length - 1)];
}
function pieceFrom(slug, color, size) {
  const p = getProduct(slug);
  if (!p || p.archived) return null;
  const c = pickColor(p, color);
  return { slug: p.slug, color: c, size: p.sizes.includes(size) ? size : defaultSize(p, c) };
}
// Put a piece into the outfit. One item per layer role; a dress replaces top and bottom, and the reverse.
function place(pc) {
  const p = getProduct(pc.slug);
  if (!can3d(p)) { const i = S.list.findIndex((x) => x.slug === pc.slug); if (i >= 0) S.list[i] = pc; else S.list.push(pc); return null; }
  let msg = null;
  if (p.layer === 'onepiece') { ['top', 'bottom'].forEach((r) => { if (S.items[r]) { delete S.items[r]; msg = 'fr.rule.onepiece'; } }); }
  else if ((p.layer === 'top' || p.layer === 'bottom') && S.items.onepiece) { delete S.items.onepiece; msg = 'fr.rule.sep'; }
  S.items[p.layer] = pc;
  if (S.compare && !S.items[S.compare.role]) S.compare = null;
  return msg;
}
const sigOf = (q) => ['p', 'color', 'size', 'look', 'outfit', 'shared'].map((k) => q.get(k) || '').join('|');
const bodySnap = () => ({ profile: clone(store.get('profile', null)), appearance: clone(store.get('appearance', null)), fitPref: store.get('fitPref', null) });
function enter(q) {
  const sig = sigOf(q);
  if (S && S.sig === sig) return;
  S = { sig, items: {}, list: [], tab: 'outfit', started: S ? S.started : false, open: true, compare: null, cmpRole: null, shared: false, undo: [], origin: null, unsup: null, palette: null, base: null };
  if (q.get('outfit')) {
    q.get('outfit').split(',').slice(0, 8).forEach((s) => { const [slug, color, size] = s.split('.'); const pc = pieceFrom(slug, color, size); if (pc) place(pc); });
    S.shared = q.get('shared') === '1';
  } else if (q.get('look') && getLook(q.get('look'))) {
    const look = getLook(q.get('look'));
    look.pieces.forEach((x) => { const pc = pieceFrom(x.slug, x.color); if (pc) place(pc); });
    S.origin = { look: look.slug };
  } else if (q.get('p')) {
    const pc = pieceFrom(q.get('p'), q.get('color'), q.get('size'));
    if (pc) { place(pc); const p = getProduct(pc.slug); S.origin = { p: pc.slug, color: pc.color, size: q.get('size') && p.sizes.includes(q.get('size')) ? pc.size : null }; if (!can3d(p)) S.unsup = pc.slug; }
  }
  if (!ROLES.some((r) => S.items[r]) && !S.list.length) { [['box-tee', 'offwhite'], ['utility-cargo', 'olive']].forEach(([s, c]) => { const pc = pieceFrom(s, c); if (pc) place(pc); }); }
  S.base = { ...bodySnap(), items: clone(S.items), list: clone(S.list) };
}
const rendered = () => ROLES.filter((r) => S.items[r]).map((r) => ({ role: r, pc: S.items[r], p: getProduct(S.items[r].slug) }));
const listed = () => S.list.map((pc, i) => ({ role: 'list' + i, pc, p: getProduct(pc.slug) }));
const allPieces = () => [...rendered(), ...listed()];
const outfitParam = () => allPieces().map((x) => `${x.pc.slug}.${x.pc.color}.${x.pc.size}`).join(',');
const pieceLabel = (x) => `${L(x.p.name)} (${L(COLORS[x.pc.color].n)})`;

function pushUndo() {
  S.undo.push({ ...bodySnap(), items: clone(S.items), list: clone(S.list), compare: clone(S.compare), shared: S.shared });
  if (S.undo.length > 40) S.undo.shift();
}
function restore(snap) {
  if (snap.profile) store.set('profile', snap.profile); else store.del('profile');
  if (snap.appearance) store.set('appearance', snap.appearance); else store.del('appearance');
  if (snap.fitPref) store.set('fitPref', snap.fitPref); else store.del('fitPref');
  S.items = clone(snap.items) || {}; S.list = clone(snap.list) || [];
  S.compare = snap.compare ? clone(snap.compare) : null;
  if (snap.shared != null) S.shared = snap.shared;
}

/* ---------------- body for the preview (never used for size guidance) ---------------- */
function resolveBody() {
  const look = S.shared ? { ...DEFAULT_LOOK } : appearance();
  const pres = look.pres === 'f' || look.pres === 'm' ? look.pres : 'n';
  const typed = S.shared ? {} : (measurements() || {});
  const base = BODY_PRESETS[pres];
  const m = { height: base.height, chest: base.chest, waist: base.waist, hips: base.hips };
  const bad = []; let any = false, all = true;
  for (const k of ['height', 'chest', 'waist', 'hips']) {
    const v = typed[k];
    if (v == null) { all = false; continue; }
    any = true;
    if (v < RANGES[k][0] || v > RANGES[k][1]) bad.push(k); else m[k] = v;
  }
  const w = typed.weight;
  if (w != null) {
    if (w < RANGES.weight[0] || w > RANGES.weight[1]) bad.push('weight');
    else {
      // Weight is a visual input only: it scales the girths the shopper has not typed.
      const k = clamp(Math.sqrt((w / m.height) / (base.weight / base.height)), 0.82, 1.38);
      ['chest', 'waist', 'hips'].forEach((g) => { if (typed[g] == null) m[g] = clamp(Math.round(base[g] * k), RANGES[g][0], RANGES[g][1]); });
    }
  }
  return { m, look: { ...look, pres }, bad, source: S.shared ? 'shared' : !any ? 'default' : all ? 'mine' : 'mix' };
}
function specOf(pc) {
  const p = getProduct(pc.slug), v = findVariant(p, pc.color, pc.size), ty = p.type;
  return {
    role: p.layer, type: ty, hex: COLORS[pc.color].hex, meas: v.meas,
    sheen: /nylon|satin/i.test(p.material.en), hood: ty === 'hoodie',
    collar: ['shirt', 'polo', 'overshirt', 'jacket', 'blazer'].includes(ty), placket: ['shirt', 'overshirt', 'jacket', 'blazer'].includes(ty),
    gap: ty === 'kimono' || ty === 'abaya' ? 0.5 : 0, wideNeck: ty === 'dress' && !/abaya|maxi/.test(p.slug),
  };
}
function glOK() {
  try { const c = document.createElement('canvas'); return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl'))); } catch { return false; }
}

/* ---------------- rule-based styling notes: side by side choices, never a verdict on a body ---------------- */
const lum = (hex) => { const n = parseInt(hex.slice(1), 16); return (0.2126 * (n >> 16) + 0.7152 * ((n >> 8) & 255) + 0.0722 * (n & 255)) / 255; };
const lenOf = (p, size) => { const v = p.variants.find((x) => x.size === size) || p.variants[0]; return v.meas.length ?? v.meas.inseam ?? 0; };
function tips() {
  const it = S.items, out = [];
  const X = (r) => (it[r] ? { pc: it[r], p: getProduct(it[r].slug) } : null);
  const top = X('top'), bottom = X('bottom'), outer = X('outer'), one = X('onepiece'), inner = one || top;
  const pair = (a, b) => {
    const la = lum(COLORS[a.pc.color].hex), lb = lum(COLORS[b.pc.color].hex), d = Math.abs(la - lb);
    if (d > 0.42) out.push(t('fr.s.tip.contrast', { a: pieceLabel(la > lb ? a : b), b: pieceLabel(la > lb ? b : a) }));
    else if (d < 0.1) out.push(t('fr.s.tip.tonal', { a: pieceLabel(a), b: pieceLabel(b) }));
  };
  if (top && bottom) pair(top, bottom);
  if (outer && inner) {
    if (!(top && bottom)) pair(outer, inner);
    const lo = lenOf(outer.p, outer.pc.size), li = lenOf(inner.p, inner.pc.size);
    if (outer.p.type === 'kimono' || outer.p.type === 'abaya') out.push(t('fr.s.tip.open', { outer: L(outer.p.name), inner: L(inner.p.name) }));
    else if (lo < li - 2) out.push(t('fr.s.tip.outerShort', { outer: L(outer.p.name), inner: L(inner.p.name) }));
    else if (lo > li + 8) out.push(t('fr.s.tip.outerLong', { outer: L(outer.p.name), inner: L(inner.p.name) }));
  }
  if (top && bottom && top.p.fit !== 'regular' && bottom.p.fit !== 'regular') out.push(t('fr.s.tip.loose', { a: L(top.p.name), b: L(bottom.p.name) }));
  if (!out.length) out.push(t('fr.s.tip.one'));
  return out;
}
// Other 3D-ready shapes for a layer: shorter, longer, looser or closer than what is on the avatar now.
function shapeAlts(x) {
  const pool = liveProducts().filter((p) => p.layer === x.role && p.slug !== x.p.slug && can3d(p) && productAvailable(p) > 0);
  const len = (p) => p.base.length ?? p.base.inseam ?? 0, cur = len(x.p), out = [], used = new Set();
  const add = (kind, p) => { if (p && !used.has(p.slug)) { used.add(p.slug); out.push({ kind, p }); } };
  add('shorter', pool.filter((p) => len(p) <= cur - 4).sort((a, b) => len(b) - len(a))[0]);
  add('longer', pool.filter((p) => len(p) >= cur + 4).sort((a, b) => len(a) - len(b))[0]);
  if (x.p.fit === 'regular') add('relaxed', pool.filter((p) => p.fit !== 'regular' && !used.has(p.slug)).sort((a, b) => b.sold - a.sold)[0]);
  else add('closer', pool.filter((p) => p.fit === 'regular' && !used.has(p.slug)).sort((a, b) => b.sold - a.sold)[0]);
  return out;
}

addStrings({
  'fr.removed': ['{name} taken off the outfit', '{name} اتشال من اللبس'], 'fr.now': ['On the avatar: {text}', 'على الأفاتار: {text}'],
  'fr.cover.photos': ['See photos', 'شوف الصور'], 'fr.table.title': ['Size table: {name}', 'جدول المقاسات: {name}'],
});

/* ---------------- templates ---------------- */
const sw = (hex) => html`<span class="sw" style="background:${hex}"></span>`;
const szText = (x) => sizeLabel(x.pc.size, lang());
const MEASURE_SVG = raw('<svg class="fr-mdraw" viewBox="0 0 120 150" aria-hidden="true" focusable="false"><g fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"><circle cx="60" cy="15" r="9.5"/><path d="M52 27c-9 2-18 5-22 9-4 5-5 26-6 44M68 27c9 2 18 5 22 9 4 5 5 26 6 44"/><path d="M38 44c1 12 4 24 5 34-2 9-8 16-9 26-1 14 2 30 3 44M82 44c-1 12-4 24-5 34 2 9 8 16 9 26 1 14-2 30-3 44M60 112v36"/></g><g stroke="#A92C20" stroke-width="1.6" stroke-dasharray="4 3"><path d="M30 54h60M36 78h48M28 104h64"/></g><g font-size="11" font-weight="700" fill="#A92C20"><text x="100" y="58">1</text><text x="100" y="82">2</text><text x="100" y="108">3</text></g></svg>');

function pieceCard(x) {
  const { role, pc, p } = x, name = L(p.name), isList = role.startsWith('list');
  const v = findVariant(p, pc.color, pc.size), av = v ? available(v.sku) : 0;
  return html`<li class="fr-piece" id="fr-piece-${role}">
    <div class="fr-piece-top">
      <a class="fr-piece-thumb" id="fr-ph-${role}" href="${href('product/' + p.slug, { color: pc.color, size: p.sizes.length > 1 ? pc.size : null })}" aria-label="${t('fr.piece.photos')}: ${name}">${garmentSVG(p, pc.color, 'front', { decorative: true })}</a>
      <div class="fr-piece-main">
        <p class="kicker">${isList ? t('fr.why.' + why3d(p)) : t('fr.role.' + role)}</p>
        <p class="fr-piece-name">${name}</p>
        <p class="muted small">${L(p.brandObj.n)} · ${egp(curPrice(p))}</p>
      </div>
      <div class="fr-piece-btns">
        ${isList ? '' : html`<button type="button" class="btn-text" id="fr-chg-${role}" data-pick="${role}" aria-label="${t('fr.piece.changeN', { name })}">${t('fr.piece.change')}</button>`}
        <button type="button" class="icon-btn" id="fr-rm-${role}" data-remove="${role}" aria-label="${t('fr.piece.remove', { name })}">${icon('trash', 'ic-s')}</button>
      </div>
    </div>
    <fieldset class="opt-group opt-s"><legend>${t('fr.piece.color', { name: L(COLORS[pc.color].n) })}</legend>
      <div class="swatch-row swatch-row-s">${p.colors.map((c) => { const out = !p.variants.some((y) => y.color === c && available(y.sku) > 0); return html`<label class="swatch${out ? ' is-out' : ''}" title="${L(COLORS[c].n)}">
        <input type="radio" name="fr-c-${role}" id="fr-c-${role}-${c}" value="${c}" data-color-role="${role}" ${c === pc.color ? 'checked' : ''}>${sw(COLORS[c].hex)}
        <span class="sr-only">${out ? t('fr.piece.colorOut', { name: L(COLORS[c].n) }) : L(COLORS[c].n)}</span></label>`; })}</div></fieldset>
    ${p.sizes.length > 1 ? html`<fieldset class="opt-group opt-s"><legend>${t('fr.piece.size', { size: pc.size })}</legend>
      <div class="size-row size-row-s">${p.sizes.map((s) => { const sv = findVariant(p, pc.color, s), out = !sv || available(sv.sku) === 0; return html`<label class="size-opt${out ? ' is-out' : ''}">
        <input type="radio" name="fr-s-${role}" id="fr-s-${role}-${s}" value="${s}" data-size-role="${role}" ${s === pc.size ? 'checked' : ''}><span>${s}</span>
        ${out ? html`<span class="sr-only">${t('fr.piece.outOpt', { size: s })}</span>` : ''}</label>`; })}</div></fieldset>` : ''}
    <div class="fr-piece-foot">
      ${av === 0 ? html`<p class="stock stock-out">${icon('alert', 'ic-s')}${t('fr.piece.out')}</p>` : av <= 2 ? html`<p class="stock stock-low">${icon('info', 'ic-s')}${t('fr.piece.low', { n: av })}</p>` : ''}
      <div class="row">
        <button type="button" class="btn btn-s" id="fr-add-${role}" data-add="${role}" ${av === 0 ? 'disabled' : ''}>${icon('bag', 'ic-s')}${t('fr.piece.add')}</button>
        <button type="button" class="btn-text" id="fr-tbl-${role}" data-table="${role}">${t('fr.piece.table')}</button>
      </div>
    </div>
  </li>`;
}
function tabOutfit() {
  const r = rendered(), l = listed();
  return html`
    ${!r.length && !l.length ? html`<p class="muted">${t('fr.empty')}</p>` : ''}
    ${r.length ? html`<ul class="fr-pieces">${r.map(pieceCard)}</ul>` : ''}
    <div class="fr-adds">${ROLES.filter((role) => !S.items[role]).map((role) => html`<button type="button" class="btn btn-s" id="fr-pick-${role}" data-pick="${role}">${icon('plus', 'ic-s')}${t('fr.add.' + role)}</button>`)}</div>
    <p class="muted small">${t('fr.rule.note')}</p>
    ${l.length ? html`<h3 class="h-small">${t('fr.list.h')}</h3><p class="muted small">${t('fr.list.b')}</p><ul class="fr-pieces">${l.map(pieceCard)}</ul>` : ''}`;
}
function measField(k, typed, shown) {
  const kg = k === 'weight', label = t('fr.m.' + k), v = typed[k];
  const out = v != null && (v < RANGES[k][0] || v > RANGES[k][1]);
  const hint = k === 'height' ? t('fr.m.height.hint') : kg ? t('fr.m.weight.hint') : '';
  return html`<div class="field fr-mfield">
    <label for="fr-m-${k}">${label} (${t(kg ? 'c.kg' : 'c.cm')})</label>
    <div class="fr-stepper">
      <button type="button" class="icon-btn" id="fr-m-${k}-dec" data-step="-1" data-key="${k}" aria-label="${t('fr.m.minus', { label })}">${icon('minus', 'ic-s')}</button>
      <input type="text" id="fr-m-${k}" data-meas="${k}" inputmode="decimal" dir="ltr" autocomplete="off" value="${v ?? ''}" placeholder="${shown}" aria-describedby="fr-m-${k}-msg${hint ? ` fr-m-${k}-hint` : ''}">
      <button type="button" class="icon-btn" id="fr-m-${k}-inc" data-step="1" data-key="${k}" aria-label="${t('fr.m.plus', { label })}">${icon('plus', 'ic-s')}</button>
    </div>
    ${hint ? html`<p class="hint" id="fr-m-${k}-hint">${hint}</p>` : ''}
    <p class="fr-mmsg${out ? ' is-warn' : ''}" id="fr-m-${k}-msg" role="status">${out ? t('fr.m.out', { a: RANGES[k][0], b: RANGES[k][1] }) : ''}</p>
  </div>`;
}
function tabMeasure() {
  const typed = measurements() || {}, b = resolveBody();
  const need = new Set(allPieces().flatMap((x) => neededKeys(x.p)));
  const girths = ['chest', 'waist', 'hips'];
  const first = girths.filter((k) => need.has(k)), rest = ['height', ...girths.filter((k) => !need.has(k)), 'weight'];
  const shown = (k) => (k === 'weight' ? BODY_PRESETS[b.look.pres].weight : b.m[k]);
  return html`
    <p class="muted">${t('fr.m.intro')}</p>
    <div class="fr-mhelp">${MEASURE_SVG}<p class="small">${t('fr.m.draw')} <a href="${href('help/size-guide')}">${t('fr.m.help')}</a></p></div>
    <h3 class="h-small">${t('fr.m.need')}</h3>
    ${first.length ? first.map((k) => measField(k, typed, shown(k))) : html`<p class="muted small">${t('fr.m.neednone')}</p>`}
    <details class="acc" id="fr-adv" ${S.adv || rest.some((k) => typed[k] != null) ? 'open' : ''}><summary>${t('fr.m.adv')}${icon('down', 'ic-s')}</summary>
      <div class="acc-body">${rest.map((k) => measField(k, typed, shown(k)))}</div></details>
    <p class="hint">${t('fr.m.digits')}</p>
    <p class="hint">${icon('lock', 'ic-xs')} ${t('fr.m.local')}</p>
    <p><button type="button" class="btn btn-s" id="fr-delete" ${measurements() ? '' : 'disabled'}>${icon('trash', 'ic-s')}${t('fr.m.delete')}</button></p>`;
}
function tabLook() {
  const a = appearance(), presCur = ['f', 'm', 'n', 'x'].includes(a.pres) ? a.pres : 'n';
  const group = (legend, inner, hint) => html`<fieldset class="opt-group opt-s"><legend>${legend}</legend>${inner}${hint ? html`<p class="hint">${hint}</p>` : ''}</fieldset>`;
  const chips = (key, vals, cur, lab) => html`<div class="size-row size-row-s">${vals.map((v) => html`<label class="size-opt fr-opt"><input type="radio" name="fr-a-${key}" id="fr-a-${key}-${v}" value="${v}" data-look="${key}" ${String(v) === String(cur) ? 'checked' : ''}><span>${lab(v)}</span></label>`)}</div>`;
  const dots = (key, hexes, cur, lab) => html`<div class="swatch-row swatch-row-s">${hexes.map((hex, i) => html`<label class="swatch" title="${lab(i)}"><input type="radio" name="fr-a-${key}" id="fr-a-${key}-${i}" value="${i}" data-look="${key}" data-num="1" ${i === (cur | 0) ? 'checked' : ''}>${sw(hex)}<span class="sr-only">${lab(i)}</span></label>`)}</div>`;
  return html`${note(t('fr.a.intro'))}
    ${group(t('fr.a.pres'), chips('pres', ['f', 'm', 'n', 'x'], presCur, (v) => t('fr.a.pres.' + v)), t('fr.a.pres.hint'))}
    ${group(t('fr.a.skin'), dots('skin', SKIN, a.skin, (i) => t('fr.a.tone', { n: i + 1 })))}
    ${group(t('fr.a.cover'), html`<label class="check-row"><input type="checkbox" id="fr-a-cover" data-look="cover" ${a.cover ? 'checked' : ''}><span>${t('fr.a.cover.on')}</span></label>`)}
    ${a.cover ? group(t('fr.a.coverColor'), dots('coverColor', COVER.map((c) => c[1]), a.coverColor, (i) => L(COLORS[COVER[i][0]].n)))
      : html`${group(t('fr.a.hairLen'), chips('hairLen', ['none', 'short', 'medium', 'long'], a.hairLen, (v) => t('fr.a.len.' + v)))}
        ${a.hairLen !== 'none' ? html`${group(t('fr.a.hairStyle'), chips('hairStyle', ['straight', 'wavy', 'curly', 'tied'], a.hairStyle, (v) => t('fr.a.st.' + v)))}
        ${group(t('fr.a.hairColor'), dots('hairColor', HAIR, a.hairColor, (i) => t('fr.a.hc.' + i)))}` : ''}`}
    ${group(t('fr.a.beard'), chips('beard', ['none', 'stubble', 'short', 'full'], a.beard, (v) => t('fr.a.bd.' + v)))}
    ${a.beard && a.beard !== 'none' ? group(t('fr.a.beardColor'), dots('beardColor', HAIR, a.beardColor, (i) => t('fr.a.hc.' + i))) : ''}`;
}
function compareDiff(x) {
  const a = findVariant(x.p, x.pc.color, x.pc.size), b = findVariant(x.p, x.pc.color, S.compare.size);
  if (!a || !b) return '';
  const keys = ['chest', 'waist', 'hip', 'length', 'shoulder', 'sleeve', 'hem', 'rise', 'inseam', 'thigh', 'legOpen'].filter((k) => a.meas[k] != null && b.meas[k] != null && Math.abs(b.meas[k] - a.meas[k]) >= 0.05);
  return html`<div class="fr-cmp">
    <p><span class="fr-key" aria-hidden="true"></span>${t('fr.f.compare.note', { a: a.size, b: b.size })}</p>
    <p class="small">${t('fr.f.compare.diff', { a: a.size, b: b.size })}</p>
    ${keys.length ? html`<ul class="fr-difflist">${keys.map((k) => { const d = b.meas[k] - a.meas[k]; return html`<li><span>${t('m.' + k)}</span><span><bdi dir="ltr">${d > 0 ? '+' : '-'}${nf(Math.abs(d))}</bdi> ${t('c.cm')}</span></li>`; })}</ul>` : html`<p class="muted small">${t('fr.f.compare.same')}</p>`}
  </div>`;
}
function tabFit() {
  const body = measurements(), pref = fitPref(), r = rendered();
  const cr = r.find((x) => x.role === S.cmpRole) || r[0];
  const active = !!(cr && S.compare && S.compare.role === cr.role);
  return html`
    <fieldset class="opt-group"><legend>${t('fr.f.pref')}</legend>${['closer', 'designed', 'roomier'].map((k) => html`<label class="radio-row"><input type="radio" name="fr-pref" id="fr-pref-${k}" value="${k}" data-pref="1" ${k === pref ? 'checked' : ''}><span class="radio-main">${t('fit.pref.' + k)}</span></label>`)}</fieldset>
    <h3 class="h-small">${t('fr.f.sug')}</h3>
    <ul class="fr-sugs">${allPieces().filter((x) => x.p.layer).map((x) => {
      const rec = recommend(x.p, body, pref, x.pc.color), ex = explain(x.p, rec);
      const recSize = rec.status === 'ok' || rec.status === 'between' ? rec.size : null;
      return html`<li class="fr-sug">
        <p class="fr-sug-name">${L(x.p.name)}</p>
        ${ex.head ? html`<p class="rec-head">${ex.head}</p>` : ''}${ex.lines.map((line) => html`<p class="rec-line">${line}</p>`)}
        <p class="muted small">${t('fr.f.showing', { size: szText(x) })}</p>
        <div class="row">
          ${recSize && recSize !== x.pc.size ? html`<button type="button" class="btn btn-s" id="fr-use-${x.role}" data-use="${x.role}" data-size="${recSize}">${t('fr.f.use', { size: recSize })}</button>` : ''}
          ${rec.status === 'need' ? html`<button type="button" class="btn btn-s" id="fr-need-${x.role}" data-tab="measure">${icon('ruler', 'ic-s')}${t('fr.f.add')}</button>` : ''}
          ${rec.inStock === false ? html`<a class="btn-text" href="${href('product/' + x.p.slug, { color: x.pc.color, size: recSize })}">${t('fr.f.alert')}</a>` : ''}
          <button type="button" class="btn-text" id="fr-ftbl-${x.role}" data-table="${x.role}">${t('fr.piece.table')}</button>
        </div></li>`; })}</ul>
    <p class="muted small">${t('fr.f.typed')} ${t('fit.rules', { v: FIT_RULES.version })}</p>
    <h3 class="h-small">${t('fr.f.compare')}</h3>
    ${!cr ? html`<p class="muted">${t('fr.f.compare.need')}</p>` : html`
      ${r.length > 1 ? html`<fieldset class="opt-group opt-s"><legend>${t('fr.f.compare.piece')}</legend><div class="size-row size-row-s">${r.map((x) => html`<label class="size-opt fr-opt"><input type="radio" name="fr-cmp-role" id="fr-cmp-role-${x.role}" value="${x.role}" data-cmp-role="1" ${x.role === cr.role ? 'checked' : ''}><span>${L(x.p.name)}</span></label>`)}</div></fieldset>` : ''}
      ${cr.p.sizes.length < 2 ? html`<p class="muted">${t('fr.f.compare.one')}</p>` : html`<fieldset class="opt-group opt-s"><legend>${t('fr.f.compare.with', { size: cr.pc.size })}</legend><div class="size-row size-row-s">
        <label class="size-opt fr-opt"><input type="radio" name="fr-cmp" id="fr-cmp-off" value="" data-cmp="${cr.role}" ${active ? '' : 'checked'}><span>${t('fr.f.compare.off')}</span></label>
        ${cr.p.sizes.filter((s) => s !== cr.pc.size).map((s) => html`<label class="size-opt"><input type="radio" name="fr-cmp" id="fr-cmp-${s}" value="${s}" data-cmp="${cr.role}" ${active && S.compare.size === s ? 'checked' : ''}><span>${s}</span></label>`)}</div></fieldset>`}
      ${active ? compareDiff(cr) : ''}`}`;
}
function tabStyle() {
  const onNow = store.get('styleTips', true);
  const toggle = html`<label class="check-row"><input type="checkbox" id="fr-s-on" data-style-on="1" ${onNow ? 'checked' : ''}><span>${t('fr.s.on')}</span></label>`;
  if (!onNow) return html`${toggle}<p class="muted">${t('fr.s.off')}</p>`;
  const alts = rendered().flatMap((x) => shapeAlts(x).map((a) => html`<button type="button" class="btn btn-s" id="fr-alt-${x.role}-${a.kind}" data-alt="${a.p.slug}" data-role="${x.role}">${t('fr.s.alt.' + a.kind, { name: L(a.p.name) })}</button>`));
  return html`${toggle}
    <p class="muted small">${t('fr.s.intro')}</p>
    <h3 class="h-small">${t('fr.s.ideas')}</h3>
    <ul class="bullets">${tips().map((x) => html`<li>${x}</li>`)}</ul>
    <fieldset class="opt-group opt-s"><legend>${t('fr.s.palette')}</legend><div class="size-row size-row-s">
      ${['none', 'cool', 'warm', 'neutral', 'contrast'].map((k) => html`<label class="size-opt fr-opt"><input type="radio" name="fr-pal" id="fr-pal-${k}" value="${k}" data-palette="1" ${(S.palette || 'none') === k ? 'checked' : ''}><span>${t('fr.s.pal.' + k)}</span></label>`)}</div>
      <p class="hint">${t('fr.s.pal.b')}</p></fieldset>
    ${S.palette ? html`<ul class="fr-pal">${allPieces().map((x) => { const cs = x.p.colors.filter((c) => PALETTES[S.palette].includes(c)); return html`<li><p class="fr-sug-name">${L(x.p.name)}</p>
      ${cs.length ? html`<div class="swatch-row swatch-row-s">${cs.map((c) => html`<button type="button" class="swatch fr-swbtn${c === x.pc.color ? ' is-on' : ''}" id="fr-try-${x.role}-${c}" data-try-color="${c}" data-role="${x.role}" aria-pressed="${c === x.pc.color ? 'true' : 'false'}" aria-label="${t('fr.s.try', { color: L(COLORS[c].n), name: L(x.p.name) })}" title="${L(COLORS[c].n)}">${sw(COLORS[c].hex)}</button>`)}</div>` : html`<p class="muted small">${t('fr.s.pal.nomatch')}</p>`}</li>`; })}</ul>` : ''}
    ${alts.length ? html`<h3 class="h-small">${t('fr.s.alt')}</h3><div class="fr-alts">${alts}</div>` : ''}`;
}
function panelHtml() {
  const body = S.tab === 'measure' ? tabMeasure() : S.tab === 'look' ? tabLook() : S.tab === 'fit' ? tabFit() : S.tab === 'style' ? tabStyle() : tabOutfit();
  return html`<div class="fr-panel-head">
      <button type="button" class="fr-grip" id="fr-toggle" aria-expanded="${S.open ? 'true' : 'false'}" aria-controls="fr-tabbody"><span class="fr-grip-bar" aria-hidden="true"></span><span>${t(S.open ? 'fr.panel.hide' : 'fr.panel.show')}</span></button>
      <div class="fr-tabs" role="tablist" aria-label="${t('fr.tabs')}">${TABS.map((k) => html`<button type="button" role="tab" id="fr-tab-${k}" data-tab="${k}" aria-selected="${k === S.tab ? 'true' : 'false'}" aria-controls="fr-tabbody" tabindex="${k === S.tab ? '0' : '-1'}">${t('fr.tab.' + k)}</button>`)}</div>
    </div>
    <div class="fr-tabbody" id="fr-tabbody" role="tabpanel" aria-labelledby="fr-tab-${S.tab}" ${S.open ? '' : 'hidden'}>
      ${body}
      <div class="fr-undo"><button type="button" class="btn-text" id="fr-undo" ${S.undo.length ? '' : 'disabled'}>${icon('reset', 'ic-s')}${t('fr.undo')}</button><button type="button" class="btn-text" id="fr-reset">${t('fr.reset')}</button></div>
    </div>`;
}
function coverHtml(status) {
  if (status === 'ready') return '';
  const all = allPieces(), first = all[0];
  const art = all.length ? html`<div class="fr-art fr-art-${Math.min(3, all.length)}">${all.slice(0, 3).map((x) => garmentSVG(x.p, x.pc.color, 'front', { decorative: true }))}</div>` : '';
  const fallback = first ? html`<a class="btn" id="fr-fb-photos" href="${href('product/' + first.p.slug, { color: first.pc.color, size: first.p.sizes.length > 1 ? first.pc.size : null })}">${t('fr.cover.photos')}</a><button type="button" class="btn" id="fr-fb-table" data-table="${first.role}">${t('fr.piece.table')}</button>` : '';
  if (status === 'loading') return html`<div class="fr-cover-in" role="status">${art}<p class="fr-loading"><span class="fr-bar" aria-hidden="true"></span>${t('fr.loading')}</p></div>`;
  if (status === 'fail') return html`<div class="fr-cover-in">${art}<h2 class="fr-cover-t">${t('fr.fail.t')}</h2><p>${t('fr.fail.b')}</p><div class="fr-cover-btns"><button type="button" class="btn btn-primary" id="fr-start" data-start="go">${t('c.retry')}</button>${fallback}</div></div>`;
  if (status === 'nogl') return html`<div class="fr-cover-in">${art}<h2 class="fr-cover-t">${t('fr.nogl.t')}</h2><p>${t('fr.nogl.b')}</p><div class="fr-cover-btns">${fallback}</div></div>`;
  if (status === 'lost') return html`<div class="fr-cover-in"><h2 class="fr-cover-t">${t('fr.lost.t')}</h2><p>${t('fr.lost.b')}</p><div class="fr-cover-btns"><button type="button" class="btn btn-primary" id="fr-start" data-start="restart">${t('fr.lost.btn')}</button></div></div>`;
  if (status === 'unavail') return html`<div class="fr-cover-in"><h2 class="fr-cover-t">${t('fr.unavail')}</h2><p>${t('fr.unavail.b')}</p><div class="fr-cover-btns"><button type="button" class="btn btn-primary" id="fr-unavail-edit" data-tab="measure">${icon('ruler', 'ic-s')}${t('fr.unavail.edit')}</button>${fallback}</div></div>`;
  if (S.unsup) {
    const i = S.list.findIndex((x) => x.slug === S.unsup), pc = S.list[i], p = getProduct(S.unsup);
    return html`<div class="fr-cover-in"><div class="fr-art fr-art-1">${garmentSVG(p, pc.color, 'front', { decorative: true })}</div>
      <h2 class="fr-cover-t">${t('fr.unsup.t', { name: L(p.name) })}</h2><p>${t('fr.why.' + why3d(p))} ${t('fr.unsup.b')}</p>
      <div class="fr-cover-btns"><a class="btn btn-primary" id="fr-unsup-photos" href="${href('product/' + p.slug, { color: pc.color, size: p.sizes.length > 1 ? pc.size : null })}">${t('fr.unsup.photos')}</a>
        <button type="button" class="btn" id="fr-unsup-guide" data-table="list${i}">${t('fr.unsup.guide')}</button>
        <button type="button" class="btn-text" id="fr-start" data-start="other">${t('fr.unsup.other')}</button></div></div>`;
  }
  const mine = !!measurements() && !S.shared;
  return html`<div class="fr-cover-in">${art}
    <div class="fr-cover-btns"><button type="button" class="btn btn-primary" id="fr-start" data-start="go">${icon('cube', 'ic-s')}${t(mine ? 'fr.start.mine' : 'fr.start.default')}</button>
      <button type="button" class="btn" id="fr-start-adjust" data-start="adjust">${icon('ruler', 'ic-s')}${t('fr.start.adjust')}</button></div>
    <p class="muted small">${t('fr.start.note')}</p></div>`;
}
function liveHtml(status, notes, viewName) {
  const r = rendered(), l = listed(), b = resolveBody(), drawn = status === 'ready', sep = lang() === 'ar' ? '، ' : ', ';
  const cx = drawn && S.compare && S.items[S.compare.role] ? r.find((x) => x.role === S.compare.role) : null;
  return html`<h2 class="h-small" id="fr-live-h">${t('fr.live.h')}</h2>
    <p>${drawn ? t('fr.live.body.' + b.source, { h: nf(b.m.height) }) : status === 'unavail' ? t('fr.unavail') + '.' : t('fr.live.none')}${drawn ? html` <span id="fr-live-view">${t('fr.live.view', { v: t('fr.view.' + viewName) })}</span>` : ''}</p>
    ${r.length ? html`<ul class="bullets">${r.map((x) => html`<li>${t('fr.live.piece', { name: L(x.p.name), brand: L(x.p.brandObj.n), color: L(COLORS[x.pc.color].n), size: szText(x) })}</li>`)}</ul>` : html`<p>${t('fr.live.empty')}</p>`}
    ${l.length ? html`<p>${t('fr.live.notRendered', { list: l.map((x) => `${L(x.p.name)} (${L(COLORS[x.pc.color].n)}${sep}${szText(x)})`).join(sep) })}</p>` : ''}
    ${cx ? html`<p>${t('fr.live.compare', { name: L(cx.p.name), a: cx.pc.size, b: S.compare.size })}</p>` : ''}
    ${drawn ? r.flatMap((x) => { const n = notes[x.role] || {}; return [n.failed ? 'failed' : null, !n.failed && n.tight ? 'tight' : null, !n.failed && n.floor ? 'floor' : null].filter(Boolean).map((k) => html`<p class="fr-livenote">${icon('info', 'ic-xs')}<span>${t('fr.note.' + k, { name: L(x.p.name), size: szText(x) })}</span></p>`); }) : ''}
    <p class="muted small">${t('fr.limit')}</p>`;
}
function actionsHtml() {
  const all = allPieces(), totalP = all.reduce((s, x) => s + curPrice(x.p), 0);
  return html`<h2 class="sr-only">${t('fr.act.h')}</h2>
    ${all.length ? html`<ul class="fr-buy-what">${all.map((x) => html`<li>${L(x.p.name)} · ${L(COLORS[x.pc.color].n)} · <bdi>${szText(x)}</bdi></li>`)}</ul>` : ''}
    <p class="error" id="fr-buy-msg" role="alert" hidden></p>
    <button type="button" class="btn btn-primary btn-block" id="fr-add-all" ${all.length ? '' : 'disabled'}>${icon('bag', 'ic-s')}<span>${raw(all.length === 1 ? t('fr.act.add1', { price: egp(totalP).s }) : t('fr.act.addAll', { n: all.length, price: egp(totalP).s }))}</span></button>
    <div class="fr-tools">
      <button type="button" class="btn btn-s" id="fr-save" ${all.length ? '' : 'disabled'}>${icon('heart', 'ic-s')}${t('fr.act.save')}</button>
      <button type="button" class="btn btn-s" id="fr-image">${icon('download', 'ic-s')}${t('fr.act.image')}</button>
      <button type="button" class="btn btn-s" id="fr-share" ${all.length ? '' : 'disabled'}>${icon('share', 'ic-s')}${t('fr.act.share')}</button>
    </div>
    <p class="muted small">${icon('lock', 'ic-xs')} ${t('fr.share.note')}</p>`;
}

/* ---------------- the page ---------------- */
export default function (ctx) {
  enter(ctx.query);
  const forceNoGl = ctx.query.get('nogl') === '1';
  let el = null, stage = null, status = 'poster', notes = {}, dead = false, measTimer = null, viewRaf = 0, fieldDirty = null;
  const $ = (sel) => el.querySelector(sel);
  const origin = S.origin && S.origin.p ? getProduct(S.origin.p) : null;
  const backLink = origin ? html`<a class="link-more fr-back" href="${href('product/' + origin.slug, { color: S.origin.color, size: S.origin.size })}">${icon('back', 'ic-s dir-flip')}${t('fr.back', { name: L(origin.name) })}</a>`
    : S.origin && S.origin.look ? html`<a class="link-more fr-back" href="${href('looks/' + S.origin.look)}">${icon('back', 'ic-s dir-flip')}${t('fr.back.look')}</a>` : '';

  const find = (key) => allPieces().find((x) => x.role === key);
  const setPiece = (key, patch) => {
    if (key.startsWith('list')) { const i = parseInt(key.slice(4), 10); if (S.list[i]) S.list[i] = { ...S.list[i], ...patch }; }
    else if (S.items[key]) S.items[key] = { ...S.items[key], ...patch };
  };
  const drawShared = () => {
    $('#fr-shared').innerHTML = S.shared ? html`<div class="note fr-sharednote">${icon('eye', 'ic-s')}<span><strong>${t('fr.shared.t')}.</strong> ${t('fr.shared.b')} <button type="button" class="btn-text btn-inline" id="fr-unshare">${t('fr.shared.btn')}</button></span></div>`.s : '';
  };
  const drawCover = () => {
    const c = $('#fr-cover');
    c.innerHTML = String(coverHtml(status));
    c.hidden = status === 'ready';
    $('#fr-canvas').hidden = !stage;
    $('#fr-controls').hidden = status !== 'ready';
    $('#fr-hint').hidden = status !== 'ready';
  };
  const drawLive = () => { $('#fr-live').innerHTML = String(liveHtml(status, notes, stage ? stage.viewName() : 'front')); };
  const drawActions = () => { $('#fr-actions').innerHTML = String(actionsHtml()); };
  const drawPanel = () => {
    const p = $('#fr-panel'), a = document.activeElement, id = a && p.contains(a) ? a.id : null;
    p.innerHTML = String(panelHtml());
    el.querySelector('.fr').classList.toggle('is-panel-closed', !S.open);
    if (id) { const n = document.getElementById(id); if (n && !n.disabled) n.focus({ preventScroll: true }); else { const tb = $('#fr-tab-' + S.tab); if (tb) tb.focus({ preventScroll: true }); } }
  };
  const apply = () => {
    if (!stage || status === 'lost') return;
    const b = resolveBody();
    if (b.bad.length || !stage.setBody(b.m, b.look, 'relaxed')) { status = 'unavail'; notes = {}; return; }
    status = 'ready';
    const c = S.compare && S.items[S.compare.role] ? specOf({ ...S.items[S.compare.role], size: S.compare.size }) : null;
    notes = stage.setOutfit(rendered().map((x) => specOf(x.pc)), c);
  };
  const syncUrl = () => {
    const q = { outfit: outfitParam(), shared: S.shared ? 1 : null, nogl: forceNoGl ? 1 : null };
    const h = href('fitting-room', q);
    S.sig = sigOf(new URLSearchParams(buildQuery(q).slice(1)));
    if (location.hash !== h) history.replaceState(history.state, '', h);
    const other = lang() === 'ar' ? 'en' : 'ar';
    document.querySelectorAll('.hdr-lang').forEach((a) => a.setAttribute('href', href('fitting-room', q, other)));
  };
  const refreshAll = (url = true) => { apply(); drawCover(); drawPanel(); drawLive(); drawActions(); drawShared(); if (url) syncUrl(); };
  const onView = () => {
    if (viewRaf) return;
    viewRaf = requestAnimationFrame(() => {
      viewRaf = 0;
      if (dead || !stage) return;
      const v = stage.viewName();
      el.querySelectorAll('[data-view]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.view === v ? 'true' : 'false'));
      const lv = $('#fr-live-view'); if (lv) lv.textContent = t('fr.live.view', { v: t('fr.view.' + v) });
    });
  };
  const setTab = (k, focusFirst) => {
    S.tab = k; S.open = true; drawPanel();
    if (focusFirst) {
      const target = (k === 'measure' && $('#fr-tabbody input[data-meas]')) || $('#fr-tab-' + k);
      if (target) { target.focus({ preventScroll: true }); $('#fr-panel').scrollIntoView({ block: 'nearest' }); }
    }
  };
  async function start(mode) {
    S.started = true;
    if (forceNoGl || !glOK()) { status = 'nogl'; drawCover(); drawLive(); return; }
    status = 'loading'; drawCover();
    try { if (!mod3d) mod3d = await import('../avatar3d.js'); }
    catch (err) { console.error(err); if (!dead) { status = 'fail'; drawCover(); drawLive(); } return; }
    if (dead) return;
    const canvas = $('#fr-canvas');
    canvas.hidden = false;
    try {
      stage = new mod3d.Stage(canvas, {
        reduced: reducedMotion, onView,
        onLost: () => { status = 'lost'; drawCover(); drawLive(); announce(t('fr.lost.t')); },
        onRestored: () => { status = 'ready'; refreshAll(false); },
      });
    } catch (err) { console.error(err); stage = null; status = 'nogl'; drawCover(); drawLive(); return; }
    apply(); drawCover(); drawLive(); onView();
    if (mode === 'adjust') setTab('measure', true);
    else if (status === 'ready') announce(t('fr.live.body.' + resolveBody().source, { h: nf(resolveBody().m.height) }));
  }
  function restart() {
    if (stage) { try { stage.dispose(); } catch (err) { console.error(err); } stage = null; }
    const old = $('#fr-canvas'), fresh = old.cloneNode(false);
    old.replaceWith(fresh);
    status = 'poster';
    start();
  }
  function commitMeas(k, value) {
    const input = $('#fr-m-' + k), msg = $('#fr-m-' + k + '-msg');
    const typed = String(value ?? '').trim(), cur = { ...(measurements() || {}) };
    let err = '';
    if (!typed) { if (cur[k] == null) { if (msg) { msg.textContent = ''; msg.className = 'fr-mmsg'; } if (input) input.removeAttribute('aria-invalid'); return; } }
    else { const v = parseNum(typed); if (v == null || v <= 0 || v > 400) err = t(k === 'weight' ? 'fr.m.badkg' : 'fr.m.bad'); else if (cur[k] === Math.round(v * 10) / 10) return; }
    if (err) { if (input) input.setAttribute('aria-invalid', 'true'); if (msg) { msg.textContent = err; msg.className = 'fr-mmsg is-err'; } return; }
    if (fieldDirty !== k) { pushUndo(); fieldDirty = k; }
    if (!typed) delete cur[k]; else cur[k] = Math.round(parseNum(typed) * 10) / 10;
    if (Object.keys(cur).length) store.set('profile', cur); else store.del('profile');
    if (S.shared) { S.shared = false; drawShared(); syncUrl(); }
    const v = cur[k], out = v != null && (v < RANGES[k][0] || v > RANGES[k][1]);
    if (input) input.removeAttribute('aria-invalid');
    if (msg) { msg.textContent = out ? t('fr.m.out', { a: RANGES[k][0], b: RANGES[k][1] }) : ''; msg.className = 'fr-mmsg' + (out ? ' is-warn' : ''); }
    apply(); drawCover(); drawLive();
    const del = $('#fr-delete'); if (del) del.disabled = !measurements();
    const un = $('#fr-undo'); if (un) un.disabled = false;
  }
  function stepMeas(k, d) {
    const input = $('#fr-m-' + k); if (!input) return;
    const base = parseNum(input.value) ?? parseNum(input.placeholder) ?? 0;
    const v = Math.max(1, Math.round((base + d) * 10) / 10);
    input.value = String(v);
    commitMeas(k, v);
  }
  const buyMsg = (text) => { const m = $('#fr-buy-msg'); if (m) { m.textContent = text; m.hidden = !text; } if (text) announce(text); };
  function addOne(key, btn) {
    const x = find(key); if (!x) return;
    const v = findVariant(x.p, x.pc.color, x.pc.size);
    const res = v ? addToBag(v.sku, 1) : { ok: false, reason: 'soldout' };
    if (res.ok) {
      buyMsg(''); flyToBag(btn);
      const text = t('fr.act.added1', { name: L(x.p.name), size: szText(x) });
      toast(text, { action: { label: t('bag.view'), fn: () => go('bag') } }); announce(text);
    } else { buyMsg(`${L(x.p.name)}: ${res.reason === 'cap' ? t('bag.err.cap', { n: res.cap }) : t('bag.err.soldout')}`); if (res.reason !== 'cap') drawPanel(); }
  }
  function addAll(btn) {
    const all = allPieces();
    if (all.length === 1) { addOne(all[0].role, btn); return; }
    const can = [], cannot = [];
    all.forEach((x) => { const v = findVariant(x.p, x.pc.color, x.pc.size); (v && available(v.sku) > 0 ? can : cannot).push({ x, v }); });
    const run = () => {
      const done = [], failed = [];
      can.forEach(({ x, v }) => { const r = addToBag(v.sku, 1); if (r.ok) done.push(x); else failed.push(`${L(x.p.name)}: ${r.reason === 'cap' ? t('bag.err.cap', { n: r.cap }) : t('bag.err.soldout')}`); });
      if (done.length) {
        flyToBag(btn);
        const text = done.length === 1 ? t('fr.act.added1', { name: L(done[0].p.name), size: szText(done[0]) }) : t('fr.act.added', { n: done.length });
        toast(text, { action: { label: t('bag.view'), fn: () => go('bag') } }); announce(text);
      }
      buyMsg(failed.join(' '));
    };
    if (!can.length) { buyMsg(t('fr.act.none')); return; }
    if (!cannot.length) { run(); return; }
    openDialog({
      title: t('fr.act.partial.t'), id: 'fr-partial',
      body: html`<p>${t('fr.act.partial.b')}</p><ul class="bullets">${cannot.map(({ x }) => html`<li>${L(x.p.name)}, ${L(COLORS[x.pc.color].n)}, ${szText(x)}</li>`)}</ul>`,
      footer: html`<button type="button" class="btn" data-close="1">${t('c.cancel')}</button><button type="button" class="btn btn-primary" id="fr-partial-go" data-autofocus>${t('fr.act.partial.go', { n: can.length })}</button>`,
      onMount(panel, close) { panel.querySelector('#fr-partial-go').addEventListener('click', () => { close(); run(); }); },
    });
  }
  function openTable(key) {
    const x = find(key); if (!x) return;
    openDialog({ title: t('fr.table.title', { name: L(x.p.name) }), wide: true, id: 'fr-table', body: html`${measureTable(x.p, x.pc.size)}<p class="small"><a href="${href('help/size-guide')}">${t('fr.m.help')}</a></p>` });
  }
  function openPicker(role) {
    const pool = liveProducts().filter((p) => p.layer === role && can3d(p) && productAvailable(p) > 0).sort((a, b) => b.sold - a.sold);
    const cur = S.items[role];
    openDialog({
      title: t('fr.add.' + role), id: 'fr-picker',
      body: pool.length ? html`<p class="muted small">${t('fr.pick.note')}</p><ul class="fr-picklist">${pool.map((p, i) => html`<li><button type="button" class="fr-pick${cur && cur.slug === p.slug ? ' is-on' : ''}" data-pick-slug="${p.slug}" ${i === 0 ? raw('data-autofocus') : ''}>
        <span class="fr-pick-thumb">${garmentSVG(p, pickColor(p), 'front', { decorative: true })}</span>
        <span class="fr-pick-main"><span class="fr-pick-name">${L(p.name)}</span><span class="muted small">${L(p.brandObj.n)}</span></span>
        <span class="fr-pick-price">${egp(curPrice(p))}</span></button></li>`)}</ul>` : html`<p>${t('fr.pick.empty')}</p>`,
      onMount(panel, close) {
        on(panel, 'click', '[data-pick-slug]', (e, b) => {
          close();
          const pc = pieceFrom(b.dataset.pickSlug); if (!pc) return;
          pushUndo();
          const msg = place(pc);
          refreshAll();
          const p = getProduct(pc.slug), text = t('fr.now', { text: `${L(p.name)}, ${sizeLabel(pc.size, lang())}` });
          toast(msg ? t(msg) : text); announce(msg ? `${text}. ${t(msg)}` : text);
          const f = $('#fr-chg-' + role); if (f) f.focus({ preventScroll: true });
        });
      },
    });
  }
  function openSave() {
    openDialog({
      title: t('fr.save.title'), id: 'fr-save-dialog',
      body: html`<form id="fr-save-form" novalidate><div class="field"><label for="fr-save-name">${t('fr.save.name')}</label>
        <input type="text" id="fr-save-name" maxlength="40" value="${t('fr.save.default', { n: saved().outfits.length + 1 })}" aria-describedby="fr-save-err" data-autofocus>
        <p class="error" id="fr-save-err" hidden>${icon('alert', 'ic-xs')}<span>${t('fr.save.err')}</span></p></div>
        <p class="hint">${icon('lock', 'ic-xs')} ${t('fr.save.note')}</p></form>`,
      footer: html`<button type="button" class="btn" data-close="1">${t('c.cancel')}</button><button type="submit" form="fr-save-form" class="btn btn-primary">${t('c.save')}</button>`,
      onMount(panel, close) {
        panel.querySelector('#fr-save-form').addEventListener('submit', (e) => {
          e.preventDefault();
          const input = panel.querySelector('#fr-save-name'), name = input.value.trim();
          if (!name) { panel.querySelector('#fr-save-err').hidden = false; input.setAttribute('aria-invalid', 'true'); input.focus(); return; }
          saveOutfit(name, allPieces().map((x) => ({ ...x.pc })));
          close();
          toast(t('fr.save.done'), { action: { label: t('fr.save.view'), fn: () => go('saved') } }); announce(t('fr.save.done'));
        });
      },
    });
  }
  function downloadImage() {
    if (!stage || status !== 'ready') { toast(t('fr.image.need')); announce(t('fr.image.need')); return; }
    try {
      stage.snapshot(); // draws the current view in this tick, so the pixels can be copied below
      const src = stage.canvas, c2 = document.createElement('canvas'); c2.width = src.width; c2.height = src.height;
      const g = c2.getContext('2d'); g.fillStyle = '#EEE7D8'; g.fillRect(0, 0, c2.width, c2.height); g.drawImage(src, 0, 0);
      const a = document.createElement('a'); a.href = c2.toDataURL('image/png'); a.download = 'khayt-outfit.png';
      document.body.appendChild(a); a.click(); a.remove();
      toast(t('fr.image.done')); announce(t('fr.image.done'));
    } catch (err) { console.error(err); toast(t('fr.fail.t')); }
  }

  return {
    title: t('fr.title'), cls: 'page-fitting',
    html: html`<div class="container fr">
      <header class="fr-head">${backLink}
        <h1 class="page-title fr-title" id="fr-h">${t('fr.title')}</h1>
        <p class="page-sub">${t('fr.sub')}</p>
      </header>
      <div id="fr-shared"></div>
      <div class="fr-layout">
        <section class="fr-stage" aria-labelledby="fr-h">
          <div class="fr-view" id="fr-view">
            <canvas id="fr-canvas" class="fr-canvas" tabindex="0" role="img" aria-label="${t('fr.canvas')}" hidden></canvas>
            <div class="fr-cover" id="fr-cover"></div>
          </div>
          <div class="fr-controls" id="fr-controls" role="group" aria-label="${t('fr.view.group')}" hidden>
            <div class="fr-seg">${['front', 'side', 'back'].map((v) => html`<button type="button" class="fr-vbtn" id="fr-v-${v}" data-view="${v}" aria-pressed="false">${t('fr.view.' + v)}</button>`)}</div>
            <div class="fr-ibtns">
              <button type="button" class="icon-btn" id="fr-rotl" data-rot="-30" aria-label="${t('fr.view.rotl')}">${icon('rotl')}</button>
              <button type="button" class="icon-btn" id="fr-rotr" data-rot="30" aria-label="${t('fr.view.rotr')}">${icon('rotr')}</button>
              <button type="button" class="icon-btn" id="fr-zin" data-zoom="-0.16" aria-label="${t('fr.view.zin')}">${icon('zoomin')}</button>
              <button type="button" class="icon-btn" id="fr-zout" data-zoom="0.16" aria-label="${t('fr.view.zout')}">${icon('zoomout')}</button>
              <button type="button" class="icon-btn" id="fr-vreset" aria-label="${t('fr.view.reset')}">${icon('reset')}</button>
            </div>
          </div>
          <p class="muted small fr-hint" id="fr-hint" hidden>${t('fr.canvas.hint')}</p>
        </section>
        <section class="fr-panel" id="fr-panel" aria-label="${t('fr.tabs')}"></section>
        <section class="fr-actions" id="fr-actions" aria-label="${t('fr.act.h')}"></section>
        <section class="fr-live" id="fr-live" aria-labelledby="fr-live-h"></section>
      </div>
    </div>`,
    mount(root) {
      el = root;
      drawShared(); drawPanel(); drawActions(); drawCover(); drawLive();
      if (S.started && !S.unsup) start();

      on(el, 'click', '[data-start]', (e, b) => { const m = b.dataset.start; if (m === 'restart') { restart(); return; } if (m === 'other') { S.unsup = null; } start(m === 'adjust' ? 'adjust' : undefined); });
      on(el, 'click', '[data-view]', (e, b) => { if (stage) { stage.setView(b.dataset.view); announce(t('fr.live.view', { v: t('fr.view.' + b.dataset.view) })); } });
      on(el, 'click', '[data-rot]', (e, b) => { if (stage) stage.rotate(parseFloat(b.dataset.rot)); });
      on(el, 'click', '[data-zoom]', (e, b) => { if (stage) stage.zoomBy(parseFloat(b.dataset.zoom)); });
      on(el, 'click', '#fr-vreset', () => { if (stage) { stage.reset(); announce(t('fr.live.view', { v: t('fr.view.front') })); } });
      on(el, 'click', '[data-tab]', (e, b) => setTab(b.dataset.tab, b.getAttribute('role') !== 'tab'));
      on(el, 'keydown', '[role="tab"]', (e, b) => {
        const i = TABS.indexOf(b.dataset.tab), rtl = document.documentElement.dir === 'rtl';
        let n = null;
        if (e.key === 'ArrowRight') n = i + (rtl ? -1 : 1); else if (e.key === 'ArrowLeft') n = i + (rtl ? 1 : -1); else if (e.key === 'Home') n = 0; else if (e.key === 'End') n = TABS.length - 1;
        if (n == null) return;
        e.preventDefault();
        S.tab = TABS[(n + TABS.length) % TABS.length]; S.open = true; drawPanel();
        $('#fr-tab-' + S.tab).focus();
      });
      on(el, 'click', '#fr-toggle', () => { S.open = !S.open; drawPanel(); $('#fr-toggle').focus({ preventScroll: true }); });
      $('#fr-panel').addEventListener('toggle', (e) => { if (e.target.id === 'fr-adv') S.adv = e.target.open; }, true);

      // outfit
      on(el, 'change', '[data-color-role]', (e, input) => {
        pushUndo(); setPiece(input.dataset.colorRole, { color: input.value }); refreshAll();
        const x = find(input.dataset.colorRole); if (x) announce(t('fr.now', { text: `${L(x.p.name)}, ${L(COLORS[x.pc.color].n)}` }));
      });
      on(el, 'change', '[data-size-role]', (e, input) => {
        const key = input.dataset.sizeRole;
        pushUndo(); setPiece(key, { size: input.value });
        if (S.compare && S.compare.role === key && S.compare.size === input.value) S.compare = null;
        refreshAll();
        const x = find(key); if (x) announce(t('fr.now', { text: `${L(x.p.name)}, ${szText(x)}` }));
      });
      on(el, 'click', '[data-remove]', (e, b) => {
        const key = b.dataset.remove, x = find(key); if (!x) return;
        pushUndo();
        if (key.startsWith('list')) S.list.splice(parseInt(key.slice(4), 10), 1); else delete S.items[key];
        if (S.compare && !S.items[S.compare.role]) S.compare = null;
        if (S.unsup === x.p.slug) S.unsup = null;
        refreshAll();
        const text = t('fr.removed', { name: L(x.p.name) });
        toast(text, { action: { label: t('c.undo'), fn: () => { const s = S.undo.pop(); if (s) { restore(s); refreshAll(); } } } }); announce(text);
      });
      on(el, 'click', '[data-pick]', (e, b) => openPicker(b.dataset.pick));
      on(el, 'click', '[data-add]', (e, b) => addOne(b.dataset.add, b));
      on(el, 'click', '[data-table]', (e, b) => openTable(b.dataset.table));

      // measurements: typed values are stored as typed, the preview follows when it can
      on(el, 'input', '[data-meas]', (e, input) => { clearTimeout(measTimer); measTimer = setTimeout(() => commitMeas(input.dataset.meas, input.value), 350); });
      on(el, 'change', '[data-meas]', (e, input) => { clearTimeout(measTimer); commitMeas(input.dataset.meas, input.value); });
      on(el, 'focusout', '[data-meas]', () => { fieldDirty = null; });
      on(el, 'keydown', '[data-meas]', (e, input) => { if (e.key === 'ArrowUp' || e.key === 'ArrowDown') { e.preventDefault(); clearTimeout(measTimer); stepMeas(input.dataset.meas, (e.key === 'ArrowUp' ? 1 : -1) * (e.shiftKey ? 0.5 : 1)); } });
      on(el, 'click', '[data-step]', (e, b) => { clearTimeout(measTimer); stepMeas(b.dataset.key, parseFloat(b.dataset.step)); fieldDirty = null; });
      on(el, 'click', '#fr-delete', () => {
        if (!measurements()) return;
        pushUndo(); deleteMeasurements(); refreshAll(false);
        toast(t('fr.m.deleted'), { action: { label: t('c.undo'), fn: () => { const s = S.undo.pop(); if (s) { restore(s); refreshAll(false); } } }, timeout: 8000 }); announce(t('fr.m.deleted'));
      });

      // appearance: visual only
      on(el, 'change', '[data-look]', (e, input) => {
        pushUndo();
        const a = { ...store.get('appearance', {}) }, k = input.dataset.look;
        a[k] = input.type === 'checkbox' ? input.checked : input.dataset.num ? parseInt(input.value, 10) : input.value;
        store.set('appearance', a);
        if (S.shared) S.shared = false;
        refreshAll();
      });

      // fit and size
      on(el, 'change', '[data-pref]', (e, input) => { pushUndo(); store.set('fitPref', input.value); drawPanel(); });
      on(el, 'click', '[data-use]', (e, b) => { pushUndo(); setPiece(b.dataset.use, { size: b.dataset.size }); if (S.compare && S.compare.role === b.dataset.use) S.compare = null; refreshAll(); const x = find(b.dataset.use); if (x) announce(t('fr.now', { text: `${L(x.p.name)}, ${szText(x)}` })); });
      on(el, 'change', '[data-cmp-role]', (e, input) => { S.cmpRole = input.value; S.compare = null; refreshAll(false); });
      on(el, 'change', '[data-cmp]', (e, input) => {
        S.compare = input.value ? { role: input.dataset.cmp, size: input.value } : null; S.cmpRole = input.dataset.cmp;
        refreshAll(false);
        const x = find(input.dataset.cmp);
        if (x && S.compare) announce(t('fr.live.compare', { name: L(x.p.name), a: x.pc.size, b: S.compare.size }));
      });

      // styling
      on(el, 'change', '[data-style-on]', (e, input) => { store.set('styleTips', input.checked); drawPanel(); });
      on(el, 'change', '[data-palette]', (e, input) => { S.palette = input.value === 'none' ? null : input.value; drawPanel(); });
      on(el, 'click', '[data-try-color]', (e, b) => { pushUndo(); setPiece(b.dataset.role, { color: b.dataset.tryColor }); refreshAll(); const x = find(b.dataset.role); if (x) announce(t('fr.now', { text: `${L(x.p.name)}, ${L(COLORS[x.pc.color].n)}` })); });
      on(el, 'click', '[data-alt]', (e, b) => {
        const old = find(b.dataset.role), pc = pieceFrom(b.dataset.alt); if (!old || !pc) return;
        pushUndo(); place(pc); refreshAll();
        const text = t('fr.s.swapped', { a: L(old.p.name), b: L(getProduct(pc.slug).name) });
        toast(text, { action: { label: t('c.undo'), fn: () => { const s = S.undo.pop(); if (s) { restore(s); refreshAll(); } } } }); announce(text);
      });

      // undo, reset, shared mode
      on(el, 'click', '#fr-undo', () => { const s = S.undo.pop(); if (!s) return; restore(s); refreshAll(); toast(t('fr.undo.done')); announce(t('fr.undo.done')); });
      on(el, 'click', '#fr-reset', () => { pushUndo(); restore({ ...S.base, compare: null, shared: S.shared }); refreshAll(); toast(t('fr.reset.done')); announce(t('fr.reset.done')); });
      on(el, 'click', '#fr-unshare', () => { S.shared = false; refreshAll(); });

      // buying and keeping
      on(el, 'click', '#fr-add-all', (e, b) => addAll(b));
      on(el, 'click', '#fr-save', () => openSave());
      on(el, 'click', '#fr-image', () => downloadImage());
      on(el, 'click', '#fr-share', () => copyText(location.origin + location.pathname + href('fitting-room', { outfit: outfitParam(), shared: 1 })));
    },
    unmount() {
      dead = true; clearTimeout(measTimer); cancelAnimationFrame(viewRaf);
      if (stage) { try { stage.dispose(); } catch (err) { console.error(err); } stage = null; }
    },
  };
}
