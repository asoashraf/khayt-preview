// fit.js : size guidance. It compares the measurements a shopper typed with the measured garment
// and a fit preference. It never reads the avatar's appearance (skin, hair, weight slider, presets).
// The numbers below are an EXAMPLE rule set: the real one is owned by merchandising and versioned.
import { addStrings, t, nf } from './core.js';
import { available, findVariant } from './shop.js';

export const FIT_RULES = {
  version: 'example-fit-rules-0.3',
  topEase: { fitted: [2, 8], regular: [6, 14], relaxed: [12, 24], oversized: [20, 36] },
  outerExtra: 4,
  hipEase: { regular: [4, 12], relaxed: [8, 22], oversized: [10, 26] },
  minTopWoven: 4, minHip: 2, between: 2.5,
};

addStrings({
  'fit.need': ['Add your {what} to get a size suggestion.', 'ضيف {what} عشان نرشّح لك مقاس.'],
  'fit.nodata': ['We don’t have enough measurements to suggest a size for this item.', 'ما عندناش قياسات كفاية عشان نرشّح لك مقاس في القطعة دي.'],
  'fit.onesize': ['This item comes in one size. Check its measurements below.', 'القطعة دي مقاس واحد. راجع قياساتها تحت.'],
  'fit.ok': ['Suggested size: {size}', 'المقاس المقترح: {size}'],
  'fit.between': ['You are between {a} and {b}', 'إنت بين {a} و{b}'],
  'fit.between.chest': ['{a} sits closer at the chest ({ea} cm of room). {b} gives more room ({eb} cm).', '{a} أقرب للجسم عند الصدر (فرق {ea} سم). {b} أوسع (فرق {eb} سم).'],
  'fit.between.hip': ['{a} sits closer at the hips ({ea} cm of room). {b} gives more room ({eb} cm).', '{a} أقرب للجسم عند الأرداف (فرق {ea} سم). {b} أوسع (فرق {eb} سم).'],
  'fit.why.chest': ['{size} leaves about {n} cm of room at the chest. This style is cut {fit}.', '{size} بيسيب حوالي {n} سم زيادة عند الصدر. القصّة دي {fit}.'],
  'fit.why.hip': ['{size} leaves about {n} cm of room at the hips.', '{size} بيسيب حوالي {n} سم زيادة عند الأرداف.'],
  'fit.why.waist.loose': ['The waist is about {n} cm bigger than yours.', 'الوسط أكبر من وسطك بحوالي {n} سم.'],
  'fit.why.waist.elastic': ['The waistband stretches to fit your waist.', 'أستك الوسط بيتمط على مقاس وسطك.'],
  'fit.why.waist.close': ['The waist sits close to your measurement.', 'الوسط قريب من قياسك.'],
  'fit.none.big': ['Your measurements are above the largest size we have measured for this item.', 'قياساتك أكبر من أكبر مقاس اتقاس عندنا في القطعة دي.'],
  'fit.none.gen': ['None of the measured sizes matches these measurements well. Check the table below.', 'مفيش مقاس من المقاسات المتقاسة مناسب للقياسات دي. راجع الجدول تحت.'],
  'fit.oos': ['{size} is out of stock in this color. We won’t suggest another size just because it is available.', '{size} مش متوفر في اللون ده. مش هنرشّح مقاس تاني لمجرد إنه موجود.'],
  'fit.loose': ['Even the smallest size will be looser than designed.', 'حتى أصغر مقاس هيبقى أوسع من القصّة المقصودة.'],
  'fit.pref.closer': ['Closer fit', 'أقرب للجسم'], 'fit.pref.designed': ['As designed', 'زي التصميم'], 'fit.pref.roomier': ['Roomier', 'أوسع'],
  'fit.m.chest': ['chest', 'قياس الصدر'], 'fit.m.waist': ['waist', 'قياس الوسط'], 'fit.m.hips': ['hips', 'قياس الأرداف'], 'fit.m.height': ['height', 'الطول'],
  'fit.cut.fitted': ['close to the body', 'قريبة من الجسم'], 'fit.cut.regular': ['regular', 'عادية'], 'fit.cut.relaxed': ['relaxed', 'مريحة'], 'fit.cut.oversized': ['oversized', 'أوفرسايز'],
  'fit.rules': ['Rule set {v}. Guidance, not a guarantee.', 'نسخة القواعد {v}. ده ترشيح مش ضمان.'],
});

const target = ([lo, hi], pref) => lo + (hi - lo) * (pref === 'closer' ? 0.2 : pref === 'roomier' ? 0.8 : 0.5);
export function neededKeys(p) {
  if (!p.layer) return [];
  if (p.layer === 'top' || p.layer === 'outer') return ['chest'];
  if (p.layer === 'bottom') return ['waist', 'hips'];
  return ['chest', 'waist', 'hips'];
}
// Evaluate one size against typed body measurements. Returns eases in cm and whether it is wearable.
export function evalSize(p, v, body, pref = 'designed') {
  const g = v.meas, out = { size: v.size, sizeIdx: v.sizeIdx, ok: true, score: 0, ease: {} };
  const band = (kind) => {
    if (kind === 'chest') { const b = FIT_RULES.topEase[p.fit] || FIT_RULES.topEase.regular; return p.layer === 'outer' ? [b[0] + FIT_RULES.outerExtra, b[1] + FIT_RULES.outerExtra] : b; }
    return FIT_RULES.hipEase[p.fit] || FIT_RULES.hipEase.regular;
  };
  if (g.chest != null && body.chest != null && p.layer !== 'bottom') {
    const e = g.chest - body.chest; out.ease.chest = e;
    const min = p.stretch > 0 ? -p.stretch + 1 : FIT_RULES.minTopWoven;
    if (e < min) out.ok = false;
    out.score += Math.abs(e - target(band('chest'), pref));
    out.band = band('chest');
  }
  if (g.waist != null && body.waist != null) {
    const e = g.waist - body.waist; out.ease.waist = e;
    const st = p.wStretch || p.stretch || 0;
    if (p.layer === 'onepiece') { if (e + st < 2) out.ok = false; out.score += e < 4 ? (4 - e) * 0.5 : 0; }
    else { if (e + st < 0) out.ok = false; out.score += e >= 0 ? Math.abs(e - (st ? 0 : 2)) : Math.abs(e) * 0.35; }
  }
  if (g.hip != null && body.hips != null) {
    const e = g.hip - body.hips; out.ease.hip = e;
    if (e + (p.stretch || 0) < FIT_RULES.minHip) out.ok = false;
    out.score += Math.abs(e - target(band('hip'), pref)) * (p.layer === 'onepiece' ? 0.3 : 0.6);
  }
  return out;
}
export function recommend(p, body, pref = 'designed', color = null) {
  const sizes = [...new Map(p.variants.map((v) => [v.size, v])).values()];
  if (!p.layer || sizes.length === 1) return { status: 'onesize' };
  if (!p.measured) return { status: 'nodata' };
  const need = neededKeys(p).filter((k) => !body || body[k] == null);
  if (need.length) return { status: 'need', need };
  const rows = sizes.map((v) => evalSize(p, v, body, pref));
  const okRows = rows.filter((r) => r.ok).sort((a, b) => a.score - b.score);
  const main = p.layer === 'bottom' ? 'hip' : 'chest';
  if (!okRows.length) {
    const last = rows[rows.length - 1];
    return { status: 'none', rows, reason: last.ease[main] != null && last.ease[main] < 0 ? 'big' : 'gen' };
  }
  const best = okRows[0];
  const near = okRows.find((r) => r !== best && Math.abs(r.sizeIdx - best.sizeIdx) === 1 && r.score - best.score <= FIT_RULES.between);
  const stockOf = (size) => (color ? available((findVariant(p, color, size) || {}).sku) : null);
  const res = { rows, size: best.size, best, main, inStock: color ? stockOf(best.size) > 0 : null };
  if (near) {
    const [a, b] = best.sizeIdx < near.sizeIdx ? [best, near] : [near, best];
    return { ...res, status: 'between', a, b, altInStock: color ? stockOf(near.size) > 0 : null };
  }
  res.loose = best.band && best.ease.chest > best.band[1] + 8 && best.sizeIdx === 0;
  return { ...res, status: 'ok' };
}
const r0 = (n) => nf(Math.round(n));
// Plain-language lines for a recommendation, in the current language.
export function explain(p, rec) {
  if (rec.status === 'onesize') return { head: '', lines: [t('fit.onesize')] };
  if (rec.status === 'nodata') return { head: '', lines: [t('fit.nodata')] };
  if (rec.status === 'need') return { head: '', lines: [t('fit.need', { what: rec.need.map((k) => t('fit.m.' + k)).join(lang2()) })] };
  if (rec.status === 'none') return { head: '', lines: [t(rec.reason === 'big' ? 'fit.none.big' : 'fit.none.gen')] };
  const lines = [];
  if (rec.status === 'between') {
    lines.push(t(rec.main === 'hip' ? 'fit.between.hip' : 'fit.between.chest', { a: rec.a.size, b: rec.b.size, ea: r0(rec.a.ease[rec.main]), eb: r0(rec.b.ease[rec.main]) }));
  } else {
    if (rec.best.ease.chest != null) lines.push(t('fit.why.chest', { size: rec.size, n: r0(rec.best.ease.chest), fit: t('fit.cut.' + p.fit) }));
    if (rec.best.ease.hip != null && p.layer !== 'top' && p.layer !== 'outer') lines.push(t('fit.why.hip', { size: rec.size, n: r0(rec.best.ease.hip) }));
  }
  const w = rec.best.ease.waist;
  if (w != null && p.layer === 'bottom') lines.push(w < 0 ? t('fit.why.waist.elastic') : w > 3 ? t('fit.why.waist.loose', { n: r0(w) }) : t('fit.why.waist.close'));
  if (rec.loose) lines.push(t('fit.loose'));
  if (rec.inStock === false) lines.push(t('fit.oos', { size: rec.size }));
  return { head: rec.status === 'between' ? t('fit.between', { a: rec.a.size, b: rec.b.size }) : t('fit.ok', { size: rec.size }), lines };
}
const lang2 = () => (document.documentElement.lang === 'ar' ? ' و' : ' and ');
