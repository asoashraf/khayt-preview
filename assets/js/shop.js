// shop.js : the "pretend backend" of the preview. Everything a real server would own
// (stock, quotes, orders, payments, returns) is simulated here and kept in this browser only.
// Function names follow the integration shapes in blueprint section 11 where that helps.
import { store, uid, hash } from './core.js';
import { getVariant, getProduct, curPrice, CONFIG, getDistrict, PRODUCTS } from './data.js';

/* ---------------- business time (Africa/Cairo) ---------------- */
export function cairoNow() {
  const parts = new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Cairo', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', hour12: false }).formatToParts(new Date());
  const g = (k) => parts.find((p) => p.type === k).value;
  return { iso: `${g('year')}-${g('month')}-${g('day')}`, hour: parseInt(g('hour'), 10) % 24 };
}
export function addDays(iso, n) {
  const d = new Date(iso + 'T12:00:00Z');
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

/* ---------------- inventory: read model of the FC stock ledger ---------------- */
// available to promise = FC sellable units - units allocated to orders - active swap holds.
const ledger = () => store.get('ledger', {});
export function available(sku) {
  const v = getVariant(sku);
  if (!v) return 0;
  const e = ledger()[sku] || {};
  return Math.max(0, v.variant.baseQty - (e.alloc || 0) - (e.hold || 0) + (e.restock || 0));
}
export function stockRow(sku) {
  const v = getVariant(sku);
  const e = ledger()[sku] || {};
  return { onHand: v.variant.baseQty + (e.restock || 0) - (e.shipped || 0), alloc: e.alloc || 0, hold: e.hold || 0, quarantine: e.quar || 0, damaged: e.dmg || 0, available: available(sku) };
}
function move(sku, field, delta, reason, ref) {
  const l = ledger();
  l[sku] = l[sku] || {};
  l[sku][field] = (l[sku][field] || 0) + delta;
  store.set('ledger', l);
  const mv = store.get('movements', []);
  mv.unshift({ at: Date.now(), sku, field, delta, reason, ref });
  store.set('movements', mv.slice(0, 150));
}
export const productAvailable = (p) => p.variants.reduce((s, v) => s + available(v.sku), 0);
export const colorAvailable = (p, color) => p.variants.filter((v) => v.color === color).reduce((s, v) => s + available(v.sku), 0);
export const findVariant = (p, color, size) => p.variants.find((v) => v.color === color && v.size === size) || null;

/* ---------------- bag ---------------- */
export const MAX_QTY = 5;
export const bagRaw = () => store.get('bag', []);
export const bagCount = () => bagRaw().reduce((s, l) => s + l.qty, 0);
export function bagLines() {
  return bagRaw().map((l) => {
    const hit = getVariant(l.sku);
    if (!hit) return null;
    const { product, variant } = hit;
    const avail = available(l.sku);
    const unitP = curPrice(product);
    return { sku: l.sku, qty: l.qty, product, variant, unitP, lineP: unitP * l.qty, avail, ok: avail >= l.qty && !product.archived, wasP: l.priceP };
  }).filter(Boolean);
}
// A bag line is not a reservation. Stock is rechecked here and again when the order is placed.
export function addToBag(sku, qty = 1) {
  const hit = getVariant(sku);
  if (!hit) return { ok: false, reason: 'unknown' };
  const avail = available(sku);
  if (avail <= 0) return { ok: false, reason: 'soldout' };
  const bag = bagRaw();
  const line = bag.find((l) => l.sku === sku);
  const have = line ? line.qty : 0;
  const cap = Math.min(avail, MAX_QTY);
  if (have >= cap) return { ok: false, reason: 'cap', cap };
  const add = Math.min(qty, cap - have);
  if (line) line.qty += add; else bag.push({ sku, qty: add, priceP: curPrice(hit.product), at: Date.now() });
  store.set('bag', bag);
  return { ok: true, added: add, capped: add < qty };
}
export function setQty(sku, qty) {
  const bag = bagRaw();
  const line = bag.find((l) => l.sku === sku);
  if (!line) return;
  line.qty = Math.max(1, Math.min(qty, MAX_QTY, Math.max(1, available(sku))));
  store.set('bag', bag);
}
export function removeLine(sku) {
  const bag = bagRaw();
  const i = bag.findIndex((l) => l.sku === sku);
  if (i < 0) return null;
  const [gone] = bag.splice(i, 1);
  store.set('bag', bag);
  return { line: gone, index: i };
}
export function restoreLine(removed) {
  if (!removed) return;
  const bag = bagRaw();
  if (bag.find((l) => l.sku === removed.line.sku)) return; // never add the same variant twice on retry
  bag.splice(Math.min(removed.index, bag.length), 0, removed.line);
  store.set('bag', bag);
}
export function swapLine(oldSku, newSku) {
  const bag = bagRaw();
  const i = bag.findIndex((l) => l.sku === oldSku);
  if (i < 0 || oldSku === newSku) return;
  const existing = bag.find((l) => l.sku === newSku);
  if (existing) { existing.qty = Math.min(MAX_QTY, existing.qty + bag[i].qty); bag.splice(i, 1); }
  else bag[i] = { ...bag[i], sku: newSku, priceP: curPrice(getVariant(newSku).product) };
  store.set('bag', bag);
}

/* ---------------- district and coverage ---------------- */
export const districtId = () => store.get('district', null);
export const district = () => getDistrict(districtId());
export const isCovered = (id = districtId()) => { const d = getDistrict(id); return !!(d && d.zone); };

/* ---------------- price quote ---------------- */
// Proportional allocation that hands out every piastre (largest remainder), so line shares always add up.
export function allocate(total, weights) {
  const sum = weights.reduce((a, b) => a + b, 0);
  if (!sum || !total) return weights.map(() => 0);
  const exact = weights.map((w) => (total * w) / sum);
  const out = exact.map(Math.floor);
  let left = total - out.reduce((a, b) => a + b, 0);
  const order = exact.map((x, i) => [x - Math.floor(x), i]).sort((a, b) => b[0] - a[0] || a[1] - b[1]);
  for (let k = 0; left > 0; k++, left--) out[order[k % order.length][1]]++;
  return out;
}
export function checkPromo(code, subtotalP) {
  if (!code) return { code: '', valid: false, reason: null, discountP: 0 };
  const c = String(code).trim().toUpperCase();
  const p = CONFIG.promos[c];
  if (!p) return { code: c, valid: false, reason: 'unknown', discountP: 0 };
  if (p.minP && subtotalP < p.minP) return { code: c, valid: false, reason: 'min', minP: p.minP, discountP: 0 };
  const discountP = p.type === 'pct' ? Math.round((subtotalP * p.value) / 100) : Math.min(p.valueP, subtotalP);
  return { code: c, valid: true, discountP, promo: p };
}
export function quote(lines = bagLines().filter((l) => l.ok), promoCode = store.get('promo', ''), distId = districtId()) {
  const subtotalP = lines.reduce((s, l) => s + l.lineP, 0);
  const promo = checkPromo(promoCode, subtotalP);
  const shares = allocate(promo.discountP, lines.map((l) => l.lineP));
  const d = getDistrict(distId);
  const covered = !!(d && d.zone);
  const deliveryP = covered && lines.length ? CONFIG.delivery.zones[d.zone].feeP : null;
  const totalP = subtotalP - promo.discountP + (deliveryP || 0);
  return { lines, subtotalP, promo, shares, discountP: promo.discountP, deliveryP, covered, districtKnown: !!d, totalP, version: CONFIG.version };
}

/* ---------------- delivery quote (EXAMPLE rules standing in for the delivery owner's service) ---------------- */
export function deliveryQuote(distId = districtId()) {
  const d = getDistrict(distId);
  if (!d) return { known: false, covered: false, windows: [] };
  if (!d.zone) return { known: true, covered: false, windows: [], district: d };
  const now = cairoNow();
  const forcedFull = store.get('fullSlots', []);
  const windows = [];
  const start = now.hour < CONFIG.delivery.cutoffHour ? 0 : 1;
  for (let i = start; i < start + CONFIG.delivery.days; i++) {
    const day = addDays(now.iso, i);
    for (const w of CONFIG.delivery.windows) {
      const id = `${day}|${w.id}`;
      let state = 'open';
      if (i === 0 && parseInt(w.from, 10) <= now.hour + 3) state = 'closed';
      else if (hash(id) % 5 === 0 || forcedFull.includes(id)) state = 'full';
      windows.push({ id, day, from: w.from, to: w.to, state });
    }
  }
  return { known: true, covered: true, district: d, zone: d.zone, feeP: CONFIG.delivery.zones[d.zone].feeP, windows, quoteId: 'Q-' + (hash(d.id + now.iso) % 100000), expiresMin: 15 };
}
export const parseWindow = (id) => { const [day, w] = String(id).split('|'); const def = CONFIG.delivery.windows.find((x) => x.id === w); return def ? { id, day, from: def.from, to: def.to } : null; };
export function markSlotFull(id) { const f = store.get('fullSlots', []); if (!f.includes(id)) { f.push(id); store.set('fullSlots', f); } }

/* ---------------- orders ---------------- */
export const orders = () => store.get('orders', []);
export const getOrder = (token) => orders().find((o) => o.token === token) || null;
function saveOrder(o) {
  const all = orders();
  const i = all.findIndex((x) => x.token === o.token);
  if (i >= 0) all[i] = o; else all.unshift(o);
  store.set('orders', all);
  return o;
}
function ev(o, code, by = 'system', extra) { o.events.push({ at: Date.now(), code, by, ...(extra || {}) }); }

// One attempt key per submission: a double click or a refresh returns the same order instead of a second one.
export function placeOrder({ contact, address, windowId, payment, attemptKey, lang }) {
  const dup = orders().find((o) => o.attemptKey === attemptKey);
  if (dup) return { ok: true, order: dup, duplicate: true };
  const q = quote(bagLines(), store.get('promo', ''), address.district);
  const lines = bagLines();
  if (!lines.length) return { ok: false, reason: 'empty' };
  const short = lines.filter((l) => available(l.sku) < l.qty);
  if (short.length) return { ok: false, reason: 'stock', skus: short.map((l) => l.sku) };
  if (!q.covered) return { ok: false, reason: 'coverage' };
  const dq = deliveryQuote(address.district);
  const win = dq.windows.find((w) => w.id === windowId);
  if (!win || win.state !== 'open') return { ok: false, reason: 'slot' };
  if (payment === 'cod' && q.totalP > CONFIG.cod.limitP) return { ok: false, reason: 'codlimit' };
  const order = {
    token: uid(22), ref: 'KH-' + String(10000 + (hash(attemptKey) % 89999)), attemptKey, createdAt: Date.now(), lang,
    contact, address, window: { id: win.id, day: win.day, from: win.from, to: win.to },
    lines: lines.map((l, i) => ({
      sku: l.sku, slug: l.product.slug, brand: l.product.brand, color: l.variant.color, size: l.variant.size,
      qty: l.qty, unitP: l.unitP, discP: q.shares[i], returnedQty: 0,
    })),
    subtotalP: q.subtotalP, discountP: q.discountP, promo: q.promo.valid ? q.promo.code : null, deliveryP: q.deliveryP, totalP: q.totalP,
    configVersion: CONFIG.version,
    payment: { method: payment, status: payment === 'cod' ? 'cod_due' : 'pending', refundedP: 0 },
    state: payment === 'cod' ? 'confirmed' : 'payment_pending', events: [], returns: [], cases: [],
  };
  lines.forEach((l) => move(l.sku, 'alloc', l.qty, 'order_hold', order.ref));
  ev(order, payment === 'cod' ? 'order_accepted' : 'payment_started');
  saveOrder(order);
  if (payment === 'cod') { store.set('bag', []); store.del('promo'); }
  return { ok: true, order };
}
// Stand-in for the payment provider's server notification. A browser redirect alone never marks an order paid.
export function resolvePayment(token, result) {
  const o = getOrder(token);
  if (!o || !['payment_pending', 'payment_checking'].includes(o.state)) return o;
  if (result === 'paid') {
    o.payment.status = 'paid'; o.state = 'confirmed'; ev(o, 'payment_confirmed'); ev(o, 'order_accepted');
    store.set('bag', []); store.del('promo');
  } else if (result === 'declined') {
    o.payment.status = 'failed'; o.state = 'payment_failed'; ev(o, 'payment_declined');
    o.lines.forEach((l) => move(l.sku, 'alloc', -l.qty, 'hold_released', o.ref));
  } else { o.payment.status = 'checking'; o.state = 'payment_checking'; ev(o, 'payment_uncertain'); }
  return saveOrder(o);
}
const NEXT = { confirmed: 'packing', packing: 'packed', packed: 'dispatched', dispatched: 'delivered', attempted: 'dispatched' };
const EVCODE = { packing: 'picking', packed: 'packed', dispatched: 'dispatched', delivered: 'delivered' };
export function advanceOrder(token, by = 'system') {
  const o = getOrder(token);
  if (!o || !NEXT[o.state]) return o;
  o.state = NEXT[o.state];
  ev(o, EVCODE[o.state], by);
  if (o.state === 'delivered') {
    o.deliveredAt = Date.now();
    o.lines.forEach((l) => { move(l.sku, 'alloc', -l.qty, 'shipped', o.ref); move(l.sku, 'shipped', l.qty, 'shipped', o.ref); });
    if (o.payment.method === 'cod') { o.payment.status = 'cod_collected'; ev(o, 'cod_collected', 'dispatch'); }
  }
  return saveOrder(o);
}
export function failDelivery(token, reason = 'unreachable') {
  const o = getOrder(token);
  if (!o || o.state !== 'dispatched') return o;
  o.state = 'attempted'; ev(o, 'attempt_failed', 'dispatch', { reason });
  return saveOrder(o);
}
export function reschedule(token, windowId, by = 'shopper') {
  const o = getOrder(token);
  const w = parseWindow(windowId);
  if (!o || !w) return o;
  o.window = w; ev(o, 'rescheduled', by);
  if (o.state === 'attempted') o.state = 'packed';
  return saveOrder(o);
}
export const canCancel = (o) => o.state === 'confirmed';
export function cancelOrder(token, by = 'shopper') {
  const o = getOrder(token);
  if (!o || !canCancel(o)) return o;
  o.state = 'cancelled'; ev(o, 'cancelled', by);
  o.lines.forEach((l) => move(l.sku, 'alloc', -l.qty, 'order_cancelled', o.ref));
  if (o.payment.status === 'paid') { o.payment.status = 'refund_requested'; ev(o, 'refund_requested', 'system'); }
  return saveOrder(o);
}
export function reconcileCod(token) {
  const o = getOrder(token);
  if (!o || o.payment.status !== 'cod_collected') return o;
  o.payment.status = 'cod_reconciled'; ev(o, 'cod_reconciled', 'finance');
  return saveOrder(o);
}

/* ---------------- returns, swaps and refunds ---------------- */
export function returnWindowOpen(o) {
  if (o.state !== 'delivered' || !o.deliveredAt) return false;
  return Date.now() - o.deliveredAt <= CONFIG.returns.days * 86400000;
}
// Refund for a line follows the stored order line: unit price minus that line's share of the order discount.
export function lineRefundP(line, qty) {
  const perUnitDisc = allocate(line.discP, Array(line.qty).fill(1));
  let disc = 0;
  for (let i = 0; i < qty; i++) disc += perUnitDisc[line.returnedQty + i] || 0;
  return line.unitP * qty - disc;
}
export const returnableQty = (line) => line.qty - line.returnedQty - (line.pendingQty || 0);
export function startReturn(token, { items, resolution, replacementSku, windowId, note, actionId }) {
  const o = getOrder(token);
  if (!o) return { ok: false, reason: 'order' };
  const dup = o.returns.find((r) => r.actionId === actionId);
  if (dup) return { ok: true, order: o, ret: dup, duplicate: true };
  if (!returnWindowOpen(o)) return { ok: false, reason: 'window' };
  for (const it of items) { if (it.qty < 1 || it.qty > returnableQty(o.lines[it.line])) return { ok: false, reason: 'qty' }; }
  const w = windowId ? parseWindow(windowId) : null;
  if (resolution !== 'problem' && !w) return { ok: false, reason: 'slot' };
  if (resolution === 'exchange') {
    if (!replacementSku || available(replacementSku) < 1) return { ok: false, reason: 'replacement' };
    move(replacementSku, 'hold', 1, 'swap_hold', o.ref); // replacement and pickup slot are reserved together
  }
  const refundP = resolution === 'refund' ? items.reduce((s, it) => s + lineRefundP(o.lines[it.line], it.qty), 0) : 0;
  const ret = {
    id: 'RT-' + String(1000 + (hash(actionId) % 8999)), actionId, at: Date.now(), resolution, items, replacementSku: replacementSku || null,
    window: w, note: note || '', refundP, state: resolution === 'problem' ? 'review' : 'booked',
  };
  items.forEach((it) => { const l = o.lines[it.line]; l.pendingQty = (l.pendingQty || 0) + it.qty; });
  o.returns.push(ret);
  ev(o, resolution === 'exchange' ? 'swap_requested' : resolution === 'refund' ? 'return_requested' : 'problem_reported', 'shopper', { ret: ret.id });
  if (resolution === 'exchange') ev(o, 'replacement_reserved', 'system', { ret: ret.id });
  saveOrder(o);
  return { ok: true, order: o, ret };
}
const RNEXT = {
  exchange: { booked: 'collected', collected: 'checked', checked: 'closed' },
  refund: { booked: 'collected', collected: 'checked', checked: 'refund_initiated', refund_initiated: 'refund_completed' },
  problem: { review: 'closed' },
};
export function advanceReturn(token, retId, by = 'system') {
  const o = getOrder(token);
  const r = o && o.returns.find((x) => x.id === retId);
  if (!r) return o;
  const next = RNEXT[r.resolution][r.state];
  if (!next) return o;
  r.state = next;
  if (next === 'collected') {
    r.items.forEach((it) => {
      const l = o.lines[it.line];
      l.pendingQty = Math.max(0, (l.pendingQty || 0) - it.qty); l.returnedQty += it.qty;
      move(l.sku, 'quar', it.qty, 'return_collected', o.ref); // returned units wait in quarantine until the FC clears them
    });
    if (r.resolution === 'exchange') { move(r.replacementSku, 'hold', -1, 'swap_handed_over', o.ref); move(r.replacementSku, 'shipped', 1, 'swap_handed_over', o.ref); ev(o, 'swap_completed', by, { ret: r.id }); }
    else ev(o, 'return_collected', by, { ret: r.id });
  } else if (next === 'checked') {
    r.items.forEach((it) => { const l = o.lines[it.line]; move(l.sku, 'quar', -it.qty, 'return_inspected', o.ref); move(l.sku, 'restock', it.qty, 'return_restocked', o.ref); });
    ev(o, 'return_inspected', by, { ret: r.id });
  } else if (next === 'refund_initiated') { ev(o, 'refund_initiated', by, { ret: r.id }); }
  else if (next === 'refund_completed') { o.payment.refundedP += r.refundP; ev(o, 'refund_completed', by, { ret: r.id }); }
  else if (next === 'closed') ev(o, 'return_closed', by, { ret: r.id });
  saveOrder(o);
  return o;
}

/* ---------------- support cases ---------------- */
export function openCase(token, topic, message) {
  const o = token ? getOrder(token) : null;
  const c = { id: 'CS-' + String(10000 + (hash(uid(8)) % 89999)), at: Date.now(), order: o ? o.ref : null, token: token || null, topic, message, state: 'open', log: [{ at: Date.now(), by: 'shopper', text: message }] };
  const all = store.get('cases', []);
  all.unshift(c);
  store.set('cases', all);
  if (o) { o.cases.push(c.id); ev(o, 'case_opened', 'shopper', { caseId: c.id }); saveOrder(o); }
  return c;
}
export const cases = () => store.get('cases', []);
export function replyCase(id, text, by = 'support', close = false) {
  const all = cases();
  const c = all.find((x) => x.id === id);
  if (!c) return;
  c.log.push({ at: Date.now(), by, text });
  if (close) c.state = 'closed';
  store.set('cases', all);
}

/* ---------------- saved items, looks, recently viewed ---------------- */
export const saved = () => store.get('saved', { items: [], looks: [], outfits: [] });
export const isSaved = (slug) => saved().items.some((i) => i.slug === slug);
export function toggleSaved(slug, color) {
  const s = saved();
  const i = s.items.findIndex((x) => x.slug === slug);
  if (i >= 0) s.items.splice(i, 1); else s.items.unshift({ slug, color, priceP: curPrice(getProduct(slug)), at: Date.now() });
  store.set('saved', s);
  return i < 0;
}
export const isLookSaved = (slug) => saved().looks.includes(slug);
export function toggleLook(slug) {
  const s = saved();
  const i = s.looks.indexOf(slug);
  if (i >= 0) s.looks.splice(i, 1); else s.looks.unshift(slug);
  store.set('saved', s);
  return i < 0;
}
export function saveOutfit(name, pieces) {
  const s = saved();
  s.outfits.unshift({ id: uid(8), name, pieces, at: Date.now() });
  store.set('saved', s);
}
export function deleteOutfit(id) { const s = saved(); s.outfits = s.outfits.filter((o) => o.id !== id); store.set('saved', s); }
export function pushRecent(slug) {
  const r = store.get('recent', []).filter((x) => x !== slug);
  r.unshift(slug);
  store.set('recent', r.slice(0, 12));
}

/* ---------------- on-device profile for the fitting room ---------------- */
export const BODY_PRESETS = {
  f: { height: 164, chest: 92, waist: 74, hips: 100, weight: 62 },
  m: { height: 176, chest: 100, waist: 86, hips: 100, weight: 78 },
  n: { height: 170, chest: 96, waist: 80, hips: 100, weight: 70 },
};
export const RANGES = { height: [140, 205], chest: [70, 140], waist: [55, 135], hips: [75, 145], weight: [40, 150] };
export const DEFAULT_LOOK = { pres: 'n', skin: 3, hairLen: 'short', hairStyle: 'straight', hairColor: 0, cover: false, coverColor: 0, beard: 'none', beardColor: 0 };
export const measurements = () => store.get('profile', null); // null until the shopper types something
export const appearance = () => ({ ...DEFAULT_LOOK, ...store.get('appearance', {}) });
export const fitPref = () => store.get('fitPref', 'designed');
export function deleteMeasurements() { store.del('profile'); }
export function exportLocalData() {
  const out = {};
  store.keys().forEach((k) => { out[k] = store.get(k); });
  return out;
}
export function wipeLocalData() { store.keys().forEach((k) => store.del(k)); }
export const allSkus = () => PRODUCTS.flatMap((p) => p.variants.map((v) => v.sku));
