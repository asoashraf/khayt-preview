// art.js : product illustrations drawn from each garment's own measurements.
// These flat drawings stand in for studio photography in the preview: no stock photos, no AI images.
import { raw, L, lang } from './core.js';
import { COLORS } from './data.js';

const CX = 200;
const f1 = (n) => Math.round(n * 10) / 10;
function mix(hex, to, amt) {
  const a = parseInt(hex.slice(1), 16), b = parseInt(to.slice(1), 16);
  const ch = (s) => Math.round(((a >> s) & 255) + (((b >> s) & 255) - ((a >> s) & 255)) * amt);
  return '#' + ((1 << 24) + (ch(16) << 16) + (ch(8) << 8) + ch(0)).toString(16).slice(1);
}
const lum = (hex) => { const n = parseInt(hex.slice(1), 16); return (0.299 * ((n >> 16) & 255) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255; };
function tones(hex) {
  const dark = lum(hex) < 0.32;
  return {
    fill: hex,
    line: dark ? mix(hex, '#ffffff', 0.34) : mix(hex, '#000000', 0.42),
    deep: mix(hex, '#000000', dark ? 0.35 : 0.16),
    rib: mix(hex, '#000000', dark ? 0.22 : 0.08),
    soft: dark ? mix(hex, '#ffffff', 0.16) : mix(hex, '#000000', 0.2),
    accent: dark ? '#f6f1e8' : '#a92c20',
  };
}
const P = (pts, close = true) => 'M' + pts.map((p) => `${f1(p[0])},${f1(p[1])}`).join(' L') + (close ? ' Z' : '');
const mirror = (pts) => pts.map(([x, y]) => [2 * CX - x, y]);
const path = (d, fill, stroke, sw = 2, extra = '') => `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round" ${extra}/>`;
const line = (d, stroke, sw = 1.4, extra = '') => `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;

/* ---------- tops, outer layers and dresses ---------- */
function topArt(p, c, view) {
  const b = p.base, T = tones(c), back = view === 'back';
  const type = p.type;
  const isDress = type === 'dress';
  const open = type === 'kimono' || type === 'abaya';
  const collar = ['shirt', 'polo', 'overshirt', 'jacket', 'blazer'].includes(type) && !isDress;
  const hood = type === 'hoodie';
  const rib = type === 'hoodie' || type === 'sweatshirt' || (type === 'jacket');
  const s = Math.min(4.0, 392 / b.length);
  const yN = 500 - 44 - b.length * s > 60 ? (500 - b.length * s) / 2 - 6 : 44;
  const bw = (b.chest / 4) * s;
  const sh = Math.min((b.shoulder / 2) * s, bw + 2);
  const nh = Math.max(26, 8.6 * s) * (type === 'tee' && p.fit === 'relaxed' ? 1.12 : 1);
  const slope = sh * 0.13;
  const yS = yN + slope;
  const long = b.sleeve > 34;
  const ang = ((b.sleeve === 0 ? 0 : long ? 17 : 54) * Math.PI) / 180;
  const sl = b.sleeve * s;
  const w1 = (b.sleeveOpen / 2) * s;
  const w0 = long ? Math.max(w1 * 1.25, Math.min(bw * 0.86, 23 * s)) : w1 * 1.12;
  const yA = yS + (b.sleeve === 0 ? 21 * s : w0 / Math.max(Math.sin(ang), 0.62));
  const yHem = yN + b.length * s;
  const ribH = rib ? 5.5 * s : 0;
  const hw = b.hem ? Math.min((b.hem / 4) * s, 188) : (type === 'shirt' || type === 'overshirt' ? bw * 0.99 : bw);
  const out = [];

  // sleeves (drawn first, the body overlaps them)
  if (b.sleeve > 0) {
    const d = [Math.sin(ang), Math.cos(ang)], n = [-Math.cos(ang), Math.sin(ang)];
    const Tp = [CX + sh, yS];
    const cuffH = (rib || type === 'longsleeve' || type === 'jogger') && long ? 5 * s : 0;
    const O = [Tp[0] + d[0] * (sl - cuffH), Tp[1] + d[1] * (sl - cuffH)];
    const wEnd = cuffH ? w1 * 1.25 : w1;
    const I = [O[0] + n[0] * wEnd, O[1] + n[1] * wEnd];
    const A = [CX + bw - 2, yA];
    const sleeve = [[Tp[0] - 14, Tp[1] + 4], Tp, O, I, A];
    for (const side of [sleeve, mirror(sleeve)]) out.push(path(P(side), T.fill, T.line));
    if (cuffH) {
      const O2 = [O[0] + d[0] * cuffH, O[1] + d[1] * cuffH];
      const k = (wEnd - w1) / 2;
      const c1 = [O[0] + n[0] * k, O[1] + n[1] * k], c2 = [O2[0] + n[0] * k, O2[1] + n[1] * k];
      const cuff = [c1, c2, [c2[0] + n[0] * w1, c2[1] + n[1] * w1], [c1[0] + n[0] * w1, c1[1] + n[1] * w1]];
      for (const side of [cuff, mirror(cuff)]) out.push(path(P(side), T.rib, T.line));
    } else if (!long) {
      const h1 = [O[0] - d[0] * 7, O[1] - d[1] * 7];
      const hemL = [h1, [h1[0] + n[0] * w1, h1[1] + n[1] * w1]];
      for (const side of [hemL, mirror(hemL)]) out.push(line(P(side, false), T.soft, 1.2));
    }
  }
  if (hood) {
    out.push(path(`M${f1(CX - nh - 4)},${f1(yN + 6)} C${f1(CX - nh - 30)},${f1(yN - 66)} ${f1(CX + nh + 30)},${f1(yN - 66)} ${f1(CX + nh + 4)},${f1(yN + 6)} Z`, T.rib, T.line));
  }

  // body
  const neckDepth = back ? 7 : hood ? 30 : collar ? 26 : open ? 0 : isDress ? (p.sleeveless ? 30 : 14) : 20;
  let right;
  if (isDress) {
    const ww = b.waist ? (b.waist / 4) * s : bw * 0.92;
    const yW = yN + 40 * s * Math.min(1, 118 / b.length + 0.12);
    right = [[CX + nh, yN], [CX + sh, yS], [CX + bw, yA], [CX + ww, yW], [CX + hw, yHem]];
  } else {
    right = [[CX + nh, yN], [CX + sh, yS], [CX + bw, yA], [CX + (rib ? bw : hw), yHem - ribH]];
  }
  const left = mirror(right).reverse();
  const curveHem = type === 'shirt' || isDress || type === 'kimono' || type === 'abaya';
  const hemY = isDress ? yHem : yHem - ribH;
  const hx = right[right.length - 1][0];
  const dBody = `M${f1(CX - nh)},${f1(yN)} Q${CX},${f1(yN + neckDepth * 2)} ${f1(CX + nh)},${f1(yN)} ` +
    right.slice(1).map((q) => `L${f1(q[0])},${f1(q[1])}`).join(' ') +
    (curveHem ? ` Q${CX},${f1(hemY + 16)} ${f1(2 * CX - hx)},${f1(hemY)} ` : ` L${f1(2 * CX - hx)},${f1(hemY)} `) +
    left.slice(1, -1).map((q) => `L${f1(q[0])},${f1(q[1])}`).join(' ') + ' Z';
  if (open && !back) {
    // inside of the garment seen through the open front
    out.push(path(`M${f1(CX - nh)},${f1(yN)} Q${CX},${f1(yN + 10)} ${f1(CX + nh)},${f1(yN)} L${f1(CX + 30)},${f1(yHem + 2)} L${f1(CX - 30)},${f1(yHem + 2)} Z`, T.deep, T.line));
  }
  if (open && !back) {
    const gapT = 10, gapB = 26;
    const half = (sgn) => `M${f1(CX + sgn * nh)},${f1(yN)} ` + right.slice(1).map((q) => `L${f1(CX + sgn * (q[0] - CX))},${f1(q[1])}`).join(' ') +
      ` Q${f1(CX + sgn * (hx - CX) * 0.5)},${f1(hemY + 12)} ${f1(CX + sgn * gapB)},${f1(hemY + 4)} L${f1(CX + sgn * gapT)},${f1(yN + 70)} Z`;
    out.push(path(half(1), T.fill, T.line), path(half(-1), T.fill, T.line));
    out.push(line(`M${f1(CX + nh - 5)},${f1(yN + 9)} L${f1(CX + gapT + 9)},${f1(yN + 74)} L${f1(CX + gapB + 9)},${f1(hemY)}`, T.soft, 1.2));
    out.push(line(`M${f1(CX - nh + 5)},${f1(yN + 9)} L${f1(CX - gapT - 9)},${f1(yN + 74)} L${f1(CX - gapB - 9)},${f1(hemY)}`, T.soft, 1.2));
  } else {
    out.push(path(dBody, T.fill, T.line));
    out.push(`<path d="${dBody}" fill="url(#ef-shade)" opacity=".55"/>`);
  }
  // armhole seams
  if (b.sleeve > 0 && !open) {
    out.push(line(`M${f1(CX + sh)},${f1(yS)} Q${f1(CX + bw - 14)},${f1((yS + yA) / 2)} ${f1(CX + bw)},${f1(yA)}`, T.soft, 1.2));
    out.push(line(`M${f1(CX - sh)},${f1(yS)} Q${f1(CX - bw + 14)},${f1((yS + yA) / 2)} ${f1(CX - bw)},${f1(yA)}`, T.soft, 1.2));
  }
  // rib hem
  if (rib) {
    out.push(path(P([[CX - bw + 2, yHem - ribH], [CX + bw - 2, yHem - ribH], [CX + hw, yHem], [CX - hw, yHem]]), T.rib, T.line));
    for (let x = -hw + 8; x < hw; x += 9) out.push(line(`M${f1(CX + x)},${f1(yHem - ribH + 3)} L${f1(CX + x)},${f1(yHem - 3)}`, T.soft, 0.8, 'opacity=".6"'));
  }
  // neck finishing
  if (!collar && !open && !hood) {
    const band = 6;
    out.push(line(`M${f1(CX - nh + 2)},${f1(yN + band)} Q${CX},${f1(yN + neckDepth * 2 + band + 3)} ${f1(CX + nh - 2)},${f1(yN + band)}`, T.soft, 1.3));
    if (!back) out.push(line(`M${f1(CX - nh)},${f1(yN)} Q${CX},${f1(yN + 12)} ${f1(CX + nh)},${f1(yN)}`, T.soft, 1.1));
  }
  if (hood && !back) {
    out.push(line(`M${f1(CX - nh)},${f1(yN)} Q${f1(CX - 8)},${f1(yN + 40)} ${f1(CX + 6)},${f1(yN + 62)}`, T.line, 1.6));
    out.push(line(`M${f1(CX + nh)},${f1(yN)} Q${f1(CX + 8)},${f1(yN + 40)} ${f1(CX - 6)},${f1(yN + 62)}`, T.line, 1.6));
    if (p.zip) out.push(line(`M${CX},${f1(yN + 58)} L${CX},${f1(yHem)}`, T.line, 1.6));
    else out.push(path(P([[CX - bw * 0.5, yHem - ribH - 4], [CX - bw * 0.42, yHem - ribH - 19 * s], [CX + bw * 0.42, yHem - ribH - 19 * s], [CX + bw * 0.5, yHem - ribH - 4]]), 'none', T.soft, 1.3));
  }
  if (collar && !back) {
    const cy = yN + (type === 'blazer' ? 44 * s * 0.5 : 30);
    out.push(path(P([[CX - nh - 3, yN - 2], [CX - nh * 0.2, yN + 9], [CX - 3, cy], [CX - nh - 9, yN + 30]]), T.fill, T.line));
    out.push(path(P([[CX + nh + 3, yN - 2], [CX + nh * 0.2, yN + 9], [CX + 3, cy], [CX + nh + 9, yN + 30]]), T.fill, T.line));
    const pEnd = type === 'polo' ? yN + 74 : yHem - 4;
    out.push(line(`M${CX - 7},${f1(cy - 2)} L${CX - 7},${f1(pEnd)} M${CX + 7},${f1(cy - 2)} L${CX + 7},${f1(pEnd)}`, T.soft, 1.1));
    const step = type === 'polo' ? 22 : type === 'blazer' ? 40 : 11.5 * s;
    for (let y = cy + (type === 'blazer' ? 70 : 12); y < pEnd - 8; y += step) out.push(`<circle cx="${CX}" cy="${f1(y)}" r="${type === 'jacket' || type === 'blazer' ? 4 : 2.6}" fill="${T.rib}" stroke="${T.line}" stroke-width="1"/>`);
    if (type !== 'polo' && type !== 'jacket') {
      const py = yA + 6, pw = bw * 0.36, ph = pw * 1.05;
      out.push(path(P([[CX + bw * 0.28, py], [CX + bw * 0.28 + pw, py], [CX + bw * 0.28 + pw, py + ph], [CX + bw * 0.28, py + ph]]), 'none', T.soft, 1.2));
      if (type === 'overshirt') out.push(path(P([[CX - bw * 0.28, py], [CX - bw * 0.28 - pw, py], [CX - bw * 0.28 - pw, py + ph], [CX - bw * 0.28, py + ph]]), 'none', T.soft, 1.2));
    }
  }
  if (collar && back) out.push(path(P([[CX - nh - 3, yN - 2], [CX + nh + 3, yN - 2], [CX + nh + 6, yN + 15], [CX - nh - 6, yN + 15]]), T.fill, T.line));
  if (back && (type === 'shirt' || type === 'overshirt')) out.push(line(`M${f1(CX - sh + 6)},${f1(yS + 26)} Q${CX},${f1(yS + 34)} ${f1(CX + sh - 6)},${f1(yS + 26)}`, T.soft, 1.2));
  if (isDress && !back) {
    if (p.placket) { out.push(line(`M${CX},${f1(yN + 26)} L${CX},${f1(yHem + 6)}`, T.soft, 1.2)); for (let y = yN + 44; y < yHem - 20; y += 40) out.push(`<circle cx="${CX}" cy="${f1(y)}" r="2.6" fill="${T.rib}" stroke="${T.line}" stroke-width="1"/>`); }
    if (p.tiers) {
      for (const k of [0.46, 0.72]) {
        const y = yN + (yHem - yN) * k, w = bw + (hw - bw) * (k - 0.2);
        out.push(line(`M${f1(CX - w)},${f1(y)} Q${CX},${f1(y + 9)} ${f1(CX + w)},${f1(y)}`, T.soft, 1.3));
        for (let x = -w + 12; x < w; x += 15) out.push(line(`M${f1(CX + x)},${f1(y + 6)} l1.5,13`, T.soft, 0.8, 'opacity=".55"'));
      }
    } else {
      for (const k of [-0.5, 0.5]) out.push(line(`M${f1(CX + k * bw)},${f1(yN + (yHem - yN) * 0.42)} Q${f1(CX + k * hw * 0.9)},${f1(yN + (yHem - yN) * 0.75)} ${f1(CX + k * hw * 1.05)},${f1(yHem)}`, T.soft, 1, 'opacity=".5"'));
    }
  }
  // printed graphics (Kiosk Club)
  if (p.print && ((p.print === 'bus') === back)) {
    const y = yA + 4, a = T.accent;
    if (p.print === 'bowl') out.push(`<g fill="none" stroke="${a}" stroke-width="3" stroke-linecap="round"><path d="M${CX - 34},${f1(y)} a34,30 0 0 0 68,0 Z"/><path d="M${CX - 20},${f1(y - 9)} q6,-9 12,0 M${CX - 2},${f1(y - 11)} q6,-9 12,0 M${CX + 12},${f1(y - 7)} q4,-6 8,0"/></g><text x="${CX}" y="${f1(y + 54)}" text-anchor="middle" font-size="13" font-weight="700" letter-spacing="2" fill="${a}">KOSHARY CLUB</text>`);
    if (p.print === 'bus') out.push(`<g fill="none" stroke="${a}" stroke-width="3" stroke-linejoin="round"><path d="M${CX - 44},${f1(y + 30)} v-26 q0,-10 12,-10 h48 q12,0 18,12 l10,24 Z"/><path d="M${CX - 34},${f1(y + 2)} h20 v12 h-20 Z M${CX - 6},${f1(y + 2)} h18 v12 h-18 Z"/><circle cx="${CX - 24}" cy="${f1(y + 32)}" r="7"/><circle cx="${CX + 22}" cy="${f1(y + 32)}" r="7"/></g>`);
    if (p.print === 'cup') out.push(`<g fill="none" stroke="${a}" stroke-width="3" stroke-linejoin="round"><path d="M${CX - 14},${f1(y - 6)} h28 l-4,40 h-20 Z"/><path d="M${CX - 10},${f1(y + 8)} h20"/></g>`);
  }
  return out.join('');
}

/* ---------- trousers, shorts and skirts ---------- */
function bottomArt(p, c, view) {
  const b = p.base, T = tones(c), back = view === 'back', out = [];
  const yW = 46;
  if (p.type === 'skirt') {
    const s = Math.min(4.0, 400 / b.length);
    const ww = (b.waist / 4) * s * 1.12, hh = (b.hip / 4) * s, hw = Math.min((b.hem / 4) * s, 176);
    const yH = yW + 20 * s, yHem = yW + b.length * s;
    const d = `M${f1(CX - ww)},${yW} L${f1(CX + ww)},${yW} Q${f1(CX + hh + 2)},${f1(yH - 20)} ${f1(CX + hh + (hw - hh) * 0.18)},${f1(yH)} L${f1(CX + hw)},${f1(yHem)} Q${CX},${f1(yHem + 18)} ${f1(CX - hw)},${f1(yHem)} L${f1(CX - hh - (hw - hh) * 0.18)},${f1(yH)} Q${f1(CX - hh - 2)},${f1(yH - 20)} ${f1(CX - ww)},${yW} Z`;
    out.push(path(d, T.fill, T.line), `<path d="${d}" fill="url(#ef-shade)" opacity=".55"/>`);
    out.push(line(`M${f1(CX - ww)},${yW + 13} L${f1(CX + ww)},${yW + 13}`, T.soft, 1.3));
    if (p.pleats) { for (let i = -7; i <= 7; i++) out.push(line(`M${f1(CX + (i / 8) * ww)},${yW + 14} L${f1(CX + (i / 8) * hw)},${f1(yHem + 8 - Math.abs(i) * 1.1)}`, T.soft, 0.9, 'opacity=".6"')); }
    else out.push(line(`M${f1(CX + ww * 0.5)},${yW + 30} Q${f1(CX + hw * 0.62)},${f1(yHem * 0.6)} ${f1(CX + hw * 0.55)},${f1(yHem - 10)}`, T.soft, 1, 'opacity=".5"'));
    return out.join('');
  }
  const total = b.rise + b.inseam;
  const s = Math.min(4.0, 404 / total);
  const elastic = p.wStretch > 0;
  const ww = (b.waist / 4) * s * (elastic ? 1.1 : 1), hh = (b.hip / 4) * s, lo = (b.legOpen / 4) * s;
  const yH = yW + b.rise * 0.62 * s, yC = yW + b.rise * s, yHem = yW + total * s;
  const cuff = p.type === 'jogger' ? 6 * s : 0;
  const inner = 5 + (p.type === 'wide' ? 0 : 3);
  const outerX = Math.max(inner + 2 * lo * (cuff ? 1.35 : 1), b.inseam < 30 ? hh * 0.98 : 0);
  const right = [[CX + ww, yW], [CX + hh, yH], [CX + outerX, yHem - cuff], [CX + inner, yHem - cuff], [CX, yC]];
  const d = `M${f1(CX - ww)},${yW} L${f1(right[0][0])},${yW} Q${f1(CX + hh)},${f1(yW + 14)} ${f1(right[1][0])},${f1(yH)} L${f1(right[2][0])},${f1(right[2][1])} L${f1(right[3][0])},${f1(right[3][1])} L${CX},${f1(yC)} L${f1(CX - inner)},${f1(yHem - cuff)} L${f1(CX - outerX)},${f1(yHem - cuff)} L${f1(CX - hh)},${f1(yH)} Q${f1(CX - hh)},${f1(yW + 14)} ${f1(CX - ww)},${yW} Z`;
  out.push(path(d, T.fill, T.line), `<path d="${d}" fill="url(#ef-shade)" opacity=".55"/>`);
  out.push(line(`M${f1(CX - ww - 1)},${yW + 14} L${f1(CX + ww + 1)},${yW + 14}`, T.soft, 1.3));
  if (elastic) { for (let x = -ww + 7; x < ww; x += 8) out.push(line(`M${f1(CX + x)},${yW + 3} v8`, T.soft, 0.8, 'opacity=".55"')); }
  if (cuff) {
    for (const sg of [1, -1]) {
      const x0 = CX + sg * inner, x1 = CX + sg * outerX, k = (outerX - inner - 2 * lo) / 2;
      out.push(path(P([[x0 + sg * k * 0.3, yHem - cuff], [x1 - sg * k * 0.3, yHem - cuff], [x1 - sg * k, yHem], [x0 + sg * k, yHem]]), T.rib, T.line));
    }
  }
  if (!back) {
    out.push(line(`M${CX},${yW + 14} L${CX},${f1(yC)}`, T.soft, 1.1));
    if (!elastic) out.push(line(`M${CX + 9},${yW + 15} Q${CX + 10},${f1(yC - 34)} ${CX},${f1(yC - 20)}`, T.soft, 1.1));
    else out.push(line(`M${CX - 5},${yW + 15} q-4,18 -9,30 M${CX + 5},${yW + 15} q4,18 9,30`, T.line, 1.4));
    for (const sg of [1, -1]) {
      out.push(line(`M${f1(CX + sg * ww * 0.56)},${yW + 15} Q${f1(CX + sg * hh * 0.8)},${f1(yW + 30)} ${f1(CX + sg * hh * 0.97)},${f1(yH - 6)}`, T.soft, 1.1));
      if (p.slug.includes('pleat')) out.push(line(`M${f1(CX + sg * ww * 0.36)},${yW + 15} L${f1(CX + sg * (inner + lo))},${f1(yHem - 10)}`, T.soft, 0.9, 'opacity=".6"'));
      if (p.slug.includes('cargo')) out.push(path(P([[CX + sg * (hh * 0.55), yC + 26], [CX + sg * (hh * 1.0), yC + 22], [CX + sg * (hh * 0.93), yC + 96], [CX + sg * (hh * 0.5), yC + 98]]), 'none', T.soft, 1.3));
    }
  } else {
    for (const sg of [1, -1]) out.push(path(P([[CX + sg * ww * 0.3, yW + 34], [CX + sg * ww * 0.8, yW + 34], [CX + sg * ww * 0.78, yW + 70], [CX + sg * ww * 0.55, yW + 78], [CX + sg * ww * 0.32, yW + 70]]), 'none', T.soft, 1.1));
    out.push(line(`M${CX},${yW + 14} L${CX},${f1(yC)}`, T.soft, 1.1));
  }
  return out.join('');
}

/* ---------- accessories ---------- */
function accessoryArt(p, c) {
  const T = tones(c);
  if (p.type === 'tote') {
    const w = p.base.width * 5.2, h = p.base.height * 5.2, x = CX - w / 2, y = 250 - h / 2 + 50;
    return path(`M${f1(CX - w * 0.26)},${f1(y + 4)} C${f1(CX - w * 0.26)},${f1(y - 150)} ${f1(CX + w * 0.26)},${f1(y - 150)} ${f1(CX + w * 0.26)},${f1(y + 4)}`, 'none', T.line, 15) +
      path(`M${f1(CX - w * 0.26)},${f1(y + 4)} C${f1(CX - w * 0.26)},${f1(y - 150)} ${f1(CX + w * 0.26)},${f1(y - 150)} ${f1(CX + w * 0.26)},${f1(y + 4)}`, 'none', T.fill, 11) +
      path(P([[x, y], [x + w, y], [x + w - 12, y + h], [x + 12, y + h]]), T.fill, T.line) +
      `<path d="${P([[x, y], [x + w, y], [x + w - 12, y + h], [x + 12, y + h]])}" fill="url(#ef-shade)" opacity=".55"/>` +
      line(`M${f1(x + 2)},${f1(y + 16)} L${f1(x + w - 2)},${f1(y + 16)}`, T.soft, 1.3) +
      `<rect x="${CX - 26}" y="${f1(y + h * 0.42)}" width="52" height="30" fill="none" stroke="${T.accent}" stroke-width="2.5"/>`;
  }
  if (p.type === 'cap') {
    return path(`M96,300 C96,170 304,170 304,300 Z`, T.fill, T.line) + `<path d="M96,300 C96,170 304,170 304,300 Z" fill="url(#ef-shade)" opacity=".55"/>` +
      path(`M100,298 C150,318 250,318 300,298 C340,318 372,332 384,352 C330,336 180,330 96,322 Z`, T.rib, T.line) +
      line(`M200,203 L200,304 M150,214 Q138,262 136,306 M250,214 Q262,262 264,306`, T.soft, 1.2) +
      `<circle cx="200" cy="201" r="6" fill="${T.rib}" stroke="${T.line}" stroke-width="1.5"/><rect x="186" y="246" width="28" height="22" fill="none" stroke="${T.accent}" stroke-width="2.5"/>`;
  }
  // bucket hat
  return path(`M54,330 C80,300 320,300 346,330 C330,372 70,372 54,330 Z`, T.rib, T.line) +
    path(`M118,312 L136,196 C160,180 240,180 264,196 L282,312 C240,326 160,326 118,312 Z`, T.fill, T.line) +
    `<path d="M118,312 L136,196 C160,180 240,180 264,196 L282,312 C240,326 160,326 118,312 Z" fill="url(#ef-shade)" opacity=".55"/>` +
    line(`M66,338 C110,360 290,360 334,338 M78,346 C120,366 280,366 322,346`, T.soft, 1, 'opacity=".6"') +
    line(`M136,198 C170,212 230,212 264,198`, T.soft, 1.2);
}

export function garmentInner(p, colorId, view = 'front') {
  const hex = (COLORS[colorId] || COLORS[p.colors[0]]).hex;
  if (['tote', 'cap', 'hat'].includes(p.type)) return accessoryArt(p, hex);
  if (['trousers', 'jogger', 'wide', 'shorts', 'skirt'].includes(p.type)) return bottomArt(p, hex, view);
  return topArt(p, hex, view);
}
const VIEWBOX = { front: '0 0 400 500', back: '0 0 400 500', detail: '104 30 192 240' };
export function garmentSVG(p, colorId, view = 'front', opts = {}) {
  const col = COLORS[colorId] || COLORS[p.colors[0]];
  const label = opts.decorative ? '' : `${L(p.name)}, ${L(col.n)}${view === 'back' ? (lang() === 'ar' ? '، من الضهر' : ', back') : view === 'detail' ? (lang() === 'ar' ? '، تفاصيل' : ', detail') : ''}`;
  const inner = garmentInner(p, colorId, view === 'detail' ? 'front' : view);
  const weave = view === 'detail' ? '<rect x="0" y="0" width="400" height="500" fill="url(#ef-weave)" opacity=".5" style="mix-blend-mode:multiply"/>' : '';
  return raw(`<svg class="garment" viewBox="${VIEWBOX[view] || VIEWBOX.front}" preserveAspectRatio="xMidYMid meet" ${opts.decorative ? 'aria-hidden="true"' : `role="img" aria-label="${label.replace(/"/g, '&quot;')}"`}><ellipse cx="200" cy="478" rx="120" ry="9" fill="#252320" opacity=".07"/>${inner}${weave}</svg>`);
}
// Shared gradient and texture definitions, added to the page once.
export const ART_DEFS = `<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs>
<linearGradient id="ef-shade" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".2"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".2"/></linearGradient>
<pattern id="ef-weave" width="6" height="6" patternUnits="userSpaceOnUse"><path d="M0 3h6M3 0v6" stroke="#000" stroke-opacity=".1" stroke-width=".6"/></pattern>
</defs></svg>`;

// A look drawn as a flat lay of its pieces on the look's own colour block.
export function lookArt(look, products) {
  const slots = { outer: [14, 22, 250], top: [118, 44, 232], onepiece: [96, 20, 250], bottom: [150, 190, 240], acc: [20, 330, 130] };
  const order = ['outer', 'onepiece', 'top', 'bottom', 'acc'];
  const items = look.pieces.map((pc) => ({ p: products(pc.slug), color: pc.color })).filter((x) => x.p);
  const hasOuter = items.some((x) => x.p.layer === 'outer');
  let out = '';
  for (const key of order) {
    for (const it of items.filter((x) => (x.p.layer || 'acc') === key)) {
      let [x, y, w] = slots[key];
      if (key === 'top' && !hasOuter) { x = 40; y = 26; w = 250; }
      if (key === 'onepiece' && hasOuter) { x = 150; y = 60; w = 236; }
      out += `<svg x="${x}" y="${y}" width="${w}" height="${w * 1.25}" viewBox="0 0 400 500">${garmentInner(it.p, it.color, 'front')}</svg>`;
    }
  }
  return raw(`<svg class="look-art" viewBox="0 0 400 500" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${L(look.n).replace(/"/g, '&quot;')}"><rect width="400" height="500" fill="${look.tone}"/><circle cx="330" cy="92" r="150" fill="#fff" opacity=".14"/>${out}</svg>`);
}
