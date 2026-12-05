// avatar3d.js : the real 3D of the Fitting Room. Loaded only when the Fitting Room opens.
// Everything is built in the browser from numbers: a parametric body from typed measurements and
// garments from each size's own measured dimensions. No photos, no AI, no server rendering.
// PREVIEW NOTE: body and garments are procedural stand-ins. The production build replaces them with
// artist-built, rigged GLB assets approved per SKU (blueprint section 06). The viewer contract stays the same.
import * as THREE from 'three';

const TAU = Math.PI * 2;
const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
// Ramanujan's approximation of an ellipse circumference, and its inverse for a fixed depth/width ratio.
export function ellC(a, b) { const h = ((a - b) / (a + b)) ** 2; return Math.PI * (a + b) * (1 + (3 * h) / (10 + Math.sqrt(4 - 3 * h))); }
const ellA = (C, r) => C / ellC(1, r);
function solveAxis(C, fixed, lo) {
  let a = lo, b = Math.max(lo + 0.01, C / 2);
  if (ellC(fixed, lo) >= C) return lo;
  for (let i = 0; i < 28; i++) { const m = (a + b) / 2; if (ellC(fixed, m) < C) a = m; else b = m; }
  return (a + b) / 2;
}

export function webglOK() {
  try { const c = document.createElement('canvas'); return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl'))); } catch { return false; }
}

/* ---------------- geometry helpers ---------------- */
// Catmull-Rom resampling of loft nodes so silhouettes are smooth with few hand-placed rings.
function smooth(nodes, sub = 4) {
  const n = nodes.length, out = [];
  const g = (i) => nodes[clamp(i, 0, n - 1)];
  for (let i = 0; i < n - 1; i++) {
    for (let s = 0; s < sub; s++) {
      const t = s / sub, p0 = g(i - 1), p1 = g(i), p2 = g(i + 1), p3 = g(i + 2);
      const cr = (a, b, c, d) => 0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (-a + 3 * b - 3 * c + d) * t * t * t);
      out.push({ c: [cr(p0.c[0], p1.c[0], p2.c[0], p3.c[0]), lerp(p1.c[1], p2.c[1], t), cr(p0.c[2], p1.c[2], p2.c[2], p3.c[2])], a: Math.max(0.2, cr(p0.a, p1.a, p2.a, p3.a)), b: Math.max(0.2, cr(p0.b, p1.b, p2.b, p3.b)) });
    }
  }
  out.push(nodes[n - 1]);
  return out;
}
// Loft a tube through nodes ordered bottom to top. Each node: centre c, half-width a, half-depth b.
// gap (radians) leaves the front open, for kimonos, abayas and open jackets.
function loft(nodes, segs = 32, gap = 0) {
  const closed = gap === 0, cols = closed ? segs : segs + 1, n = nodes.length;
  const pos = new Float32Array(n * cols * 3), idx = [];
  for (let i = 0; i < n; i++) {
    const p = nodes[i], prev = nodes[Math.max(0, i - 1)], next = nodes[Math.min(n - 1, i + 1)];
    let tx = next.c[0] - prev.c[0], ty = next.c[1] - prev.c[1], tz = next.c[2] - prev.c[2];
    const tl = Math.hypot(tx, ty, tz) || 1; tx /= tl; ty /= tl; tz /= tl;
    let ux = ty, uy = -tx; const ul = Math.hypot(ux, uy) || 1; ux /= ul; uy /= ul;       // U = T x Z
    const vx = uy * tz, vy = -ux * tz, vz = ux * ty - uy * tx;                              // V = U x T
    for (let j = 0; j < cols; j++) {
      const th = closed ? (j / segs) * TAU : Math.PI / 2 + gap / 2 + (j / segs) * (TAU - gap);
      const ca = Math.cos(th) * p.a, sb = Math.sin(th) * p.b, k = (i * cols + j) * 3;
      pos[k] = p.c[0] + ux * ca + vx * sb; pos[k + 1] = p.c[1] + uy * ca + vy * sb; pos[k + 2] = p.c[2] + vz * sb;
    }
  }
  for (let i = 0; i < n - 1; i++) {
    for (let j = 0; j < segs; j++) {
      const j2 = closed ? (j + 1) % segs : j + 1;
      const A = i * cols + j, B = i * cols + j2, C = (i + 1) * cols + j, D = (i + 1) * cols + j2;
      idx.push(A, C, B, B, C, D);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}
const node = (x, y, z, a, b = a) => ({ c: [x, y, z], a, b });

/* ---------------- body ---------------- */
// m = resolved measurements in cm: { height, chest, waist, hips }. pres = 'f' | 'm' | 'n' changes proportions only.
export function bodyFrame(m, pres = 'n', pose = 'relaxed') {
  const H = m.height, f = pres === 'f', ma = pres === 'm';
  const Y = { ankle: 0.045 * H, knee: 0.285 * H, crotch: (f ? 0.475 : 0.465) * H, hip: (f ? 0.525 : 0.515) * H, waist: (f ? 0.635 : 0.615) * H,
    chest: 0.725 * H, armpit: 0.755 * H, shoulder: 0.815 * H, neck: 0.862 * H, chin: 0.875 * H, top: H };
  const r = { chest: f ? 0.74 : 0.7, waist: f ? 0.78 : 0.8, hip: f ? 0.74 : 0.72 };
  const chestA = ellA(m.chest, r.chest), chestB = chestA * r.chest;
  const waistA = ellA(m.waist, r.waist), waistB = waistA * r.waist;
  const hipA = ellA(m.hips, r.hip), hipB = hipA * r.hip;
  const shoulderHalf = Math.max(chestA + 1.6, (ma ? 0.118 : f ? 0.106 : 0.112) * H + (m.chest - (ma ? 100 : f ? 92 : 96)) * 0.07);
  const neckR = (ma ? 0.034 : f ? 0.031 : 0.0325) * H;
  const torso = smooth([
    node(0, Y.crotch - 0.012 * H, 0, hipA * 0.8, hipB * 0.82), node(0, Y.crotch + 0.02 * H, -hipB * 0.03, hipA * 0.97, hipB * 0.96),
    node(0, Y.hip, -hipB * 0.06, hipA, hipB), node(0, lerp(Y.hip, Y.waist, 0.55), -hipB * 0.02, lerp(hipA, waistA, 0.6), lerp(hipB, waistB, 0.55)),
    node(0, Y.waist, 0, waistA, waistB), node(0, lerp(Y.waist, Y.chest, 0.55), 0, lerp(waistA, chestA, 0.7), lerp(waistB, chestB, 0.65)),
    node(0, Y.chest, f ? chestB * 0.08 : chestB * 0.02, chestA, chestB), node(0, Y.armpit, 0, lerp(chestA, shoulderHalf, 0.4), chestB * 0.92),
    node(0, Y.shoulder, -chestB * 0.04, shoulderHalf * 0.93, chestB * 0.6), node(0, lerp(Y.shoulder, Y.neck, 0.6), -chestB * 0.04, shoulderHalf * 0.52, chestB * 0.46),
    node(0, Y.neck, -chestB * 0.02, neckR * 1.15, neckR * 1.1),
  ], 4);
  const ringAt = (y) => {
    if (y <= torso[0].c[1]) return { a: torso[0].a, b: torso[0].b, z: torso[0].c[2] };
    for (let i = 1; i < torso.length; i++) {
      if (y <= torso[i].c[1]) { const p = torso[i - 1], q = torso[i], t = (y - p.c[1]) / ((q.c[1] - p.c[1]) || 1); return { a: lerp(p.a, q.a, t), b: lerp(p.b, q.b, t), z: lerp(p.c[2], q.c[2], t) }; }
    }
    const l = torso[torso.length - 1]; return { a: l.a, b: l.b, z: l.c[2] };
  };
  // legs
  const rThigh = (m.hips * 0.585) / TAU, rKnee = rThigh * 0.66, rCalf = rThigh * 0.64, rAnkle = rThigh * 0.41;
  const xTop = rThigh * 1.0, xAnkle = Math.max(rThigh * 0.92, 0.05 * H);
  const legNodes = [[Y.ankle, rAnkle], [lerp(Y.ankle, Y.knee, 0.3), rAnkle * 1.2], [lerp(Y.ankle, Y.knee, 0.62), rCalf], [Y.knee, rKnee], [lerp(Y.knee, Y.crotch, 0.55), lerp(rKnee, rThigh, 0.72)], [Y.crotch, rThigh], [Y.crotch + 0.035 * H, rThigh * 0.97]];
  const legX = (y) => lerp(xAnkle, xTop, clamp((y - Y.ankle) / (Y.crotch - Y.ankle), 0, 1));
  const legR = (y) => {
    if (y <= legNodes[0][0]) return legNodes[0][1];
    for (let i = 1; i < legNodes.length; i++) if (y <= legNodes[i][0]) { const [y0, r0] = legNodes[i - 1], [y1, r1] = legNodes[i]; return lerp(r0, r1, (y - y0) / (y1 - y0)); }
    return rThigh;
  };
  // Outer envelope of the bare body at a height: what any garment has to stay outside of.
  const envelopeAt = (y) => {
    if (y >= Y.crotch + 3) return ringAt(y);
    const la = legX(y) + legR(y), lb = legR(y) * 1.05;
    if (y > Y.crotch - 3) { const tr = ringAt(Math.max(y, Y.crotch)); return { a: Math.max(la, tr.a), b: Math.max(lb, tr.b), z: tr.z }; }
    return { a: la, b: lb, z: 0 };
  };
  // arms: a straight joint chain, shoulder to wrist, tilted out from the body
  const rUpper = (m.chest * 0.3) / TAU, armLen = 0.325 * H, ang = (pose === 'open' ? 34 : 15) * Math.PI / 180;
  const armDir = (side) => [side * Math.sin(ang), -Math.cos(ang), 0.035];
  const armTop = (side) => [side * (shoulderHalf * 0.95), Y.shoulder - rUpper * 0.85, -chestB * 0.04];
  const armPoint = (side, s) => { const o = armTop(side), d = armDir(side); return [o[0] + d[0] * s, o[1] + d[1] * s, o[2] + d[2] * s]; };
  const armR = (s) => { const t = clamp(s / armLen, 0, 1); return t < 0.5 ? lerp(rUpper, rUpper * 0.8, t / 0.5) : t < 0.62 ? lerp(rUpper * 0.8, rUpper * 0.84, (t - 0.5) / 0.12) : lerp(rUpper * 0.84, rUpper * 0.55, (t - 0.62) / 0.38); };
  return { H, Y, pres, chestA, chestB, waistA, waistB, hipA, hipB, shoulderHalf, neckR, torso, ringAt, envelopeAt, rThigh, legNodes, legX, legR, rUpper, armLen, armDir, armTop, armPoint, armR, ratio: r };
}

const SKIN = ['#f1d3bd', '#e3b791', '#cd9a70', '#b07a52', '#8a5a3a', '#5c3b27'];
const HAIR = ['#1c1714', '#3a2a1e', '#6b4a2f', '#a8763e', '#7a2e1f', '#8f8f8f'];
const COVER = ['#252320', '#f4f1ea', '#d6c4a3', '#1f2a44', '#6d2433', '#a3b096'];
export const PALETTE = { SKIN, HAIR, COVER };

function mat(color, rough = 0.85, extra = {}) { return new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: 0, ...extra }); }

function buildBody(F, look) {
  const g = new THREE.Group();
  const skin = mat(SKIN[clamp(look.skin | 0, 0, SKIN.length - 1)], 0.72);
  const base = mat('#cbc4b6', 0.9);
  const add = (geo, m) => { const mesh = new THREE.Mesh(geo, m); g.add(mesh); return mesh; };
  const { Y, H } = F;
  add(loft(F.torso, 36), base);
  // neck and head
  const hh = Y.top - Y.chin, hc = [0, Y.chin + hh * 0.5, -F.chestB * 0.02], hr = [hh * 0.39, hh * 0.5, hh * 0.45];
  add(loft([node(0, Y.neck - 1.5, hc[2], F.neckR * 1.02), node(0, Y.chin + hh * 0.22, hc[2], F.neckR * 0.96)], 20), skin);
  const head = add(new THREE.SphereGeometry(1, 36, 24), skin); head.scale.set(hr[0], hr[1], hr[2]); head.position.set(hc[0], hc[1], hc[2]);
  const nose = add(new THREE.SphereGeometry(1, 12, 10), skin); nose.scale.set(hh * 0.055, hh * 0.085, hh * 0.07); nose.position.set(0, hc[1] - hh * 0.06, hc[2] + hr[2] * 0.97);
  [-1, 1].forEach((sd) => { const ear = add(new THREE.SphereGeometry(1, 10, 8), skin); ear.scale.set(hh * 0.04, hh * 0.09, hh * 0.06); ear.position.set(sd * hr[0] * 0.98, hc[1] - hh * 0.03, hc[2]); });
  // legs: base layer to mid thigh, skin below
  const cut = lerp(Y.knee, Y.crotch, 0.55);
  [-1, 1].forEach((sd) => {
    const all = smooth(F.legNodes.map(([y, r]) => node(sd * F.legX(y), y, 0, r, r * 1.04)), 3);
    const lower = all.filter((n) => n.c[1] <= cut + 0.01), upper = all.filter((n) => n.c[1] >= cut - 0.01);
    add(loft(lower, 22), skin); add(loft(upper, 22), base);
    const foot = add(new THREE.SphereGeometry(1, 16, 12), skin); foot.scale.set(0.029 * H, 0.024 * H, 0.074 * H); foot.position.set(sd * F.legX(Y.ankle), 0.024 * H, 0.035 * H);
    // arms
    const pts = [1, 0.82, 0.62, 0.5, 0.25, 0, -0.04].map((t) => { const s = t * F.armLen, p = F.armPoint(sd, s); return node(p[0], p[1], p[2], F.armR(Math.max(0, s))); });
    add(loft(smooth(pts, 3), 18), skin);
    const sh = add(new THREE.SphereGeometry(F.rUpper * 1.06, 16, 12), base); const st = F.armTop(sd); sh.position.set(st[0] - sd * F.rUpper * 0.15, st[1], st[2]);
    const hp = F.armPoint(sd, F.armLen + 0.045 * H), hand = add(new THREE.SphereGeometry(1, 14, 10), skin);
    hand.scale.set(F.rUpper * 0.5, 0.052 * H, F.rUpper * 0.72); hand.position.set(hp[0], hp[1], hp[2]); hand.rotation.z = sd * Math.asin(clamp(F.armDir(sd)[0] * sd, -1, 1));
  });
  // hair, head cover, beard: appearance only
  const hairM = mat(HAIR[clamp(look.hairColor | 0, 0, HAIR.length - 1)], 0.95);
  const shell = (scale, thetaLen, face = 0, m = hairM, thetaStart = 0) => {
    const geo = new THREE.SphereGeometry(1, 36, 22, face ? Math.PI / 2 + face : 0, face ? TAU - 2 * face : TAU, thetaStart, thetaLen);
    if (look.hairStyle === 'wavy' && m === hairM) { const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 + 0.035 * Math.sin(Math.atan2(z, x) * 9 + y * 7); p.setXYZ(i, x * k, y, z * k); } geo.computeVertexNormals(); }
    const mesh = add(geo, m); mesh.material.side = THREE.DoubleSide; mesh.scale.set(hr[0] * scale, hr[1] * scale, hr[2] * scale); mesh.position.set(hc[0], hc[1], hc[2]);
    return mesh;
  };
  if (look.cover) {
    const cm = mat(COVER[clamp(look.coverColor | 0, 0, COVER.length - 1)], 0.9, { side: THREE.DoubleSide });
    shell(1.1, Math.PI * 0.88, 0.8, cm);
    const top = shell(1.1, Math.PI * 0.36, 0, cm); top.rotation.x = -0.32;
    const sr = F.ringAt(Y.shoulder - 0.03 * H);
    add(loft(smooth([node(0, Y.shoulder - 0.055 * H, sr.z, F.shoulderHalf * 0.86, F.chestB * 1.02), node(0, Y.shoulder + 0.01 * H, sr.z, F.shoulderHalf * 0.74, F.chestB * 0.86), node(0, Y.neck + 0.2, hc[2], hr[0] * 1.12, hr[2] * 1.14), node(0, Y.chin + hh * 0.2, hc[2], hr[0] * 1.08, hr[2] * 1.1)], 3), 30), cm);
  } else if (look.hairLen !== 'none') {
    const len = look.hairLen, tied = look.hairStyle === 'tied', curly = look.hairStyle === 'curly';
    const cap = shell(curly ? 1.03 : 1.06, Math.PI * 0.44); cap.rotation.x = -0.3;
    if (len !== 'short' && !tied) shell(1.07, Math.PI * (len === 'long' ? 0.8 : 0.7), 1.02);
    if (len === 'long' && !tied) {
      const cyl = new THREE.CylinderGeometry(hr[0] * 1.08, hr[0] * 1.2, 0.2 * H, 24, 6, true, Math.PI / 2 + 0.45, Math.PI - 0.9);
      const back = add(cyl, hairM); back.rotation.y = Math.PI / 2; back.scale.z = 0.8; back.position.set(0, Y.chin - 0.07 * H, hc[2] - hr[2] * 0.12);
    }
    if (tied) { shell(1.05, Math.PI * 0.62, 1.15); const bun = add(new THREE.SphereGeometry(hr[0] * (len === 'short' ? 0.3 : 0.44), 16, 12), hairM); bun.position.set(0, hc[1] + hr[1] * 0.35, hc[2] - hr[2] * 1.08); }
    if (curly) {
      const n = len === 'short' ? 70 : len === 'medium' ? 120 : 170, inst = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(hh * 0.075, 1), hairM, n), d = new THREE.Object3D();
      let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      for (let i = 0; i < n; i++) {
        const maxTh = len === 'short' ? 0.5 : len === 'medium' ? 0.78 : 1.25, th = Math.acos(1 - rnd() * (1 - Math.cos(Math.PI * Math.min(maxTh, 0.95))));
        let ph = rnd() * TAU; const down = len === 'long' ? rnd() * rnd() * 0.16 * H : 0;
        if (th > Math.PI * 0.42) { ph = Math.PI / 2 + 1.0 + rnd() * (TAU - 2.0); }
        d.position.set(hc[0] - Math.cos(ph) * Math.sin(th) * hr[0] * 1.06, hc[1] + Math.cos(th) * hr[1] * 1.06 - down, hc[2] + Math.sin(ph) * Math.sin(th) * hr[2] * 1.06 - (th < 0.6 ? hr[2] * 0.12 : 0));
        d.scale.setScalar(0.8 + rnd() * 0.6); d.updateMatrix(); inst.setMatrixAt(i, d.matrix);
      }
      g.add(inst);
    }
  }
  if (look.beard && look.beard !== 'none') {
    const stub = look.beard === 'stubble', full = look.beard === 'full';
    const bm = mat(HAIR[clamp(look.beardColor | 0, 0, HAIR.length - 1)], 0.95, { side: THREE.DoubleSide, transparent: stub, opacity: stub ? 0.38 : 1 });
    const geo = new THREE.SphereGeometry(1, 28, 14, Math.PI / 2 - 1.2, 2.4, Math.PI * 0.6, Math.PI * (full ? 0.4 : 0.34));
    const b = add(geo, bm); const s = stub ? 1.012 : full ? 1.1 : 1.045;
    b.scale.set(hr[0] * s, hr[1] * s * (full ? 1.16 : 1), hr[2] * s); b.position.set(hc[0], hc[1] - (full ? hh * 0.02 : 0), hc[2]);
  }
  return g;
}

/* ---------------- garments ---------------- */
// spec = { role: 'top'|'outer'|'bottom'|'onepiece', type, hex, meas (cm, this size only), sheen }
// Layers are tracked so an outer piece always sits outside what is under it.
function makeSurface(F) {
  const layers = [];
  return {
    at(y) { const e = F.envelopeAt(y); let a = e.a, b = e.b; for (const l of layers) if (y >= l.y0 && y <= l.y1) { const r = l.at(y); a = Math.max(a, r.a); b = Math.max(b, r.b); } return { a, b, z: e.z }; },
    add(nodes) { const y0 = nodes[0].c[1], y1 = nodes[nodes.length - 1].c[1]; layers.push({ y0, y1, at: (y) => { for (let i = 1; i < nodes.length; i++) if (y <= nodes[i].c[1]) { const p = nodes[i - 1], q = nodes[i], t = (y - p.c[1]) / ((q.c[1] - p.c[1]) || 1); return { a: lerp(p.a, q.a, t), b: lerp(p.b, q.b, t) }; } const l = nodes[nodes.length - 1]; return { a: l.a, b: l.b }; } }); },
    sleeves: [],
  };
}
// One horizontal ring of cloth: the measured circumference hung around the body, never inside it.
function fitRing(y, C, ratio, surf, off) {
  const s = surf.at(y), minA = s.a + off, minB = s.b + off;
  let a = ellA(C, ratio), b = a * ratio, tight = false;
  if (ellC(minA, minB) >= C) { a = minA; b = minB; tight = true; }
  else if (a < minA) { a = minA; b = Math.max(minB, solveAxis(C, a, minB)); }
  else if (b < minB) { b = minB; a = Math.max(minA, solveAxis(C, b, minA)); }
  return { node: node(0, y, s.z * 0.7, a, b), tight };
}
const interp = (levels, y) => { if (y <= levels[0][0]) return levels[0][1]; for (let i = 1; i < levels.length; i++) if (y <= levels[i][0]) { const [y0, c0] = levels[i - 1], [y1, c1] = levels[i]; return lerp(c0, c1, (y - y0) / ((y1 - y0) || 1)); } return levels[levels.length - 1][1]; };

function buildUpper(spec, F, surf, material) {
  const { Y, H } = F, M = spec.meas, g = new THREE.Group(), notes = { tight: false, floor: false };
  const off = spec.role === 'outer' ? 0.9 : 0.5;
  const yTop = lerp(Y.shoulder, Y.neck, 0.8);
  let hemY = yTop - (M.length || 68);
  if (hemY < 1.5) { hemY = 1.5; notes.floor = true; }
  const chestC = M.chest || (F.chestA * 6.3), hemC = M.hem || chestC;
  const levels = [[hemY, hemC]];
  if (spec.role === 'onepiece' || hemY < Y.hip - 4) {
    if (M.hip && hemY < Y.hip) levels.push([Y.hip, M.hip]);
    if (M.waist && hemY < Y.waist) levels.push([Y.waist, M.waist]);
  }
  levels.push([Math.max(Y.chest, hemY + 1), chestC]);
  levels.sort((p, q) => p[0] - q[0]);
  const gap = spec.gap || 0, ratio = F.ratio.chest;
  const ys = []; for (let y = hemY; y < Y.armpit - 0.5; y += 3.2) ys.push(y); ys.push(Y.armpit);
  const nodes = ys.map((y) => { const r = fitRing(y, interp(levels, y), ratio, surf, off); if (r.tight && y > Y.waist - 2) notes.tight = true; return r.node; });
  // shoulders and neckline
  const gShoulder = Math.max((M.shoulder || F.shoulderHalf * 2) / 2, F.shoulderHalf + off * 0.4);
  const drop = clamp((gShoulder - F.shoulderHalf) * 0.55, 0, 7), yS = Y.shoulder - drop;
  const sS = surf.at(yS); nodes.push(node(0, yS, sS.z, Math.max(gShoulder * 0.97, sS.a + off), Math.max(sS.b + off + 0.6, nodes[nodes.length - 1].b * 0.74)));
  const yM = lerp(Math.max(yS, Y.shoulder), yTop, 0.5), sM = surf.at(yM); nodes.push(node(0, yM, sM.z, sM.a + off + 0.4, sM.b + off + 0.4));
  const sT = surf.at(yTop); nodes.push(node(0, yTop, sT.z, sT.a + off + (spec.wideNeck ? 2.2 : 0.5), sT.b + off + (spec.wideNeck ? 1.6 : 0.5)));
  const dense = smooth(nodes, 2);
  g.add(new THREE.Mesh(loft(dense, 40, gap), material));
  surf.add(dense);
  // sleeves follow the arm joint chain; their length and opening come from this size's measurements
  if (M.sleeve) {
    const start = Math.max(0, (gShoulder - F.shoulderHalf) / Math.max(0.2, Math.sin(15 * Math.PI / 180)) * 0.25);
    const len = Math.min(M.sleeve, F.armLen + 3 - start), rEnd = (M.sleeveOpen || 30) / TAU;
    const rTop = clamp((Y.shoulder - Y.armpit) * 0.62 + (chestC - F.chestA * 6.2) * 0.02, F.rUpper + 1.2, 17);
    const inner = surf.sleeves.slice();
    const rAt = (s) => { let r = Math.max(lerp(rTop, rEnd, clamp((s - start) / len, 0, 1)), F.armR(Math.max(0, s)) + 0.45); inner.forEach((fn) => { const ri = fn(s); if (ri) r = Math.max(r, ri + 0.5); }); return r; };
    surf.sleeves.push((s) => (s <= start + len ? rAt(s) : 0));
    [-1, 1].forEach((sd) => {
      const pts = []; const steps = Math.max(3, Math.round(len / 5));
      for (let i = steps; i >= 0; i--) { const s = start + (len * i) / steps, p = F.armPoint(sd, s); pts.push(node(p[0], p[1], p[2], rAt(s))); }
      const p0 = F.armPoint(sd, start - 4); pts.push(node(p0[0] - sd * 2.5, p0[1] + 1, p0[2], rTop * 0.96));
      g.add(new THREE.Mesh(loft(pts, 20), material));
    });
  }
  const top = dense[dense.length - 1];
  if (spec.hood) { const hood = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), material); hood.scale.set(F.neckR * 2.3, F.neckR * 1.9, F.neckR * 1.5); hood.position.set(0, Y.neck - F.neckR * 0.5, top.c[2] - top.b - F.neckR * 0.5); g.add(hood); }
  if (spec.collar) { g.add(new THREE.Mesh(loft([node(0, yTop - 0.3, top.c[2], top.a * 1.08, top.b * 1.1), node(0, yTop + 3.4, top.c[2], top.a * 0.98, top.b * 1.0)], 30, 0.7), material)); }
  if (spec.placket && !gap) {
    const pts = dense.map((n) => new THREE.Vector3(0, n.c[1], n.c[2] + n.b + 0.12));
    g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.35 })));
  }
  return { group: g, notes, hemY };
}

function buildLower(spec, F, surf, material) {
  const { Y } = F, M = spec.meas, g = new THREE.Group(), notes = { tight: false, floor: false };
  const off = 0.45, ratio = F.ratio.hip;
  const yTop = Math.min(Y.waist + 2, Y.crotch + (M.rise || 28) * 0.92);
  if (spec.type === 'skirt') {
    let hemY = yTop - (M.length || 70); if (hemY < 2) { hemY = 2; notes.floor = true; }
    const levels = [[hemY, M.hem || M.hip], [Math.max(hemY + 1, Y.hip), M.hip], [yTop, M.waist]].sort((p, q) => p[0] - q[0]);
    const ys = []; for (let y = hemY; y < yTop; y += 3.2) ys.push(y); ys.push(yTop);
    const nodes = smooth(ys.map((y) => { const r = fitRing(y, interp(levels, y), ratio, surf, off); if (r.tight && y >= Y.hip - 3) notes.tight = true; return r.node; }), 2);
    g.add(new THREE.Mesh(loft(nodes, 40), material)); surf.add(nodes);
    return { group: g, notes, hemY };
  }
  const yC = Y.crotch + 0.5;
  const levels = [[yC, M.hip * 0.985], [Y.hip, M.hip], [yTop, M.waist]];
  const ys = [yC]; for (let y = yC + 3; y < yTop; y += 3) ys.push(y); ys.push(yTop);
  const pelvis = smooth(ys.map((y) => { const r = fitRing(y, interp(levels, y), ratio, surf, off); if (r.tight && Math.abs(y - Y.hip) < 4) notes.tight = true; return r.node; }), 2);
  g.add(new THREE.Mesh(loft(pelvis, 40), material)); surf.add(pelvis);
  let endY = Y.crotch - (M.inseam || 76); if (endY < 1.5) { endY = 1.5; notes.floor = true; }
  const rT = Math.max((M.thigh || 62) / TAU, F.rThigh + off), rE = (M.legOpen || 40) / TAU;
  [-1, 1].forEach((sd) => {
    const pts = []; const steps = Math.max(3, Math.round((Y.crotch - endY) / 6));
    for (let i = 0; i <= steps; i++) { const y = lerp(endY, Y.crotch + 2.5, i / steps), t = clamp((Y.crotch - y) / Math.max(1, Y.crotch - endY), 0, 1); const r = Math.max(lerp(rT, rE, spec.type === 'jogger' ? Math.pow(t, 0.8) : t), F.legR(y) + off); pts.push(node(sd * Math.max(F.legX(y), r * 0.82), y, 0, r, r * 1.03)); }
    g.add(new THREE.Mesh(loft(pts, 24), material));
  });
  // legs join the surface as one envelope so long outer layers hang outside them
  const env = []; for (let y = endY; y <= Y.crotch; y += 4) { const t = clamp((Y.crotch - y) / Math.max(1, Y.crotch - endY), 0, 1), r = Math.max(lerp(rT, rE, t), F.legR(y) + off); env.push(node(0, y, 0, F.legX(y) + r, r * 1.03)); }
  if (env.length > 1) surf.add(env);
  return { group: g, notes, hemY: endY };
}

function buildGarment(spec, F, surf, ghost) {
  const material = ghost
    ? new THREE.MeshBasicMaterial({ color: 0xa92c20, transparent: true, opacity: 0.3, depthWrite: false, side: THREE.DoubleSide })
    : mat(spec.hex, spec.sheen ? 0.5 : 0.9, { side: THREE.DoubleSide });
  const built = spec.role === 'bottom' ? buildLower(spec, F, surf, material) : buildUpper(spec, F, surf, material);
  built.group.renderOrder = ghost ? 5 : 0;
  return built;
}
const ORDER = ['bottom', 'top', 'onepiece', 'outer'];

/* ---------------- stage ---------------- */
export class Stage {
  constructor(canvas, opts = {}) {
    this.canvas = canvas; this.opts = opts; this.yaw = 0; this.zoom = 1; this.tYaw = 0; this.tZoom = 1; this.H = 170;
    this.running = true; this.needs = false; this.raf = 0;
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'low-power' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(28, 1, 10, 3000);
    this.scene.add(new THREE.HemisphereLight(0xfff6e8, 0x8a8172, 1.5));
    const key = new THREE.DirectionalLight(0xffffff, 2.1); key.position.set(120, 260, 260); this.scene.add(key);
    const rim = new THREE.DirectionalLight(0xffffff, 0.9); rim.position.set(-180, 160, -220); this.scene.add(rim);
    this.root = new THREE.Group(); this.scene.add(this.root);
    this.bodyG = new THREE.Group(); this.wearG = new THREE.Group(); this.root.add(this.bodyG, this.wearG);
    // soft contact shadow under the feet
    const sc = document.createElement('canvas'); sc.width = sc.height = 128; const cx = sc.getContext('2d'), gr = cx.createRadialGradient(64, 64, 4, 64, 64, 62);
    gr.addColorStop(0, 'rgba(37,35,32,.34)'); gr.addColorStop(1, 'rgba(37,35,32,0)'); cx.fillStyle = gr; cx.fillRect(0, 0, 128, 128);
    const sh = new THREE.Mesh(new THREE.CircleGeometry(1, 40), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sc), transparent: true, depthWrite: false }));
    sh.rotation.x = -Math.PI / 2; sh.position.y = 0.05; this.shadow = sh; this.scene.add(sh);
    this._bind();
    this.resize();
  }
  _bind() {
    const c = this.canvas; this._ptr = new Map(); this._pinch = 0;
    this._down = (e) => { c.setPointerCapture(e.pointerId); this._ptr.set(e.pointerId, e.clientX); if (this._ptr.size === 2) this._pinch = this._dist(); };
    this._move = (e) => {
      if (!this._ptr.has(e.pointerId)) return;
      if (this._ptr.size === 1) { const dx = e.clientX - this._ptr.get(e.pointerId); this._ptr.set(e.pointerId, e.clientX); this.yaw = this.tYaw = this.yaw + dx * 0.011; this.request(); if (this.opts.onView) this.opts.onView(); }
      else { this._ptr.set(e.pointerId, e.clientX); const d = this._dist(); if (this._pinch) { this.zoom = this.tZoom = clamp(this.zoom * (this._pinch / Math.max(1, d)), 0.42, 1.25); this.request(); } this._pinch = d; }
    };
    this._up = (e) => { this._ptr.delete(e.pointerId); this._pinch = 0; };
    this._dist = () => { const v = [...this._ptr.values()]; return Math.abs(v[0] - v[1]); };
    this._key = (e) => {
      const k = e.key; let used = true;
      if (k === 'ArrowLeft') this.rotate(-15); else if (k === 'ArrowRight') this.rotate(15); else if (k === 'ArrowUp' || k === '+' || k === '=') this.zoomBy(-0.12); else if (k === 'ArrowDown' || k === '-') this.zoomBy(0.12);
      else if (k === 'Home' || k === '0') this.reset(); else used = false;
      if (used) e.preventDefault();
    };
    this._lost = (e) => { e.preventDefault(); this.lost = true; cancelAnimationFrame(this.raf); this.raf = 0; if (this.opts.onLost) this.opts.onLost(); };
    this._restored = () => { this.lost = false; this.request(); if (this.opts.onRestored) this.opts.onRestored(); };
    this._vis = () => { if (document.hidden) this.pause(); else this.resume(); };
    c.addEventListener('pointerdown', this._down); c.addEventListener('pointermove', this._move); c.addEventListener('pointerup', this._up); c.addEventListener('pointercancel', this._up);
    c.addEventListener('keydown', this._key); c.addEventListener('webglcontextlost', this._lost); c.addEventListener('webglcontextrestored', this._restored);
    document.addEventListener('visibilitychange', this._vis);
    if ('ResizeObserver' in window) { this._ro = new ResizeObserver(() => this.resize()); this._ro.observe(c.parentElement); }
    if ('IntersectionObserver' in window) { this._io = new IntersectionObserver(([en]) => { if (en.isIntersecting) this.resume(); else this.pause(); }); this._io.observe(c); }
  }
  resize() {
    const p = this.canvas.parentElement, w = Math.max(40, p.clientWidth), h = Math.max(40, p.clientHeight);
    this.renderer.setSize(w, h, false); this.camera.aspect = w / h; this.camera.updateProjectionMatrix(); this.request();
  }
  _clear(group) { group.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material) { if (o.material.map) o.material.map.dispose(); o.material.dispose(); } }); group.clear(); }
  // body: resolved measurements + appearance. Returns false when the numbers cannot be drawn.
  setBody(m, look, pose) {
    this._clear(this.bodyG);
    try { this.F = bodyFrame(m, look.pres, pose); this.bodyG.add(buildBody(this.F, look)); this.H = m.height; }
    catch (err) { console.error(err); this.F = null; return false; }
    this.shadow.scale.set(this.F.hipA * 2.1, this.F.hipA * 1.5, 1);
    this.request(); return true;
  }
  // items: garment specs. compare: optional second spec for one role, drawn as a see-through overlay.
  setOutfit(items, compare) {
    this._clear(this.wearG);
    const out = {};
    if (!this.F) return out;
    const surf = makeSurface(this.F);
    [...items].sort((p, q) => ORDER.indexOf(p.role) - ORDER.indexOf(q.role)).forEach((spec) => {
      try { const b = buildGarment(spec, this.F, surf, false); this.wearG.add(b.group); out[spec.role] = { ...b.notes, hemY: b.hemY }; }
      catch (err) { console.error(err); out[spec.role] = { failed: true }; }
    });
    if (compare) {
      try {
        const s2 = makeSurface(this.F);
        [...items].filter((x) => ORDER.indexOf(x.role) < ORDER.indexOf(compare.role)).sort((p, q) => ORDER.indexOf(p.role) - ORDER.indexOf(q.role)).forEach((spec) => buildGarment(spec, this.F, s2, true).group.traverse((o) => { if (o.geometry) o.geometry.dispose(); }));
        const b = buildGarment(compare, this.F, s2, true); b.group.scale.setScalar(1.004); this.wearG.add(b.group); out.compare = { ...b.notes, hemY: b.hemY };
      } catch (err) { console.error(err); }
    }
    this.request(); return out;
  }
  setView(name) { this.tYaw = name === 'back' ? Math.PI : name === 'side' ? -Math.PI / 2 : 0; const d = this.tYaw - this.yaw; this.yaw += Math.round(d / TAU) * TAU; this._tween(); }
  rotate(deg) { this.tYaw += (deg * Math.PI) / 180; this._tween(); }
  zoomBy(d) { this.tZoom = clamp(this.tZoom + d, 0.42, 1.25); this._tween(); }
  reset() { this.tYaw = 0; this.tZoom = 1; const d = this.tYaw - this.yaw; this.yaw += Math.round(d / TAU) * TAU; this._tween(); }
  viewName() { const a = ((this.tYaw % TAU) + TAU) % TAU; return a < 0.4 || a > TAU - 0.4 ? 'front' : Math.abs(a - Math.PI) < 0.4 ? 'back' : 'side'; }
  _tween() { if (this.opts.reduced && this.opts.reduced()) { this.yaw = this.tYaw; this.zoom = this.tZoom; } this.request(); if (this.opts.onView) this.opts.onView(); }
  request() { this.needs = true; if (!this.raf && this.running && !this.lost) this.raf = requestAnimationFrame(() => this._frame()); }
  _frame() {
    this.raf = 0;
    if (!this.running || this.lost) return;
    const dy = this.tYaw - this.yaw, dz = this.tZoom - this.zoom; let more = false;
    if (Math.abs(dy) > 0.002) { this.yaw += dy * 0.28; more = true; } else this.yaw = this.tYaw;
    if (Math.abs(dz) > 0.002) { this.zoom += dz * 0.28; more = true; } else this.zoom = this.tZoom;
    this._draw(); this.needs = false;
    if (more) this.raf = requestAnimationFrame(() => this._frame());
  }
  _draw() {
    const H = this.H, t = clamp((1 - this.zoom) / 0.58, 0, 1), aspect = this.camera.aspect;
    const fit = (H * 0.58) / Math.tan((this.camera.fov * Math.PI) / 360), wide = aspect < 0.62 ? 0.62 / aspect : 1;
    const dist = fit * this.zoom * wide, ty = lerp(H * 0.52, H * 0.7, t);
    this.root.rotation.y = this.yaw;
    this.camera.position.set(0, ty + H * 0.05, dist); this.camera.lookAt(0, ty, 0);
    this.renderer.render(this.scene, this.camera);
  }
  pause() { this.running = false; cancelAnimationFrame(this.raf); this.raf = 0; }
  resume() { if (this.running) return; this.running = true; if (this.needs || true) this.request(); }
  // PNG of the current view. Rendered and read in the same tick, so no preserved buffer is needed.
  snapshot() { this._draw(); return this.canvas.toDataURL('image/png'); }
  dispose() {
    this.pause(); const c = this.canvas;
    c.removeEventListener('pointerdown', this._down); c.removeEventListener('pointermove', this._move); c.removeEventListener('pointerup', this._up); c.removeEventListener('pointercancel', this._up);
    c.removeEventListener('keydown', this._key); c.removeEventListener('webglcontextlost', this._lost); c.removeEventListener('webglcontextrestored', this._restored);
    document.removeEventListener('visibilitychange', this._vis);
    if (this._ro) this._ro.disconnect(); if (this._io) this._io.disconnect();
    this._clear(this.bodyG); this._clear(this.wearG); this.shadow.geometry.dispose(); this.shadow.material.map.dispose(); this.shadow.material.dispose();
    this.renderer.dispose();
    try { this.renderer.forceContextLoss(); } catch { /* already gone */ }
  }
}
