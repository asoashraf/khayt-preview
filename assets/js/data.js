// data.js : EXAMPLE catalogue and configuration for the preview.
// Every brand, product, price, review, creator, fee and delivery window here is fictional.
// In the real build this comes from the commerce catalogue, the FC stock ledger and the
// delivery owner's configuration (blueprint sections 05, 11).
import { hash, rng } from './core.js';

const m = (en, ar) => ({ en, ar });

export const SITE = { name: m('Khayt', 'خيط'), workingName: true };

/* ---------------- colours ---------------- */
export const COLORS = {
  black: { f: 'black', hex: '#1f1f21', n: m('Black', 'أسود') },
  white: { f: 'white', hex: '#f4f1ea', n: m('White', 'أبيض') },
  offwhite: { f: 'white', hex: '#e9e1d0', n: m('Off-white', 'أوف وايت') },
  grey: { f: 'grey', hex: '#96989b', n: m('Heather grey', 'رمادي') },
  charcoal: { f: 'grey', hex: '#44464b', n: m('Charcoal', 'فحمي') },
  navy: { f: 'blue', hex: '#1f2a44', n: m('Navy', 'كحلي') },
  sky: { f: 'blue', hex: '#93b3d2', n: m('Sky blue', 'سماوي') },
  olive: { f: 'green', hex: '#5c6143', n: m('Olive', 'زيتي') },
  sage: { f: 'green', hex: '#a3b096', n: m('Sage', 'أخضر مريمية') },
  teal: { f: 'green', hex: '#2f6f6d', n: m('Deep teal', 'تركواز غامق') },
  sand: { f: 'beige', hex: '#d6c4a3', n: m('Sand', 'رملي') },
  camel: { f: 'brown', hex: '#b08455', n: m('Camel', 'جملي') },
  choc: { f: 'brown', hex: '#4e3629', n: m('Chocolate', 'بني غامق') },
  burgundy: { f: 'red', hex: '#6d2433', n: m('Burgundy', 'نبيتي') },
  terracotta: { f: 'red', hex: '#b5573a', n: m('Terracotta', 'طوبي') },
  rose: { f: 'pink', hex: '#d3a3a0', n: m('Dusty rose', 'وردي هادي') },
  mustard: { f: 'yellow', hex: '#c99a2e', n: m('Mustard', 'مسطردة') },
  lilac: { f: 'purple', hex: '#b7a6cf', n: m('Lilac', 'ليلكي') },
};
export const COLOR_FAMILIES = [
  { id: 'black', hex: '#1f1f21', n: m('Black', 'أسود') }, { id: 'white', hex: '#f4f1ea', n: m('White', 'أبيض') },
  { id: 'grey', hex: '#8d8f93', n: m('Grey', 'رمادي') }, { id: 'blue', hex: '#35507d', n: m('Blue', 'أزرق') },
  { id: 'green', hex: '#5c6b4a', n: m('Green', 'أخضر') }, { id: 'beige', hex: '#d6c4a3', n: m('Beige', 'بيج') },
  { id: 'brown', hex: '#7a5335', n: m('Brown', 'بني') }, { id: 'red', hex: '#8f3a30', n: m('Red', 'أحمر') },
  { id: 'pink', hex: '#d3a3a0', n: m('Pink', 'وردي') }, { id: 'yellow', hex: '#c99a2e', n: m('Yellow', 'أصفر') },
  { id: 'purple', hex: '#b7a6cf', n: m('Purple', 'بنفسجي') },
];

/* ---------------- categories (wear type) ---------------- */
export const CATEGORIES = [
  { id: 'tees', n: m('T-shirts', 'تيشيرتات'), types: ['tee', 'longsleeve'] },
  { id: 'shirts', n: m('Shirts', 'قمصان'), types: ['shirt', 'polo'] },
  { id: 'hoodies', n: m('Hoodies and sweatshirts', 'هوديز وسويت شيرتات'), types: ['hoodie', 'sweatshirt'] },
  { id: 'jackets', n: m('Jackets and overshirts', 'جاكيتات وأوفر شيرت'), types: ['jacket', 'overshirt', 'blazer'] },
  { id: 'trousers', n: m('Trousers', 'بناطيل'), types: ['trousers', 'jogger', 'wide'] },
  { id: 'shorts', n: m('Shorts', 'شورتات'), types: ['shorts'] },
  { id: 'skirts', n: m('Skirts', 'جيبات'), types: ['skirt'] },
  { id: 'dresses', n: m('Dresses', 'فساتين'), types: ['dress'] },
  { id: 'abayas', n: m('Abayas and kimonos', 'عبايات وكيمونو'), types: ['abaya', 'kimono'] },
  { id: 'accessories', n: m('Accessories', 'إكسسوارات'), types: ['cap', 'hat', 'tote'] },
];
export const DEPTS = [
  { id: 'women', n: m('Women', 'حريمي') }, { id: 'men', n: m('Men', 'رجالي') }, { id: 'unisex', n: m('Unisex', 'للجنسين') },
];
export const FITS = [
  { id: 'regular', n: m('Regular', 'عادي') }, { id: 'relaxed', n: m('Relaxed', 'مريح') }, { id: 'oversized', n: m('Oversized', 'أوفرسايز') },
];
export const LAYER = {
  tee: 'top', longsleeve: 'top', sweatshirt: 'top', hoodie: 'top', shirt: 'top', polo: 'top',
  overshirt: 'outer', jacket: 'outer', blazer: 'outer', kimono: 'outer', abaya: 'outer',
  trousers: 'bottom', jogger: 'bottom', wide: 'bottom', shorts: 'bottom', skirt: 'bottom', dress: 'onepiece',
};

/* ---------------- brands (fictional) ---------------- */
export const BRANDS = [
  { id: 'warsha9', code: 'W9', n: m('Warsha 9', 'ورشة 9'), tone: '#252320', since: 2021,
    tag: m('Heavy cotton streetwear cut in a small Cairo workshop.', 'ستريت وير قطن تقيل متفصّل في ورشة صغيرة في القاهرة.'),
    story: m('Warsha 9 started with one boxy tee pattern and a rule: if the fabric is under 240 gsm, it does not ship. The label keeps runs small and re-cuts its best sellers each season.',
      'ورشة 9 بدأت بباترون تيشيرت بوكسي واحد وقاعدة واحدة: القماش أقل من 240 جرام ما يتشحنش. الكميات صغيرة وأحسن القطع بتتعاد كل موسم.'),
    fitTip: m('Cuts are boxy and dropped at the shoulder. Take your usual size for the intended oversized look.', 'القصّات بوكسي والكتف نازل. خد مقاسك العادي عشان الشكل الأوفرسايز المقصود.') },
  { id: 'baladbasics', code: 'BB', n: m('Balad Basics', 'بلد بيزكس'), tone: '#35507d', since: 2019,
    tag: m('Everyday essentials in combed Egyptian cotton.', 'أساسيات كل يوم من قطن مصري ممشّط.'),
    story: m('Balad Basics makes the plain pieces people wear most: tees, joggers and polos in a tight color range, restocked all year.',
      'بلد بيزكس بتعمل القطع السادة اللي الناس بتلبسها أكتر: تيشيرتات وجوجرز وبولو بألوان محدودة ومتوفرة طول السنة.'),
    fitTip: m('Regular fit through the body. Between sizes, check the chest measurement first.', 'القصّة عادية. لو بين مقاسين راجع قياس الصدر الأول.') },
  { id: 'darb', code: 'DS', n: m('Darb Studio', 'درب ستوديو'), tone: '#5c6143', since: 2020,
    tag: m('Shirts, overshirts and easy tailoring.', 'قمصان وأوفر شيرت وتفصيل مريح.'),
    story: m('Darb Studio is run by two pattern cutters who wanted office clothes that survive the commute. Everything is cut to layer.',
      'درب ستوديو بيديره اتنين باترونيست كانوا عايزين لبس شغل يستحمل المواصلات. كل القطع متفصّلة عشان تتلبس فوق بعض.'),
    fitTip: m('Shirts are true to chest. Trousers use waist sizes in inches.', 'القمصان مظبوطة على الصدر. البناطيل بمقاس الوسط بالبوصة.') },
  { id: 'felucca', code: 'FL', n: m('Felucca', 'فلوكة'), tone: '#b08455', since: 2022,
    tag: m('Linen for hot days, from the city to the coast.', 'كتان للأيام الحر، من المدينة للساحل.'),
    story: m('Felucca works almost only in linen and linen blends, in loose shapes that move air. The palette follows sand, water and whitewash.',
      'فلوكة شغلها كله تقريباً كتان، بقصّات واسعة تدخّل هوا. الألوان من الرمل والمية والجير الأبيض.'),
    fitTip: m('Linen relaxes with wear. The size table shows the garment before washing.', 'الكتان بيرتخي مع اللبس. جدول المقاسات بيوضّح القطعة قبل الغسيل.') },
  { id: 'mashrabiya', code: 'ML', n: m('Mashrabiya Lab', 'مشربية لاب'), tone: '#6d2433', since: 2020,
    tag: m('Long lines and full coverage, without the weight.', 'خطوط طويلة وتغطية كاملة من غير تُقل.'),
    story: m('Mashrabiya Lab designs modest pieces that layer: maxi dresses, long tunics and wide trousers in crepe and poplin.',
      'مشربية لاب بتصمّم قطع محتشمة بتتلبس طبقات: فساتين ماكسي وتونيك طويل وبناطيل واسعة من الكريب والبوبلين.'),
    fitTip: m('Lengths are listed from shoulder to hem. Check them against your height.', 'الأطوال من الكتف للذيل. قارنها بطولك.') },
  { id: 'kioskclub', code: 'KC', n: m('Kiosk Club', 'كشك كلوب'), tone: '#c99a2e', since: 2023,
    tag: m('Graphic tees and small goods about street corners.', 'تيشيرتات جرافيك وحاجات صغيرة عن ناصية الشارع.'),
    story: m('Kiosk Club prints short runs with local illustrators. When a print sells out, it is retired.',
      'كشك كلوب بتطبع كميات قليلة مع رسامين محليين. الطبعة اللي تخلص ما بترجعش.'),
    fitTip: m('Tees run regular. Caps and totes are one size.', 'التيشيرتات مقاسها عادي. الكابات والشنط مقاس واحد.') },
  { id: 'layl', code: 'LA', n: m('Layl Atelier', 'ليل أتيليه'), tone: '#1f2a44', since: 2018,
    tag: m('Abayas, dresses and matching sets for the evening.', 'عبايات وفساتين وأطقم للسهرة.'),
    story: m('Layl Atelier cuts abayas and evening pieces in crepe and satin, finished by hand in a studio in Heliopolis.',
      'ليل أتيليه بتفصّل عبايات وقطع سهرة من الكريب والساتان، وتشطيبها يدوي في ستوديو في مصر الجديدة.'),
    fitTip: m('Abayas are cut loose. Choose by length first, then shoulder.', 'العبايات قصّتها واسعة. اختار بالطول الأول وبعدين الكتف.') },
  { id: 'sahel', code: 'SS', n: m('Sahel Supply', 'ساحل سبلاي'), tone: '#2f6f6d', since: 2022,
    tag: m('Summer staples that dry fast.', 'أساسيات صيف بتنشف بسرعة.'),
    story: m('Sahel Supply makes the summer bag: resort shirts, swim shorts and sundresses in colors that hold up to sun and salt.',
      'ساحل سبلاي بتعمل شنطة الصيف: قمصان ريزورت وشورتات مايوه وفساتين صيفي بألوان بتستحمل الشمس والملح.'),
    fitTip: m('Swim shorts have an elastic waist. Take your usual size.', 'شورتات المايوه بأستك في الوسط. خد مقاسك العادي.') },
];

/* ---------------- fabrics ---------------- */
const FAB = {
  jersey: { mat: m('100% combed cotton jersey', 'جيرسي 100% قطن ممشّط'), care: m('Machine wash cold, inside out. Do not tumble dry.', 'غسيل غسالة بمية ساقعة والقطعة مقلوبة. ما تتنشّفش في المجفف.'), stretch: 5 },
  heavyjersey: { mat: m('Heavy cotton jersey, 260 gsm', 'جيرسي قطن تقيل 260 جرام'), care: m('Machine wash cold, inside out. Do not tumble dry.', 'غسيل غسالة بمية ساقعة والقطعة مقلوبة. ما تتنشّفش في المجفف.'), stretch: 4 },
  fleece: { mat: m('Brushed cotton fleece, 420 gsm', 'فليس قطن مبطّن 420 جرام'), care: m('Machine wash cold. Dry flat.', 'غسيل غسالة بمية ساقعة. تتنشر مفرودة.'), stretch: 5 },
  terry: { mat: m('Cotton loopback terry', 'تيري قطن'), care: m('Machine wash cold. Dry flat.', 'غسيل غسالة بمية ساقعة. تتنشر مفرودة.'), stretch: 6 },
  pique: { mat: m('Cotton piqué', 'بيكيه قطن'), care: m('Machine wash at 30°C.', 'غسيل غسالة على 30 درجة.'), stretch: 4 },
  oxford: { mat: m('Cotton oxford cloth', 'قماش أكسفورد قطن'), care: m('Machine wash at 30°C. Iron warm.', 'غسيل غسالة على 30 درجة. مكواة دافية.'), stretch: 0 },
  poplin: { mat: m('Cotton poplin', 'بوبلين قطن'), care: m('Machine wash at 30°C. Iron warm.', 'غسيل غسالة على 30 درجة. مكواة دافية.'), stretch: 0 },
  twill: { mat: m('Cotton twill', 'تويل قطن'), care: m('Machine wash cold with similar colors.', 'غسيل غسالة بمية ساقعة مع ألوان شبهها.'), stretch: 0 },
  linen: { mat: m('100% linen', 'كتان 100%'), care: m('Gentle wash cold. Hang to dry. Creases are normal.', 'غسيل هادي بمية ساقعة. تتنشر متعلقة. الكرمشة طبيعية.'), stretch: 0 },
  crepe: { mat: m('Matte crepe', 'كريب مطفي'), care: m('Hand wash cold or dry clean.', 'غسيل يدوي بمية ساقعة أو دراي كلين.'), stretch: 1 },
  satin: { mat: m('Satin weave', 'ساتان'), care: m('Hand wash cold. Iron low on the reverse.', 'غسيل يدوي بمية ساقعة. مكواة هادية على الضهر.'), stretch: 0 },
  nylon: { mat: m('Recycled nylon, quick dry', 'نايلون معاد تدويره سريع النشفان'), care: m('Rinse after swimming. Machine wash cold.', 'تتشطف بعد البحر. غسيل غسالة بمية ساقعة.'), stretch: 0 },
  canvas: { mat: m('Heavy cotton canvas', 'كانفاس قطن تقيل'), care: m('Spot clean.', 'تنضيف موضعي.'), stretch: 0 },
  wool: { mat: m('Wool blend suiting', 'صوف مخلوط'), care: m('Dry clean only.', 'دراي كلين بس.'), stretch: 0 },
  knit: { mat: m('Fine gauge cotton knit', 'تريكو قطن ناعم'), care: m('Hand wash cold. Dry flat.', 'غسيل يدوي بمية ساقعة. تتنشر مفرودة.'), stretch: 6 },
};

/* ---------------- size sets ---------------- */
const SZ = {
  a4: ['S', 'M', 'L', 'XL'], a5: ['S', 'M', 'L', 'XL', 'XXL'], x5: ['XS', 'S', 'M', 'L', 'XL'],
  w4: ['30', '32', '34', '36'], one: ['OS'],
};

/* ---------------- products ---------------- */
// base = garment measurements in cm for the size at baseIdx. Circumferences are the full way round
// (never the flat half width). grade = change per size step. Measured on a sample, example values.
const defs = [];
const P = (slug, brand, type, cat, en, ar, o) => defs.push({ slug, brand, type, cat, name: m(en, ar), ...o });
//__PRODUCTS__

// Warsha 9
P('box-tee', 'warsha9', 'tee', 'tees', 'Box Tee', 'تيشيرت بوكس', { dept: 'unisex', fit: 'oversized', price: 650, colors: ['black', 'offwhite', 'olive'], sizes: SZ.a4, fab: 'heavyjersey', three: true,
  base: { chest: 122, length: 71, shoulder: 56, sleeve: 23, sleeveOpen: 42 }, grade: { chest: 6, length: 2, shoulder: 2, sleeve: 1, sleeveOpen: 2 },
  desc: m('The tee the label started with. Wide body, dropped shoulder, thick rib collar that keeps its shape.', 'التيشيرت اللي البراند بدأ بيه. جسم واسع وكتف نازل وياقة ريب تخينة بتفضل ماسكة شكلها.'),
  rev: 14, rate: 4.6, sold: 320, day: 12, stock: { black: { S: 4, M: 0, L: 3, XL: 2 }, offwhite: { S: 2, M: 5, L: 6, XL: 0 }, olive: { S: 0, M: 3, L: 1, XL: 2 } } });
P('heavy-hoodie', 'warsha9', 'hoodie', 'hoodies', 'Heavyweight Hoodie', 'هودي هيفي ويت', { dept: 'unisex', fit: 'oversized', price: 1450, colors: ['black', 'charcoal', 'sand'], sizes: SZ.a4, fab: 'fleece', three: true,
  base: { chest: 128, length: 70, shoulder: 58, sleeve: 58, sleeveOpen: 22, hem: 104 }, grade: { chest: 6, length: 2, shoulder: 2, sleeve: 1, sleeveOpen: 1, hem: 6 },
  desc: m('A 420 gsm hoodie with a double-layer hood and no drawcords. Cropped slightly so it sits on the waistband.', 'هودي 420 جرام بكابيشو دوبل ومن غير أربطة. مقصوص سنة عشان يقعد على الوسط.'),
  rev: 22, rate: 4.7, sold: 410, day: 30, isNew: true });
P('utility-cargo', 'warsha9', 'trousers', 'trousers', 'Utility Cargo Trousers', 'بنطلون كارجو', { dept: 'unisex', fit: 'relaxed', price: 1250, colors: ['black', 'olive'], sizes: SZ.w4, fab: 'twill', three: true,
  base: { waist: 84, hip: 112, rise: 30, inseam: 78, thigh: 68, legOpen: 44 }, grade: { waist: 5, hip: 5, rise: 0.5, inseam: 0, thigh: 2.5, legOpen: 1 },
  desc: m('Straight, roomy cargo with two bellows pockets and an adjustable hem.', 'كارجو واسع وقصّته مستقيمة بجيبين جانبيين وذيل يتظبط.'),
  rev: 9, rate: 4.4, sold: 180, day: 20 });
P('coach-jacket', 'warsha9', 'jacket', 'jackets', 'Coach Jacket', 'جاكيت كوتش', { dept: 'unisex', fit: 'regular', price: 1650, sale: 1320, colors: ['black', 'navy'], sizes: SZ.a4, fab: 'nylon', three: true,
  base: { chest: 118, length: 71, shoulder: 49, sleeve: 63, sleeveOpen: 26, hem: 110 }, grade: { chest: 5, length: 2, shoulder: 1.5, sleeve: 1, sleeveOpen: 1, hem: 5 },
  desc: m('Snap-front coach jacket in matte nylon with a cotton lining. Light enough for a Cairo winter.', 'جاكيت كوتش نايلون مطفي ببطانة قطن وكباسين. خفيف ومناسب لشتا القاهرة.'),
  rev: 6, rate: 4.3, sold: 95, day: 8 });
P('loopback-crew', 'warsha9', 'sweatshirt', 'hoodies', 'Loopback Sweatshirt', 'سويت شيرت لوب باك', { dept: 'unisex', fit: 'relaxed', price: 1150, colors: ['grey', 'navy', 'burgundy'], sizes: SZ.a4, fab: 'terry', three: true,
  base: { chest: 116, length: 68, shoulder: 53, sleeve: 60, sleeveOpen: 21, hem: 98 }, grade: { chest: 5, length: 2, shoulder: 2, sleeve: 1, sleeveOpen: 1, hem: 5 },
  desc: m('Midweight crewneck with a ribbed side panel so it moves with you.', 'سويت شيرت وزن متوسط بريب على الجنب عشان الحركة.'),
  rev: 3, rate: 4.7, sold: 60, day: 27, isNew: true });
P('mesh-shorts', 'warsha9', 'shorts', 'shorts', 'Mesh Lined Shorts', 'شورت ببطانة شبك', { dept: 'unisex', fit: 'relaxed', price: 720, colors: ['black', 'sand'], sizes: SZ.a4, fab: 'nylon', three: false, threeWhy: 'queue',
  base: { waist: 78, hip: 112, rise: 30, inseam: 18, thigh: 70, legOpen: 66 }, grade: { waist: 5, hip: 5, rise: 0.5, inseam: 0.5, thigh: 2.5, legOpen: 2.5 }, wStretch: 14,
  desc: m('Above-the-knee shorts with a mesh lining and zip pocket.', 'شورت فوق الركبة ببطانة شبك وجيب بسوستة.'), rev: 2, rate: 4.5, sold: 70, day: 5 });

// Balad Basics
P('daily-tee', 'baladbasics', 'tee', 'tees', 'Daily Tee', 'تيشيرت يومي', { dept: 'unisex', fit: 'regular', price: 390, colors: ['white', 'black', 'navy', 'grey', 'sage'], sizes: SZ.a5, fab: 'jersey', three: true,
  base: { chest: 104, length: 70, shoulder: 46, sleeve: 21, sleeveOpen: 36 }, grade: { chest: 5, length: 2, shoulder: 1.5, sleeve: 0.5, sleeveOpen: 1.5 },
  desc: m('A plain crewneck in 180 gsm combed cotton. Pre-washed, so the size you measure is the size you keep.', 'تيشيرت سادة قطن ممشّط 180 جرام. مغسول قبل كده، فالمقاس اللي تقيسه هو اللي هيفضل.'),
  rev: 31, rate: 4.5, sold: 900, day: 2, stock: { black: { S: 6, M: 8, L: 7, XL: 3, XXL: 2 } } });
P('long-sleeve-tee', 'baladbasics', 'longsleeve', 'tees', 'Long Sleeve Tee', 'تيشيرت كم طويل', { dept: 'unisex', fit: 'regular', price: 520, colors: ['white', 'black', 'olive'], sizes: SZ.a4, fab: 'jersey', three: false, threeWhy: 'queue',
  base: { chest: 104, length: 70, shoulder: 46, sleeve: 62, sleeveOpen: 21 }, grade: { chest: 5, length: 2, shoulder: 1.5, sleeve: 1, sleeveOpen: 1 },
  desc: m('The Daily Tee with long sleeves and a ribbed cuff.', 'التيشيرت اليومي بكم طويل وأسورة ريب.'), rev: 7, rate: 4.4, sold: 210, day: 6 });
P('terry-jogger', 'baladbasics', 'jogger', 'trousers', 'Terry Jogger', 'جوجر تيري', { dept: 'unisex', fit: 'relaxed', price: 780, colors: ['grey', 'black', 'navy'], sizes: SZ.a4, fab: 'terry', three: true,
  base: { waist: 76, hip: 108, rise: 29, inseam: 74, thigh: 64, legOpen: 28 }, grade: { waist: 5, hip: 5, rise: 0.5, inseam: 1, thigh: 2.5, legOpen: 1 }, wStretch: 16,
  desc: m('Tapered jogger with an elastic waist, drawcord and ribbed ankle.', 'جوجر قصّته بتضيق لتحت بأستك ورباط في الوسط وأسورة ريب.'), rev: 18, rate: 4.3, sold: 520, day: 9 });
P('zip-hoodie', 'baladbasics', 'hoodie', 'hoodies', 'Zip Hoodie', 'هودي بسوستة', { dept: 'unisex', fit: 'regular', price: 990, colors: ['grey', 'black'], sizes: SZ.a4, fab: 'terry', three: false, threeWhy: 'queue', zip: true,
  base: { chest: 112, length: 68, shoulder: 48, sleeve: 63, sleeveOpen: 21, hem: 98 }, grade: { chest: 5, length: 2, shoulder: 1.5, sleeve: 1, sleeveOpen: 1, hem: 5 },
  desc: m('Full-zip hoodie in loopback terry with a two-way zip.', 'هودي تيري بسوستة كاملة بتفتح من الناحيتين.'), rev: 11, rate: 4.2, sold: 260, day: 14 });
P('pique-polo', 'baladbasics', 'polo', 'shirts', 'Piqué Polo', 'بولو بيكيه', { dept: 'men', fit: 'regular', price: 590, colors: ['white', 'navy', 'burgundy'], sizes: SZ.a5, fab: 'pique', three: false, threeWhy: 'queue',
  base: { chest: 106, length: 71, shoulder: 46, sleeve: 22, sleeveOpen: 34 }, grade: { chest: 5, length: 2, shoulder: 1.5, sleeve: 0.5, sleeveOpen: 1.5 },
  desc: m('Two-button polo with a flat knit collar that does not curl.', 'بولو بزرارين وياقة تريكو ما بتتنيش.'), rev: 5, rate: 4.0, sold: 150, day: 3 });
P('terry-shorts', 'baladbasics', 'shorts', 'shorts', 'Terry Shorts', 'شورت تيري', { dept: 'unisex', fit: 'regular', price: 480, sale: 380, colors: ['grey', 'navy'], sizes: SZ.a4, fab: 'terry', three: false, threeWhy: 'queue',
  base: { waist: 76, hip: 106, rise: 28, inseam: 17, thigh: 66, legOpen: 60 }, grade: { waist: 5, hip: 5, rise: 0.5, inseam: 0.5, thigh: 2.5, legOpen: 2.5 }, wStretch: 16,
  desc: m('Soft terry shorts with side pockets.', 'شورت تيري ناعم بجيوب جانبية.'), rev: 4, rate: 4.2, sold: 190, day: 1 });

// Darb Studio
P('oxford-shirt', 'darb', 'shirt', 'shirts', 'Oxford Shirt', 'قميص أكسفورد', { dept: 'men', fit: 'regular', price: 890, colors: ['white', 'sky'], sizes: SZ.a4, fab: 'oxford', three: true,
  base: { chest: 110, length: 76, shoulder: 46, sleeve: 64, sleeveOpen: 24 }, grade: { chest: 5, length: 1.5, shoulder: 1.5, sleeve: 1, sleeveOpen: 1 },
  desc: m('Button-down oxford with a soft collar and a box pleat at the back.', 'قميص أكسفورد بياقة ناعمة بزراير وكسرة في الضهر.'), rev: 12, rate: 4.6, sold: 300, day: 11 });
P('twill-overshirt', 'darb', 'overshirt', 'jackets', 'Twill Overshirt', 'أوفر شيرت تويل', { dept: 'unisex', fit: 'relaxed', price: 1350, colors: ['olive', 'camel', 'navy'], sizes: SZ.a4, fab: 'twill', three: true,
  base: { chest: 122, length: 74, shoulder: 50, sleeve: 63, sleeveOpen: 27 }, grade: { chest: 5, length: 2, shoulder: 1.5, sleeve: 1, sleeveOpen: 1 },
  desc: m('Heavy twill overshirt with two chest pockets. Cut to go over a tee or a hoodie.', 'أوفر شيرت تويل تقيل بجيبين على الصدر. متفصّل عشان يتلبس فوق تيشيرت أو هودي.'), rev: 8, rate: 4.5, sold: 170, day: 26, isNew: true });
P('pleated-trousers', 'darb', 'trousers', 'trousers', 'Pleated Trousers', 'بنطلون بكسرات', { dept: 'men', fit: 'regular', price: 1190, colors: ['charcoal', 'sand', 'navy'], sizes: SZ.w4, fab: 'wool', three: true,
  base: { waist: 83, hip: 106, rise: 29, inseam: 79, thigh: 63, legOpen: 38 }, grade: { waist: 5, hip: 5, rise: 0.5, inseam: 0, thigh: 2.5, legOpen: 1 },
  desc: m('Single-pleat trousers with a tapered leg and a clean hem.', 'بنطلون بكسرة واحدة ورجل بتضيق لتحت.'), rev: 10, rate: 4.4, sold: 230, day: 16 });
P('camp-shirt', 'darb', 'shirt', 'shirts', 'Camp Collar Shirt', 'قميص ياقة كامب', { dept: 'men', fit: 'relaxed', price: 820, colors: ['offwhite', 'terracotta', 'sage'], sizes: SZ.a4, fab: 'linen', three: false, threeWhy: 'queue', short: true,
  base: { chest: 116, length: 72, shoulder: 50, sleeve: 25, sleeveOpen: 40 }, grade: { chest: 5, length: 2, shoulder: 1.5, sleeve: 0.5, sleeveOpen: 1.5 },
  desc: m('Short-sleeve shirt with an open camp collar in a linen blend.', 'قميص نص كم بياقة كامب مفتوحة من كتان مخلوط.'), rev: 6, rate: 4.5, sold: 140, day: 18 });
P('soft-blazer', 'darb', 'blazer', 'jackets', 'Unstructured Blazer', 'بليزر خفيف', { dept: 'men', fit: 'regular', price: 2400, colors: ['navy', 'sand'], sizes: SZ.a4, fab: 'wool', three: false, threeWhy: 'qa',
  base: { chest: 112, length: 73, shoulder: 46, sleeve: 63, sleeveOpen: 28 }, grade: { chest: 5, length: 1.5, shoulder: 1.5, sleeve: 1, sleeveOpen: 1 },
  desc: m('Unlined two-button blazer with patch pockets.', 'بليزر بزرارين من غير بطانة وبجيوب خارجية.'), rev: 2, rate: 5, sold: 40, day: 24, isNew: true });
P('chino-shorts', 'darb', 'shorts', 'shorts', 'Chino Shorts', 'شورت تشينو', { dept: 'men', fit: 'regular', price: 690, colors: ['sand', 'navy', 'olive'], sizes: SZ.w4, fab: 'twill', three: false, threeWhy: 'queue',
  base: { waist: 83, hip: 106, rise: 28, inseam: 20, thigh: 64, legOpen: 56 }, grade: { waist: 5, hip: 5, rise: 0.5, inseam: 0, thigh: 2.5, legOpen: 2 },
  desc: m('Tailored chino shorts that end just above the knee.', 'شورت تشينو متفصّل بيخلص فوق الركبة بسنة.'), rev: 5, rate: 4.2, sold: 120, day: 4 });

// Felucca
P('linen-shirt', 'felucca', 'shirt', 'shirts', 'Linen Shirt', 'قميص كتان', { dept: 'unisex', fit: 'relaxed', price: 980, colors: ['white', 'sky', 'sand'], sizes: SZ.a4, fab: 'linen', three: true,
  base: { chest: 118, length: 76, shoulder: 50, sleeve: 62, sleeveOpen: 26 }, grade: { chest: 5, length: 2, shoulder: 1.5, sleeve: 1, sleeveOpen: 1 },
  desc: m('Garment-washed linen shirt, loose through the body with a curved hem.', 'قميص كتان مغسول، واسع على الجسم وذيله مدوّر.'), rev: 13, rate: 4.6, sold: 280, day: 13 });
P('linen-wide-leg', 'felucca', 'wide', 'trousers', 'Linen Wide-Leg Trousers', 'بنطلون كتان واسع', { dept: 'women', fit: 'relaxed', price: 1100, colors: ['offwhite', 'sand', 'black'], sizes: SZ.a4, fab: 'linen', three: true,
  base: { waist: 72, hip: 110, rise: 32, inseam: 76, thigh: 74, legOpen: 66 }, grade: { waist: 5, hip: 5, rise: 0.5, inseam: 0.5, thigh: 2.5, legOpen: 2 }, wStretch: 10,
  desc: m('High-rise wide-leg trousers with an elastic back waist and deep pockets.', 'بنطلون واسع بوسط عالي وأستك من ورا وجيوب عميقة.'), rev: 11, rate: 4.5, sold: 260, day: 22 });
P('tiered-midi', 'felucca', 'dress', 'dresses', 'Tiered Midi Dress', 'فستان ميدي كرانيش', { dept: 'women', fit: 'relaxed', price: 1550, colors: ['white', 'terracotta', 'sage'], sizes: SZ.a4, fab: 'linen', three: true, tiers: true,
  base: { chest: 100, waist: 98, hip: 124, length: 118, shoulder: 38, sleeve: 22, sleeveOpen: 36, hem: 230 }, grade: { chest: 5, waist: 5, hip: 5, length: 1.5, shoulder: 1, sleeve: 0.5, sleeveOpen: 1.5, hem: 8 },
  desc: m('Three-tier linen dress with short sleeves and side pockets. Unlined in dark colors, lined in white.', 'فستان كتان تلات كرانيش بنص كم وجيوب جانبية. الأبيض مبطّن.'), rev: 7, rate: 4.7, sold: 150, day: 28, isNew: true });
P('linen-shorts', 'felucca', 'shorts', 'shorts', 'Drawstring Linen Shorts', 'شورت كتان برباط', { dept: 'unisex', fit: 'relaxed', price: 640, colors: ['sand', 'white', 'navy'], sizes: SZ.a4, fab: 'linen', three: false, threeWhy: 'queue',
  base: { waist: 76, hip: 110, rise: 30, inseam: 16, thigh: 70, legOpen: 66 }, grade: { waist: 5, hip: 5, rise: 0.5, inseam: 0.5, thigh: 2.5, legOpen: 2.5 }, wStretch: 14,
  desc: m('Easy linen shorts with a drawstring waist.', 'شورت كتان مريح برباط في الوسط.'), rev: 3, rate: 4.3, sold: 110, day: 7 });
P('linen-kimono', 'felucca', 'kimono', 'abayas', 'Linen Kimono', 'كيمونو كتان', { dept: 'women', fit: 'relaxed', price: 1250, colors: ['sand', 'white'], sizes: SZ.a4, fab: 'linen', three: true,
  base: { chest: 126, length: 96, shoulder: 54, sleeve: 38, sleeveOpen: 52, hem: 136 }, grade: { chest: 5, length: 2, shoulder: 1.5, sleeve: 1, sleeveOpen: 1.5, hem: 5 },
  desc: m('Open-front kimono with wide three-quarter sleeves. Works over a dress or a tee and trousers.', 'كيمونو مفتوح بكم واسع تلات أرباع. يتلبس فوق فستان أو تيشيرت وبنطلون.'), rev: 5, rate: 4.4, sold: 90, day: 19 });
P('beach-tote', 'felucca', 'tote', 'accessories', 'Canvas Beach Tote', 'شنطة بحر كانفاس', { dept: 'unisex', fit: 'regular', price: 350, colors: ['sand', 'navy'], sizes: SZ.one, fab: 'canvas', three: false, threeWhy: 'na', policy: 'exchange',
  base: { width: 48, height: 38, depth: 16 }, grade: {}, desc: m('Large canvas tote with an inside zip pocket.', 'شنطة كانفاس كبيرة بجيب داخلي بسوستة.'), rev: 6, rate: 4.5, sold: 200, day: 10 });
//__PRODUCTS2__

// Mashrabiya Lab
P('crepe-maxi', 'mashrabiya', 'dress', 'dresses', 'Crepe Maxi Dress', 'فستان ماكسي كريب', { dept: 'women', fit: 'regular', price: 1850, colors: ['black', 'burgundy', 'teal'], sizes: SZ.a4, fab: 'crepe', three: true,
  base: { chest: 100, waist: 90, hip: 110, length: 140, shoulder: 39, sleeve: 60, sleeveOpen: 24, hem: 210 }, grade: { chest: 5, waist: 5, hip: 5, length: 1, shoulder: 1, sleeve: 0.5, sleeveOpen: 1, hem: 6 },
  desc: m('Full-length crepe dress with long sleeves, a covered neckline and a soft A-line skirt.', 'فستان كريب طويل بكم طويل وياقة مقفولة وقصّة A هادية.'), rev: 16, rate: 4.6, sold: 240, day: 25, isNew: true });
P('pleated-skirt', 'mashrabiya', 'skirt', 'skirts', 'Pleated Maxi Skirt', 'جيبة ماكسي بليسيه', { dept: 'women', fit: 'regular', price: 950, colors: ['black', 'sand', 'rose'], sizes: SZ.a4, fab: 'crepe', three: true, pleats: true,
  base: { waist: 70, hip: 112, length: 94, hem: 220 }, grade: { waist: 5, hip: 5, length: 1, hem: 6 }, wStretch: 12,
  desc: m('Fine knife pleats from an elastic waistband to the ankle.', 'بليسيه رفيع من وسط بأستك لحد الكعب.'), rev: 5, rate: 4.4, sold: 130, day: 15 });
P('long-tunic', 'mashrabiya', 'shirt', 'shirts', 'Long Tunic Shirt', 'قميص تونيك طويل', { dept: 'women', fit: 'relaxed', price: 1050, colors: ['white', 'sage', 'lilac'], sizes: SZ.a4, fab: 'poplin', three: false, threeWhy: 'queue',
  base: { chest: 114, length: 98, shoulder: 44, sleeve: 59, sleeveOpen: 24 }, grade: { chest: 5, length: 1.5, shoulder: 1.5, sleeve: 0.5, sleeveOpen: 1 },
  desc: m('Knee-length poplin tunic with side slits and a concealed placket.', 'تونيك بوبلين لحد الركبة بفتحات جانبية ومرد مخفي.'), rev: 8, rate: 4.3, sold: 160, day: 17 });
P('palazzo', 'mashrabiya', 'wide', 'trousers', 'Palazzo Trousers', 'بنطلون بلازو', { dept: 'women', fit: 'relaxed', price: 990, colors: ['black', 'navy', 'choc'], sizes: SZ.a4, fab: 'crepe', three: true,
  base: { waist: 70, hip: 114, rise: 33, inseam: 77, thigh: 80, legOpen: 78 }, grade: { waist: 5, hip: 5, rise: 0.5, inseam: 0.5, thigh: 2.5, legOpen: 2 }, wStretch: 12,
  desc: m('Fluid palazzo trousers that read as a skirt when you stand still.', 'بنطلون بلازو منسدل شكله جيبة وإنتي واقفة.'), rev: 9, rate: 4.5, sold: 210, day: 21 });
P('longline-cardigan', 'mashrabiya', 'kimono', 'abayas', 'Longline Cardigan', 'كارديجان طويل', { dept: 'women', fit: 'relaxed', price: 1300, colors: ['grey', 'camel'], sizes: SZ.a4, fab: 'knit', three: false, threeWhy: 'queue',
  base: { chest: 116, length: 104, shoulder: 46, sleeve: 60, sleeveOpen: 26, hem: 124 }, grade: { chest: 5, length: 1.5, shoulder: 1.5, sleeve: 0.5, sleeveOpen: 1, hem: 5 },
  desc: m('Open knit cardigan that falls below the knee.', 'كارديجان تريكو مفتوح بينزل تحت الركبة.'), rev: 4, rate: 4.2, sold: 80, day: 23 });
P('poplin-blouse', 'mashrabiya', 'shirt', 'shirts', 'Poplin Blouse', 'بلوزة بوبلين', { dept: 'women', fit: 'regular', price: 870, sale: 690, colors: ['white', 'rose'], sizes: SZ.a4, fab: 'poplin', three: false, threeWhy: 'queue',
  base: { chest: 104, length: 66, shoulder: 40, sleeve: 60, sleeveOpen: 22 }, grade: { chest: 5, length: 1.5, shoulder: 1, sleeve: 0.5, sleeveOpen: 1 },
  desc: m('Crisp blouse with a band collar and gathered cuffs.', 'بلوزة بياقة ماو وأساور بكشكشة.'), rev: 6, rate: 4.1, sold: 120, day: 3 });

// Kiosk Club
P('koshary-club-tee', 'kioskclub', 'tee', 'tees', 'Koshary Club Tee', 'تيشيرت نادي الكشري', { dept: 'unisex', fit: 'regular', price: 520, colors: ['white', 'black'], sizes: SZ.a4, fab: 'jersey', three: false, threeWhy: 'print', print: 'bowl',
  base: { chest: 106, length: 71, shoulder: 47, sleeve: 22, sleeveOpen: 37 }, grade: { chest: 5, length: 2, shoulder: 1.5, sleeve: 0.5, sleeveOpen: 1.5 },
  desc: m('Screen-printed tee for people with strong opinions about crispy onions.', 'تيشيرت مطبوع للناس اللي عندها رأي في البصل المقرمش.'), rev: 19, rate: 4.8, sold: 480, day: 29, isNew: true });
P('microbus-tee', 'kioskclub', 'tee', 'tees', 'Microbus Tee', 'تيشيرت ميكروباص', { dept: 'unisex', fit: 'oversized', price: 560, colors: ['offwhite', 'mustard'], sizes: SZ.a4, fab: 'heavyjersey', three: false, threeWhy: 'print', print: 'bus', soldOut: true,
  base: { chest: 120, length: 72, shoulder: 55, sleeve: 23, sleeveOpen: 42 }, grade: { chest: 6, length: 2, shoulder: 2, sleeve: 1, sleeveOpen: 2 },
  desc: m('Back print of the route everyone knows. This run is finished.', 'طبعة على الضهر للخط اللي كله عارفه. الكمية دي خلصت.'), rev: 12, rate: 4.7, sold: 350, day: 0 });
P('kiosk-cap', 'kioskclub', 'cap', 'accessories', 'Kiosk Cap', 'كاب كشك', { dept: 'unisex', fit: 'regular', price: 320, colors: ['black', 'sand', 'burgundy'], sizes: SZ.one, fab: 'twill', three: false, threeWhy: 'na', policy: 'exchange',
  base: { circumference: 58 }, grade: {}, desc: m('Six-panel cap with an adjustable strap and a small embroidered kiosk.', 'كاب ست قطع بحزام بيتظبط وكشك صغير مطرّز.'), rev: 8, rate: 4.4, sold: 310, day: 9 });
P('daily-tote', 'kioskclub', 'tote', 'accessories', 'Daily Tote', 'شنطة توت يومية', { dept: 'unisex', fit: 'regular', price: 280, colors: ['offwhite', 'black'], sizes: SZ.one, fab: 'canvas', three: false, threeWhy: 'na', policy: 'exchange',
  base: { width: 38, height: 42, depth: 10 }, grade: {}, desc: m('Canvas tote that fits a laptop and a loaf of baladi bread.', 'شنطة كانفاس تشيل لابتوب ورغيف عيش بلدي.'), rev: 5, rate: 4.6, sold: 400, day: 12 });
P('ahwa-hoodie', 'kioskclub', 'hoodie', 'hoodies', 'Ahwa Hoodie', 'هودي القهوة', { dept: 'unisex', fit: 'regular', price: 1190, colors: ['black', 'olive'], sizes: SZ.a4, fab: 'fleece', three: true,
  base: { chest: 114, length: 69, shoulder: 49, sleeve: 63, sleeveOpen: 21, hem: 100 }, grade: { chest: 5, length: 2, shoulder: 1.5, sleeve: 1, sleeveOpen: 1, hem: 5 },
  desc: m('Regular-fit hoodie with a small chest embroidery. The 3D preview shows the cut and color, not the embroidery.', 'هودي بقصّة عادية وتطريز صغير على الصدر. معاينة الـ3D بتوضّح القصّة واللون، مش التطريز.'), rev: 7, rate: 4.4, sold: 150, day: 20 });
P('nokta-long-sleeve', 'kioskclub', 'longsleeve', 'tees', 'Nokta Long Sleeve', 'تيشيرت نكتة كم طويل', { dept: 'unisex', fit: 'relaxed', price: 610, colors: ['white', 'navy'], sizes: SZ.a4, fab: 'jersey', three: false, threeWhy: 'print', measured: false,
  base: { chest: 112, length: 71, shoulder: 50, sleeve: 61, sleeveOpen: 22 }, grade: { chest: 5, length: 2, shoulder: 1.5, sleeve: 1, sleeveOpen: 1 },
  desc: m('Long sleeve with a one-line joke down the arm. New batch, sample not measured yet.', 'تيشيرت كم طويل ونكتة بسطر واحد على الكم. دفعة جديدة والعيّنة لسه ما اتقاستش.'), rev: 1, rate: 5, sold: 30, day: 31, isNew: true });

// Layl Atelier
P('open-abaya', 'layl', 'abaya', 'abayas', 'Open Abaya', 'عباية مفتوحة', { dept: 'women', fit: 'relaxed', price: 2200, colors: ['black', 'navy', 'choc'], sizes: SZ.a4, fab: 'crepe', three: true,
  base: { chest: 126, length: 138, shoulder: 44, sleeve: 60, sleeveOpen: 44, hem: 190 }, grade: { chest: 5, length: 2, shoulder: 1.5, sleeve: 0.5, sleeveOpen: 1.5, hem: 6 },
  desc: m('Open crepe abaya with wide sleeves and hand-finished edges.', 'عباية كريب مفتوحة بكم واسع وتشطيب يدوي.'), rev: 9, rate: 4.7, sold: 190, day: 26, isNew: true });
P('closed-abaya', 'layl', 'dress', 'abayas', 'Classic Closed Abaya', 'عباية مقفولة كلاسيك', { dept: 'women', fit: 'relaxed', price: 2100, colors: ['black', 'charcoal'], sizes: SZ.a4, fab: 'crepe', three: true,
  base: { chest: 122, waist: 122, hip: 128, length: 142, shoulder: 44, sleeve: 60, sleeveOpen: 40, hem: 196 }, grade: { chest: 5, waist: 5, hip: 5, length: 2, shoulder: 1.5, sleeve: 0.5, sleeveOpen: 1.5, hem: 6 },
  desc: m('Closed abaya with a straight fall and a hidden front zip.', 'عباية مقفولة بنزلة مستقيمة وسوستة مخفية من قدام.'), rev: 14, rate: 4.5, sold: 270, day: 14 });
P('satin-slip-skirt', 'layl', 'skirt', 'skirts', 'Satin Slip Skirt', 'جيبة ساتان', { dept: 'women', fit: 'regular', price: 1100, colors: ['black', 'burgundy', 'sand'], sizes: SZ.a4, fab: 'satin', three: false, threeWhy: 'qa',
  base: { waist: 72, hip: 102, length: 86, hem: 130 }, grade: { waist: 5, hip: 5, length: 1, hem: 5 }, wStretch: 6,
  desc: m('Bias-cut satin skirt that falls to the ankle.', 'جيبة ساتان بقصّة ورب بتنزل لحد الكعب.'), rev: 6, rate: 4.2, sold: 100, day: 8 });
P('shirt-dress', 'layl', 'dress', 'dresses', 'Shirt Dress', 'فستان قميص', { dept: 'women', fit: 'relaxed', price: 1650, colors: ['white', 'sky', 'olive'], sizes: SZ.a4, fab: 'poplin', three: false, threeWhy: 'queue', placket: true,
  base: { chest: 106, waist: 102, hip: 112, length: 114, shoulder: 41, sleeve: 59, sleeveOpen: 23, hem: 150 }, grade: { chest: 5, waist: 5, hip: 5, length: 1.5, shoulder: 1, sleeve: 0.5, sleeveOpen: 1, hem: 5 },
  desc: m('Poplin shirt dress with a removable belt.', 'فستان قميص بوبلين بحزام بيتشال.'), rev: 5, rate: 4.4, sold: 90, day: 19 });
P('coord-top', 'layl', 'shirt', 'shirts', 'Co-ord Top', 'توب الطقم', { dept: 'women', fit: 'relaxed', price: 900, colors: ['sand', 'rose'], sizes: SZ.a4, fab: 'satin', three: false, threeWhy: 'queue', measured: false,
  base: { chest: 110, length: 68, shoulder: 44, sleeve: 58, sleeveOpen: 26 }, grade: { chest: 5, length: 1.5, shoulder: 1.5, sleeve: 0.5, sleeveOpen: 1 },
  desc: m('Satin top from the matching set. Sample measurements are still being checked.', 'توب ساتان من الطقم. قياسات العيّنة لسه بتتراجع.'), rev: 0, rate: 0, sold: 20, day: 30, isNew: true });
P('coord-trousers', 'layl', 'wide', 'trousers', 'Co-ord Trousers', 'بنطلون الطقم', { dept: 'women', fit: 'relaxed', price: 1000, colors: ['sand', 'rose'], sizes: SZ.a4, fab: 'satin', three: false, threeWhy: 'queue',
  base: { waist: 72, hip: 108, rise: 32, inseam: 77, thigh: 72, legOpen: 60 }, grade: { waist: 5, hip: 5, rise: 0.5, inseam: 0.5, thigh: 2.5, legOpen: 2 }, wStretch: 10,
  desc: m('Wide satin trousers from the matching set.', 'بنطلون ساتان واسع من الطقم.'), rev: 0, rate: 0, sold: 25, day: 30, isNew: true });

// Sahel Supply
P('resort-shirt', 'sahel', 'shirt', 'shirts', 'Resort Shirt', 'قميص ريزورت', { dept: 'unisex', fit: 'relaxed', price: 760, colors: ['sky', 'mustard', 'white'], sizes: SZ.a4, fab: 'poplin', three: true, short: true,
  base: { chest: 116, length: 73, shoulder: 50, sleeve: 25, sleeveOpen: 40 }, grade: { chest: 5, length: 2, shoulder: 1.5, sleeve: 0.5, sleeveOpen: 1.5 },
  desc: m('Short-sleeve shirt with a boxy cut and a straight hem to wear untucked.', 'قميص نص كم بقصّة بوكسي وذيل مستقيم يتلبس برّه البنطلون.'), rev: 10, rate: 4.5, sold: 220, day: 18 });
P('swim-shorts', 'sahel', 'shorts', 'shorts', 'Swim Shorts', 'شورت مايوه', { dept: 'men', fit: 'regular', price: 590, colors: ['navy', 'teal', 'terracotta'], sizes: SZ.a4, fab: 'nylon', three: true,
  base: { waist: 76, hip: 108, rise: 28, inseam: 15, thigh: 68, legOpen: 62 }, grade: { waist: 5, hip: 5, rise: 0.5, inseam: 0.5, thigh: 2.5, legOpen: 2.5 }, wStretch: 16,
  desc: m('Quick-dry swim shorts with a mesh brief and a back pocket.', 'شورت مايوه سريع النشفان ببطانة شبك وجيب خلفي.'), rev: 15, rate: 4.4, sold: 380, day: 10 });
P('beach-tee', 'sahel', 'tee', 'tees', 'Beach Tee', 'تيشيرت بحر', { dept: 'unisex', fit: 'relaxed', price: 430, sale: 340, colors: ['white', 'sky', 'rose'], sizes: SZ.a4, fab: 'jersey', three: false, threeWhy: 'queue',
  base: { chest: 112, length: 70, shoulder: 50, sleeve: 22, sleeveOpen: 40 }, grade: { chest: 5, length: 2, shoulder: 1.5, sleeve: 0.5, sleeveOpen: 1.5 },
  desc: m('Light slub tee with a wider neck.', 'تيشيرت خفيف بياقة أوسع.'), rev: 9, rate: 4.1, sold: 240, day: 2 });
P('sundress', 'sahel', 'dress', 'dresses', 'Sundress', 'فستان صيفي', { dept: 'women', fit: 'regular', price: 1200, colors: ['mustard', 'white', 'rose'], sizes: SZ.a4, fab: 'poplin', three: true, sleeveless: true,
  base: { chest: 94, waist: 86, hip: 114, length: 112, shoulder: 34, sleeve: 0, sleeveOpen: 0, hem: 190 }, grade: { chest: 5, waist: 5, hip: 5, length: 1.5, shoulder: 1, sleeve: 0, sleeveOpen: 0, hem: 6 },
  desc: m('Sleeveless poplin dress with a fitted bodice and a full skirt.', 'فستان بوبلين من غير كم بصدر مظبوط وجيبة واسعة.'), rev: 8, rate: 4.6, sold: 170, day: 24, isNew: true });
P('beach-trousers', 'sahel', 'trousers', 'trousers', 'Beach Trousers', 'بنطلون بحر', { dept: 'unisex', fit: 'relaxed', price: 880, colors: ['white', 'sand'], sizes: SZ.a4, fab: 'linen', three: false, threeWhy: 'queue',
  base: { waist: 76, hip: 110, rise: 30, inseam: 76, thigh: 68, legOpen: 46 }, grade: { waist: 5, hip: 5, rise: 0.5, inseam: 0.5, thigh: 2.5, legOpen: 1 }, wStretch: 14,
  desc: m('Loose drawstring trousers for after the beach.', 'بنطلون واسع برباط لبعد البحر.'), rev: 4, rate: 4.0, sold: 100, day: 6 });
P('bucket-hat', 'sahel', 'hat', 'accessories', 'Bucket Hat', 'باكيت هات', { dept: 'unisex', fit: 'regular', price: 300, colors: ['sand', 'navy', 'white'], sizes: SZ.one, fab: 'twill', three: false, threeWhy: 'na', policy: 'exchange',
  base: { circumference: 58 }, grade: {}, desc: m('Washed twill bucket hat with a stitched brim.', 'باكيت هات تويل مغسول بحافة متخيّطة.'), rev: 3, rate: 4.3, sold: 160, day: 5 });

// One retired style, kept so its old link still lands somewhere useful (utility state: archived item).
P('ahwa-tee-2025', 'kioskclub', 'tee', 'tees', 'Ahwa Tee 2025', 'تيشيرت القهوة 2025', { dept: 'unisex', fit: 'regular', price: 480, colors: ['white'], sizes: SZ.a4, fab: 'jersey', three: false, threeWhy: 'na', archived: true, print: 'cup',
  base: { chest: 106, length: 71, shoulder: 47, sleeve: 22, sleeveOpen: 37 }, grade: { chest: 5, length: 2, shoulder: 1.5, sleeve: 0.5, sleeveOpen: 1.5 },
  desc: m('Last year\'s print. Retired.', 'طبعة السنة اللي فاتت. اتوقفت.'), rev: 0, rate: 0, sold: 0, day: -300 });
//__TAIL__

const brandById = Object.fromEntries(BRANDS.map((b) => [b.id, b]));
const catById = Object.fromEntries(CATEGORIES.map((c) => [c.id, c]));

function seededStock(sku) {
  const r = rng(hash(sku));
  const x = r();
  if (x < 0.13) return 0;
  if (x < 0.22) return 1;
  if (x < 0.32) return 2;
  return 3 + Math.floor(r() * 7);
}

export const PRODUCTS = defs.map((d) => {
  const brand = brandById[d.brand];
  const baseIdx = d.sizes.length === 1 ? 0 : 1;
  const styleCode = d.slug.split('-').map((w) => w[0]).join('').toUpperCase().slice(0, 4) + String((hash(d.slug) % 90) + 10);
  const variants = [];
  for (const c of d.colors) {
    for (let i = 0; i < d.sizes.length; i++) {
      const size = d.sizes[i];
      const sku = `${brand.code}-${styleCode}-${c.toUpperCase().slice(0, 3)}-${size}`;
      const meas = {};
      for (const [k, v] of Object.entries(d.base)) meas[k] = Math.round((v + (d.grade[k] || 0) * (i - baseIdx)) * 10) / 10;
      let qty = d.stock && d.stock[c] && d.stock[c][size] != null ? d.stock[c][size] : seededStock(sku);
      if (d.soldOut || d.archived) qty = 0;
      variants.push({ sku, barcode: String(6220000000000 + (hash(sku) % 999999999)), color: c, size, sizeIdx: i, meas, baseQty: qty });
    }
  }
  const fab = FAB[d.fab];
  return {
    ...d, brandObj: brand, catObj: catById[d.cat], styleCode, baseIdx, variants,
    priceP: d.price * 100, saleP: d.sale ? d.sale * 100 : null,
    layer: LAYER[d.type] || null, measured: d.measured !== false,
    material: fab.mat, care: fab.care, stretch: fab.stretch, wStretch: d.wStretch || 0,
    policy: d.policy || 'standard',
  };
});
const bySlug = Object.fromEntries(PRODUCTS.map((p) => [p.slug, p]));
const bySku = {};
PRODUCTS.forEach((p) => p.variants.forEach((v) => { bySku[v.sku] = { product: p, variant: v }; }));
export const getProduct = (slug) => bySlug[slug] || null;
export const getVariant = (sku) => bySku[sku] || null;
export const getBrand = (id) => brandById[id] || null;
export const getCategory = (id) => catById[id] || null;
export const liveProducts = () => PRODUCTS.filter((p) => !p.archived);
export const curPrice = (p) => p.saleP ?? p.priceP;
export const sizeLabel = (s, lang) => (s === 'OS' ? (lang === 'ar' ? 'مقاس واحد' : 'One size') : s);

/* ---------------- reviews (example content, shown as "verified" only to demonstrate the layout) ---------------- */
const RV = [
  { l: 'en', x: 'Fabric is heavier than I expected, in a good way.', fit: 'true' },
  { l: 'en', x: 'Matches the size table. I measured a piece I already own first.', fit: 'true' },
  { l: 'en', x: 'Color is the same as the photos.', fit: 'true' },
  { l: 'en', x: 'Washed twice, no shrinking so far. Stitching is clean.', fit: 'true' },
  { l: 'en', x: 'Went one size up for a looser fit and it worked.', fit: 'small' },
  { l: 'en', x: 'Sleeves are a little long on me.', fit: 'large' },
  { l: 'en', x: 'Good piece. I wish it came in more colors.', fit: 'true' },
  { l: 'en', x: 'Runs a bit roomy. I would take my usual size, not bigger.', fit: 'large' },
  { l: 'ar', x: 'الخامة تقيلة وحلوة، والمقاس زي الجدول بالظبط.', fit: 'true' },
  { l: 'ar', x: 'اللون زي الصور.', fit: 'true' },
  { l: 'ar', x: 'اتغسل مرتين وما كشّش.', fit: 'true' },
  { l: 'ar', x: 'أخدت مقاس أكبر عشان بحب اللبس الواسع وطلع مظبوط.', fit: 'small' },
  { l: 'ar', x: 'الكم طويل شوية عليّ.', fit: 'large' },
  { l: 'ar', x: 'الخياطة نضيفة والتقفيل مظبوط.', fit: 'true' },
  { l: 'ar', x: 'حلو بس نفسي في ألوان أكتر.', fit: 'true' },
  { l: 'ar', x: 'واسع سنة، خد مقاسك العادي.', fit: 'large' },
];
const WHO = ['Salma H.', 'Omar K.', 'Nour A.', 'Youssef M.', 'Farida S.', 'Karim T.', 'Malak R.', 'Hana E.', 'Ziad F.', 'Laila B.', 'Mariam G.', 'Adham W.'];
export const REVIEW_MIN = 5; // proposed display threshold from the blueprint (section 04)
const rvCache = {};
export function reviewsFor(p) {
  if (rvCache[p.slug]) return rvCache[p.slug];
  const r = rng(hash('rv' + p.slug));
  const out = [];
  for (let i = 0; i < p.rev; i++) {
    const tpl = RV[Math.floor(r() * RV.length)];
    let stars = Math.round(p.rate + (r() - 0.5) * 1.6);
    stars = Math.max(2, Math.min(5, stars));
    const v = p.variants[Math.floor(r() * p.variants.length)];
    out.push({ who: WHO[Math.floor(r() * WHO.length)], stars, text: tpl.x, lang: tpl.l, fit: tpl.fit, size: v.size, color: v.color, daysAgo: 3 + Math.floor(r() * 80) });
  }
  rvCache[p.slug] = out.sort((a, b) => a.daysAgo - b.daysAgo);
  return rvCache[p.slug];
}
export function ratingOf(p) {
  if (p.rev < REVIEW_MIN) return null;
  const list = reviewsFor(p);
  const avg = list.reduce((s, x) => s + x.stars, 0) / list.length;
  const fit = { small: 0, true: 0, large: 0 };
  list.forEach((x) => { fit[x.fit]++; });
  return { avg: Math.round(avg * 10) / 10, n: list.length, fit };
}
const brCache = {};
export function brandRating(brandId) {
  if (brandId in brCache) return brCache[brandId];
  let sum = 0, n = 0;
  liveProducts().filter((p) => p.brand === brandId).forEach((p) => { reviewsFor(p).forEach((x) => { sum += x.stars; n++; }); });
  brCache[brandId] = n < REVIEW_MIN ? null : { avg: Math.round((sum / n) * 10) / 10, n };
  return brCache[brandId];
}

/* ---------------- looks and creators (fictional) ---------------- */
export const CREATORS = {
  salma: { n: m('Salma H.', 'سلمى ح.'), bio: m('Stylist. Shoots most of her looks around Korba.', 'ستايلست. بتصوّر أغلب لوكاتها حوالين الكوربة.') },
  omar: { n: m('Omar K.', 'عمر ك.'), bio: m('Menswear writer who only buys things he can re-wear three ways.', 'بيكتب عن اللبس الرجالي وما بيشتريش غير اللي يتلبس بتلات طرق.') },
  nour: { n: m('Nour A.', 'نور ع.'), bio: m('Modest fashion creator. Layers first, color second.', 'صانعة محتوى موضة محتشمة. الطبقات الأول وبعدين الألوان.') },
};
export const LOOKS = [
  { slug: 'east-side-weekend', creator: 'salma', tone: '#c9b99a', n: m('East Side Weekend', 'ويك إند شرق القاهرة'), paid: true, hero: true,
    note: m('Three pieces from one workshop. The off-white tee keeps the contrast high under the black jacket, and the olive cargo stops it from looking like a uniform.', 'تلات قطع من ورشة واحدة. التيشيرت الأوف وايت بيعلّي الكونتراست تحت الجاكيت الأسود، والكارجو الزيتي بيكسر شكل اليونيفورم.'),
    pieces: [{ slug: 'box-tee', color: 'offwhite' }, { slug: 'utility-cargo', color: 'olive' }, { slug: 'coach-jacket', color: 'black' }], preset: 'm' },
  { slug: 'linen-hours', creator: 'salma', tone: '#b9c4b0', n: m('Linen Hours', 'ساعات الكتان'), paid: false,
    note: m('White on sand reads calm and lets the navy tote do the talking. Roll the sleeves twice.', 'الأبيض على الرملي هادي وبيسيب الشنطة الكحلي تتكلم. اتني الكم مرتين.'),
    pieces: [{ slug: 'linen-shirt', color: 'white' }, { slug: 'linen-wide-leg', color: 'sand' }, { slug: 'beach-tote', color: 'navy' }], preset: 'f' },
  { slug: 'office-to-ahwa', creator: 'omar', tone: '#aab6c6', n: m('Office to Ahwa', 'من الشغل للقهوة'), paid: true,
    note: m('The overshirt replaces a blazer. Sky blue under camel is a warm and cool pair that many people find easy to wear.', 'الأوفر شيرت بدل البليزر. السماوي تحت الجملي تركيبة دافي وبارد ناس كتير بتلاقيها سهلة في اللبس.'),
    pieces: [{ slug: 'oxford-shirt', color: 'sky' }, { slug: 'pleated-trousers', color: 'charcoal' }, { slug: 'twill-overshirt', color: 'camel' }], preset: 'm' },
  { slug: 'evening-layers', creator: 'nour', tone: '#c7a9a4', n: m('Evening Layers', 'طبقات المسا'), paid: false,
    note: m('A burgundy dress under an open black abaya. One deep color, one neutral, full length on both.', 'فستان نبيتي تحت عباية سودا مفتوحة. لون غامق واحد ولون محايد واحد، والاتنين طوال.'),
    pieces: [{ slug: 'crepe-maxi', color: 'burgundy' }, { slug: 'open-abaya', color: 'black' }], preset: 'f' },
  { slug: 'campus-heavy', creator: 'omar', tone: '#bdb7ad', n: m('Campus Heavy', 'هيفي للجامعة'), paid: false,
    note: m('A heavy sand hoodie over grey joggers. Tonal, warm and hard to get wrong.', 'هودي رملي تقيل على جوجر رمادي. درجات قريبة ودافية وصعب تغلط فيها.'),
    pieces: [{ slug: 'heavy-hoodie', color: 'sand' }, { slug: 'terry-jogger', color: 'grey' }, { slug: 'kiosk-cap', color: 'black' }], preset: 'm' },
  { slug: 'sahel-days', creator: 'nour', tone: '#e2c98f', n: m('Sahel Days', 'أيام الساحل'), paid: true,
    note: m('The kimono adds coverage over a sleeveless dress without adding heat.', 'الكيمونو بيزوّد التغطية فوق الفستان اللي من غير كم من غير ما يزوّد الحر.'),
    pieces: [{ slug: 'sundress', color: 'mustard' }, { slug: 'linen-kimono', color: 'white' }, { slug: 'bucket-hat', color: 'sand' }], preset: 'f' },
];
export const getLook = (slug) => LOOKS.find((l) => l.slug === slug) || null;

/* ---------------- service area and delivery (EXAMPLE values: owned by the FC and delivery partner) ---------------- */
export const DISTRICTS = [
  { id: 'new-cairo-5', gov: 'cairo', zone: 'east', n: m('New Cairo, Fifth Settlement', 'القاهرة الجديدة، التجمع الخامس') },
  { id: 'new-cairo-1', gov: 'cairo', zone: 'east', n: m('New Cairo, First Settlement', 'القاهرة الجديدة، التجمع الأول') },
  { id: 'rehab', gov: 'cairo', zone: 'east', n: m('Al Rehab', 'الرحاب') },
  { id: 'madinaty', gov: 'cairo', zone: 'east', n: m('Madinaty', 'مدينتي') },
  { id: 'nasr-city', gov: 'cairo', zone: 'east', n: m('Nasr City', 'مدينة نصر') },
  { id: 'heliopolis', gov: 'cairo', zone: 'east', n: m('Heliopolis', 'مصر الجديدة') },
  { id: 'maadi', gov: 'cairo', zone: null, n: m('Maadi', 'المعادي') },
  { id: 'zamalek', gov: 'cairo', zone: null, n: m('Zamalek', 'الزمالك') },
  { id: 'dokki', gov: 'giza', zone: null, n: m('Dokki and Mohandessin', 'الدقي والمهندسين') },
  { id: 'zayed', gov: 'giza', zone: null, n: m('Sheikh Zayed', 'الشيخ زايد') },
  { id: 'october', gov: 'giza', zone: null, n: m('6th of October', '6 أكتوبر') },
  { id: 'alexandria', gov: 'alex', zone: null, n: m('Alexandria', 'الإسكندرية') },
];
export const GOVS = [{ id: 'cairo', n: m('Cairo', 'القاهرة') }, { id: 'giza', n: m('Giza', 'الجيزة') }, { id: 'alex', n: m('Alexandria', 'الإسكندرية') }];
export const getDistrict = (id) => DISTRICTS.find((d) => d.id === id) || null;

export const CONFIG = {
  version: 'example-config-0.4',
  delivery: {
    zones: { east: { n: m('East Cairo example zone', 'منطقة شرق القاهرة (مثال)'), feeP: 6000 } },
    windows: [{ id: 'w1', from: '10:00', to: '14:00' }, { id: 'w2', from: '14:00', to: '18:00' }, { id: 'w3', from: '18:00', to: '22:00' }],
    cutoffHour: 12, // same-day orders stop at this hour, Cairo time (example)
    days: 4,
  },
  cod: { limitP: 600000, feeP: 0 },
  holdMinutes: 10,
  returns: { days: 14, defectDays: 30 },
  promos: {
    PREVIEW10: { type: 'pct', value: 10, funded: 'platform', n: m('10% off, example platform-funded code', 'خصم 10%، كود مثال على حساب المنصة') },
    WELCOME160: { type: 'fixed', valueP: 16000, minP: 100000, funded: 'platform', n: m('EGP 160 off orders over EGP 1,000, example', 'خصم 160 ج.م على الطلبات فوق 1,000 ج.م، مثال') },
  },
  support: {
    hours: m('Example hours: Saturday to Thursday, 10:00 to 22:00 Cairo time', 'مواعيد كمثال: من السبت للخميس، 10 الصبح لـ10 بالليل بتوقيت القاهرة'),
    reply: m('Example target: first reply within 2 working hours', 'هدف كمثال: أول رد خلال ساعتين عمل'),
  },
};
