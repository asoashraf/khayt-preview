// pages/looks.js : creator looks. A look is a list of real variants the shopper can size and add together.
import { html, raw, t, L, lang, addStrings, href, go, on, icon, store, toast, announce, openDialog, egp, fmtDate } from '../core.js';
import { LOOKS, CREATORS, getLook, getProduct, COLORS, liveProducts, sizeLabel, curPrice } from '../data.js';
import { available, colorAvailable, productAvailable, findVariant, addToBag, bagRaw, isLookSaved, toggleLook, measurements, fitPref } from '../shop.js';
import { recommend } from '../fit.js';
import { lookCard, lookVisual, lookTotal, crumbs, note, flyToBag, copyText, priceLine, sectionHead, exampleTag } from '../ui.js';
import { garmentSVG } from '../art.js';

addStrings({
  'lk.title': ['Looks', 'لوكات'], 'lk.sub': ['Outfits put together by creators from pieces that are in our fulfilment centre. Size each piece and add them in one go.', 'أطقم ركّبها صنّاع محتوى من قطع موجودة في مخزننا. اختار مقاس كل قطعة وضيفهم مرة واحدة.'],
  'lk.all': ['All creators', 'كل الصنّاع'], 'lk.creator': ['Creator', 'صانع المحتوى'], 'lk.byline': ['Looks by {name}', 'لوكات {name}'],
  'lk.drop.t': ['Drops', 'دروبات'], 'lk.drop.b': ['No drop is scheduled right now. A drop date appears here, in Cairo time, only after the stock has arrived at our fulfilment centre.', 'مفيش دروب متحدد دلوقتي. معاد الدروب بيظهر هنا بتوقيت القاهرة بعد ما البضاعة توصل مخزننا بس.'],
  'lk.drop.remind': ['Remind me about the next drop', 'فكّرني بالدروب الجاي'], 'lk.drop.on': ['Reminder is on for this device. It is separate from marketing messages.', 'التذكير شغال على الجهاز ده. وده غير رسايل التسويق.'],
  'lk.drop.off': ['Turn reminder off', 'اقفل التذكير'],
  'lk.paidNote': ['Paid partnership: the creator is paid for this look.', 'شراكة مدفوعة: صانع المحتوى بياخد مقابل عن اللوك ده.'], 'lk.unpaidNote': ['Not sponsored. The creator chose these pieces.', 'مش إعلان. صانع المحتوى هو اللي اختار القطع.'],
  'lk.styleNote': ['Style note', 'ملحوظة التنسيق'], 'lk.included': ['What is in this look', 'اللوك فيه إيه'], 'lk.totalAll': ['All {n} pieces: {total}', 'الـ{n} قطع كلهم: {total}'],
  'lk.include': ['Include {name}', 'ضيف {name}'], 'lk.color': ['Color', 'اللون'], 'lk.size': ['Size', 'المقاس'], 'lk.choose': ['Choose size', 'اختار المقاس'],
  'lk.sizeOut': ['{size}, sold out', '{size}، خلص'], 'lk.suggest': ['Suggested for you: {size}', 'المقترح ليك: {size}'], 'lk.onesize': ['One size', 'مقاس واحد'],
  'lk.out.color': ['Sold out in {color}.', 'خلص في اللون {color}.'], 'lk.out.all': ['This piece is sold out.', 'القطعة دي خلصت.'], 'lk.out.other': ['Other colors in stock are shown above.', 'الألوان التانية المتوفرة ظاهرة فوق.'],
  'lk.alt': ['Closest piece in stock: {name}', 'أقرب قطعة متوفرة: {name}'], 'lk.alt.use': ['Use it instead', 'استخدمها بدالها'], 'lk.alt.badge': ['Your swap, not the creator’s pick', 'تبديلك إنت، مش اختيار صانع المحتوى'], 'lk.alt.undo': ['Back to the original piece', 'ارجع للقطعة الأصلية'],
  'lk.inbag': ['In your bag', 'في شنطتك'], 'lk.3d': ['3D-ready', 'جاهز 3D'], 'lk.view': ['View item', 'شوف القطعة'],
  'lk.selTotal': ['Selected: {n} of {m} pieces', 'اختارت: {n} من {m} قطع'], 'lk.add': ['Add selected pieces to bag', 'ضيف القطع اللي اخترتها للشنطة'], 'lk.none': ['Select at least one piece.', 'اختار قطعة واحدة على الأقل.'],
  'lk.needSize': ['Choose a size for: {list}', 'اختار مقاس لـ: {list}'], 'lk.try': ['Try the look on your avatar', 'جرّب اللوك على الأفاتار بتاعك'], 'lk.try.note': ['{n} of {m} pieces are 3D-ready. The rest are shown as a list.', '{n} من {m} قطع جاهزين 3D. الباقي بيظهر كقايمة.'],
  'lk.save': ['Save look', 'احفظ اللوك'], 'lk.saved': ['Look saved', 'اللوك محفوظ'], 'lk.savedToast': ['Look saved on this device', 'اللوك اتحفظ على الجهاز ده'], 'lk.unsavedToast': ['Look removed from saved', 'اللوك اتشال من المحفوظات'],
  'lk.added': ['{n} pieces added to bag', '{n} قطع اتضافوا للشنطة'], 'lk.added1': ['1 piece added to bag', 'قطعة واحدة اتضافت للشنطة'],
  'lk.part.t': ['Some pieces can’t be added', 'فيه قطع مش هينفع تتضاف'], 'lk.part.b': ['{ok} of {all} selected pieces can go in your bag now.', '{ok} من {all} قطع اخترتها ينفع يتضافوا دلوقتي.'],
  'lk.part.cant': ['Can’t be added', 'مش هتتضاف'], 'lk.part.can': ['Will be added', 'هتتضاف'], 'lk.part.go': ['Add {n} available pieces', 'ضيف الـ{n} المتوفرين'], 'lk.part.back': ['Go back and change', 'ارجع وعدّل'],
  'lk.part.none': ['None of the selected pieces can be added right now. Nothing was changed in your bag.', 'ولا قطعة من اللي اخترتهم ينفع تتضاف دلوقتي. شنطتك زي ما هي.'],
  'lk.r.soldout': ['sold out in this size', 'خلص في المقاس ده'], 'lk.r.cap': ['you already have the most we can sell', 'معاك أقصى كمية'], 'lk.more': ['More looks', 'لوكات تانية'], 'lk.addShort': ['Add to bag', 'ضيف للشنطة'],
  'lk.media': ['Still image. A video, when a look has one, plays only when you press play and has captions.', 'صورة ثابتة. لو اللوك فيه فيديو بيشتغل لما تدوس تشغيل بس وبيبقى عليه ترجمة.'],
});

// Selection state per look, kept in memory so it survives a language switch and a refresh of the view.
const SEL = {};
function selFor(look) {
  if (!SEL[look.slug]) {
    SEL[look.slug] = look.pieces.map((pc) => {
      const p = getProduct(pc.slug);
      return { orig: pc.slug, slug: pc.slug, color: pc.color, size: p.sizes.length === 1 ? p.sizes[0] : null, on: colorAvailable(p, pc.color) > 0 };
    });
  }
  return SEL[look.slug];
}
function closestAlt(p, taken) {
  return liveProducts().filter((x) => x.slug !== p.slug && !taken.includes(x.slug) && x.layer === p.layer && x.cat === p.cat && productAvailable(x) > 0)
    .sort((a, b) => (b.dept === p.dept) - (a.dept === p.dept) || Math.abs(curPrice(a) - curPrice(p)) - Math.abs(curPrice(b) - curPrice(p)))[0] || null;
}

function listView(ctx) {
  const by = ctx.query.get('by');
  const cr = by ? CREATORS[by] : null;
  const list = LOOKS.filter((l) => !cr || l.creator === by);
  const remind = store.get('dropReminder', false);
  return {
    title: cr ? t('lk.byline', { name: L(cr.n) }) : t('lk.title'), cls: 'page-looks',
    html: html`<div class="container">
      ${crumbs([{ label: t('c.home'), href: href('') }, ...(cr ? [{ label: t('lk.title'), href: href('looks') }, { label: L(cr.n) }] : [{ label: t('lk.title') }])])}
      <h1 class="page-title">${cr ? t('lk.byline', { name: L(cr.n) }) : t('lk.title')}</h1>
      <p class="page-sub">${cr ? L(cr.bio) : t('lk.sub')}</p>
      <nav class="chips cat-tabs" aria-label="${t('lk.creator')}"><a class="chip${cr ? '' : ' is-on'}" href="${href('looks')}" ${cr ? '' : raw('aria-current="page"')}>${t('lk.all')}</a>
        ${Object.entries(CREATORS).map(([id, c]) => html`<a class="chip${by === id ? ' is-on' : ''}" href="${href('looks', { by: id })}" ${by === id ? raw('aria-current="page"') : ''}>${L(c.n)}</a>`)}</nav>
      <div class="lgrid lgrid-3 looks-grid">${list.map((l) => lookCard(l))}</div>
      <section class="sec drops" aria-labelledby="drops-h"><div class="sec-head"><h2 id="drops-h" class="sec-title">${t('lk.drop.t')}</h2></div>
        <p class="page-sub">${t('lk.drop.b')}</p>
        ${remind ? html`${note(t('lk.drop.on'), 'ok')}<button type="button" class="btn-text" id="drop-remind">${t('lk.drop.off')}</button>` : html`<button type="button" class="btn" id="drop-remind">${icon('clock', 'ic-s')}${t('lk.drop.remind')}</button>`}
      </section></div>`,
    mount(el) { on(el, 'click', '#drop-remind', () => { store.set('dropReminder', !remind); ctx.refresh(); }); },
  };
}

export default function (ctx) {
  if (!ctx.parts[1]) return listView(ctx);
  const look = getLook(ctx.parts[1]);
  if (!look) return null;
  const cr = CREATORS[look.creator];
  const sel = selFor(look);
  const body = measurements(); const pref = fitPref();
  const bag = bagRaw();
  const rows = sel.map((s, i) => {
    const p = getProduct(s.slug);
    const v = s.size ? findVariant(p, s.color, s.size) : null;
    const colorOut = colorAvailable(p, s.color) === 0;
    const allOut = productAvailable(p) === 0;
    const rec = body ? recommend(p, body, pref, s.color) : null;
    return { s, i, p, v, colorOut, allOut, rec, swapped: s.slug !== s.orig, inBag: v ? bag.some((l) => l.sku === v.sku) : false, alt: (colorOut || allOut) && s.slug === s.orig ? closestAlt(p, sel.map((x) => x.slug)) : null };
  });
  const chosen = rows.filter((r) => r.s.on);
  const selTotal = chosen.reduce((a, r) => a + curPrice(r.p), 0);
  const n3d = rows.filter((r) => r.p.three).length;
  const savedNow = isLookSaved(look.slug);
  const others = LOOKS.filter((l) => l.slug !== look.slug).slice(0, 3);

  const piece = (r) => {
    const { s, i, p } = r;
    const name = L(p.name);
    return html`<li class="lpiece${r.s.on ? '' : ' is-off'}" id="piece-${i}">
      <label class="lpiece-check"><input type="checkbox" id="pc-on-${i}" data-on="${i}" ${s.on ? 'checked' : ''} ${r.allOut ? 'disabled' : ''}><span class="sr-only">${t('lk.include', { name })}</span></label>
      <a class="lpiece-thumb" href="${href('product/' + p.slug, { color: s.color, size: s.size })}" tabindex="-1" aria-hidden="true">${garmentSVG(p, s.color, 'front', { decorative: true })}</a>
      <div class="lpiece-main">
        <p class="lpiece-brand"><a href="${href('brands/' + p.brand)}">${L(p.brandObj.n)}</a>${p.three ? html` <span class="badge badge-3d">${icon('cube', 'ic-xs')}${t('badge.3d')}</span>` : ''}</p>
        <h3 class="lpiece-name"><a href="${href('product/' + p.slug, { color: s.color, size: s.size })}">${name}</a></h3>
        <p class="lpiece-price">${priceLine(p)}</p>
        ${r.swapped ? html`<p class="lpiece-flag">${icon('swap', 'ic-xs')} ${t('lk.alt.badge')} · <button type="button" class="btn-text btn-inline" data-unswap="${i}">${t('lk.alt.undo')}</button></p>` : ''}
        <div class="lpiece-opts">
          <fieldset class="opt-group opt-s"><legend>${t('lk.color')}: ${L(COLORS[s.color].n)}</legend><div class="swatch-row swatch-row-s">
            ${p.colors.map((c) => { const out = colorAvailable(p, c) === 0; return html`<label class="swatch${out ? ' is-out' : ''}" title="${L(COLORS[c].n)}"><input type="radio" name="color-${i}" id="pc-c-${i}-${c}" data-color="${i}" value="${c}" ${c === s.color ? 'checked' : ''}><span class="sw" style="background:${COLORS[c].hex}"></span><span class="sr-only">${L(COLORS[c].n)}${out ? ', ' + t('badge.soldout') : ''}</span></label>`; })}</div></fieldset>
          ${p.sizes.length === 1 ? html`<p class="muted small">${t('lk.onesize')}</p>` : html`<div class="field field-s${r.err ? ' has-error' : ''}"><label for="pc-size-${i}">${t('lk.size')}</label>
            <select id="pc-size-${i}" data-size="${i}"><option value="">${t('lk.choose')}</option>
              ${p.sizes.map((z) => { const out = available(findVariant(p, s.color, z).sku) === 0; return html`<option value="${z}" ${z === s.size ? 'selected' : ''} ${out ? 'disabled' : ''}>${out ? t('lk.sizeOut', { size: z }) : z}</option>`; })}</select>
            ${r.rec && (r.rec.status === 'ok' || r.rec.status === 'between') ? html`<p class="hint">${icon('ruler', 'ic-xs')} ${r.rec.status === 'ok' ? t('lk.suggest', { size: r.rec.size }) : t('fit.between', { a: r.rec.a.size, b: r.rec.b.size })}</p>` : ''}</div>`}
        </div>
        ${r.allOut ? html`<p class="lpiece-flag is-warn">${icon('alert', 'ic-xs')} ${t('lk.out.all')}</p>` : r.colorOut ? html`<p class="lpiece-flag is-warn">${icon('alert', 'ic-xs')} ${t('lk.out.color', { color: L(COLORS[s.color].n) })} ${t('lk.out.other')}</p>` : ''}
        ${r.alt ? html`<p class="lpiece-alt">${t('lk.alt', { name: L(r.alt.name) })} · ${egp(curPrice(r.alt))} <button type="button" class="btn btn-s" data-swap="${i}" data-alt="${r.alt.slug}">${t('lk.alt.use')}</button></p>` : ''}
        ${r.inBag ? html`<p class="lpiece-flag is-ok">${icon('check', 'ic-xs')} ${t('lk.inbag')}</p>` : ''}
      </div></li>`;
  };

  return {
    title: L(look.n), cls: 'page-look has-buybar',
    html: html`<div class="container">
      ${crumbs([{ label: t('c.home'), href: href('') }, { label: t('lk.title'), href: href('looks') }, { label: L(look.n) }])}
      <div class="look">
        <div class="look-media"><div class="look-visual">${lookVisual(look)}</div><p class="muted small">${t('lk.media')}</p></div>
        <div class="look-panel">
          <p class="kicker"><a href="${href('looks', { by: look.creator })}">${t('look.by', { name: L(cr.n) })}</a></p>
          <h1 class="look-title">${L(look.n)}</h1>
          <p class="look-disclosure">${look.paid ? html`<span class="tag-paid">${t('look.paid')}</span> ${t('lk.paidNote')}` : t('lk.unpaidNote')}</p>
          <p class="look-total">${raw(t('lk.totalAll', { n: look.pieces.length, total: egp(lookTotal(look)).s }))}</p>
          <div class="look-note"><h2 class="h-small">${t('lk.styleNote')}</h2><p>${L(look.note)}</p></div>
          <div class="row look-actions">
            <a class="btn btn-ink" href="${href('fitting-room', { look: look.slug })}">${icon('cube', 'ic-s')}${t('lk.try')}</a>
            <button type="button" class="btn save-btn${savedNow ? ' is-on' : ''}" id="look-save" aria-pressed="${savedNow ? 'true' : 'false'}">${icon('heart', 'ic-s')}<span>${savedNow ? t('lk.saved') : t('lk.save')}</span></button>
            <button type="button" class="btn-text" id="look-share">${icon('share', 'ic-s')}${t('c.share')}</button>
          </div>
          <p class="muted small">${t('lk.try.note', { n: n3d, m: rows.length })}</p>

          <h2 class="h-small look-h">${t('lk.included')}</h2>
          <div class="error-summary" id="look-err" role="alert" tabindex="-1" hidden></div>
          <ul class="lpieces">${rows.map(piece)}</ul>
          <div class="look-buy" id="look-buy">
            <p class="look-sel"><span>${t('lk.selTotal', { n: chosen.length, m: rows.length })}</span><strong>${egp(selTotal)}</strong></p>
            <button type="button" class="btn btn-primary btn-block" id="look-add" data-lookadd="1">${icon('bag', 'ic-s')}${t('lk.add')}</button>
          </div>
        </div>
      </div>
      <section class="sec">${sectionHead(t('lk.more'), href('looks'))}<div class="lgrid lgrid-3">${others.map((l) => lookCard(l))}</div></section>
    </div>
    <div class="buybar" id="buybar" hidden><div class="container buybar-row">
      <div class="buybar-info"><span class="buybar-name">${t('lk.selTotal', { n: chosen.length, m: rows.length })}</span><span class="buybar-sub">${egp(selTotal)}</span></div>
      <button type="button" class="btn btn-primary" data-lookadd="1">${t('lk.addShort')}</button></div></div>`,
    mount(el) {
      on(el, 'change', '[data-on]', (e, cb) => { sel[+cb.dataset.on].on = cb.checked; ctx.refresh(); });
      on(el, 'change', '[data-color]', (e, r) => { const s = sel[+r.dataset.color]; const p = getProduct(s.slug); s.color = r.value; if (s.size && available(findVariant(p, s.color, s.size).sku) === 0 && p.sizes.length > 1) s.size = null; if (colorAvailable(p, s.color) > 0) s.on = true; ctx.refresh(); });
      on(el, 'change', '[data-size]', (e, sl) => { const s = sel[+sl.dataset.size]; s.size = sl.value || null; if (s.size) s.on = true; ctx.refresh(); });
      on(el, 'click', '[data-swap]', (e, b) => { const s = sel[+b.dataset.swap]; const alt = getProduct(b.dataset.alt); s.slug = alt.slug; s.color = alt.colors.find((c) => colorAvailable(alt, c) > 0) || alt.colors[0]; s.size = alt.sizes.length === 1 ? alt.sizes[0] : null; s.on = true; ctx.refresh(); });
      on(el, 'click', '[data-unswap]', (e, b) => { const i = +b.dataset.unswap; const orig = look.pieces[i]; const p = getProduct(orig.slug); sel[i] = { orig: orig.slug, slug: orig.slug, color: orig.color, size: p.sizes.length === 1 ? p.sizes[0] : null, on: colorAvailable(p, orig.color) > 0 }; ctx.refresh(); });
      on(el, 'click', '#look-save', () => { const nowOn = toggleLook(look.slug); toast(t(nowOn ? 'lk.savedToast' : 'lk.unsavedToast')); ctx.refresh(); });
      on(el, 'click', '#look-share', () => copyText(location.href));
      on(el, 'click', '[data-lookadd]', (e, btn) => {
        const errBox = el.querySelector('#look-err');
        const showErr = (msg, focusId) => { errBox.innerHTML = html`<p>${msg}</p>`.s; errBox.hidden = false; errBox.scrollIntoView({ block: 'center' }); const f = focusId && el.querySelector(focusId); (f || errBox).focus({ preventScroll: true }); announce(msg); };
        errBox.hidden = true;
        if (!chosen.length) { showErr(t('lk.none')); return; }
        const missing = chosen.filter((r) => !r.s.size);
        if (missing.length) { showErr(t('lk.needSize', { list: missing.map((r) => L(r.p.name)).join(lang() === 'ar' ? '، ' : ', ') }), '#pc-size-' + missing[0].i); return; }
        // verify every variant first, then add; an incomplete set needs the shopper's approval
        const checks = chosen.map((r) => { const have = (bagRaw().find((l) => l.sku === r.v.sku) || { qty: 0 }).qty; const av = available(r.v.sku); return { r, ok: av > 0 && have < Math.min(av, 5), why: av <= 0 ? 'soldout' : 'cap' }; });
        const good = checks.filter((c) => c.ok), bad = checks.filter((c) => !c.ok);
        const commit = () => {
          let n = 0;
          good.forEach((c) => { if (addToBag(c.r.v.sku, 1).ok) n++; });
          if (n) { flyToBag(btn); const msg = n === 1 ? t('lk.added1') : t('lk.added', { n }); toast(msg, { action: { label: t('bag.view'), fn: () => go('bag') } }); announce(msg); }
          ctx.refresh();
        };
        if (!bad.length) { commit(); return; }
        const line = (c) => html`<li><strong>${L(c.r.p.name)}</strong>, ${L(COLORS[c.r.s.color].n)}, ${sizeLabel(c.r.s.size, lang())}${c.ok ? '' : html` <span class="muted">(${t('lk.r.' + c.why)})</span>`}</li>`;
        openDialog({
          title: t('lk.part.t'), id: 'partial-dialog',
          body: html`<p>${good.length ? t('lk.part.b', { ok: good.length, all: checks.length }) : t('lk.part.none')}</p>
            <h3 class="h-small">${t('lk.part.cant')}</h3><ul class="bullets">${bad.map(line)}</ul>
            ${good.length ? html`<h3 class="h-small">${t('lk.part.can')}</h3><ul class="bullets">${good.map(line)}</ul>` : ''}`,
          footer: html`<button type="button" class="btn" data-close="1" data-autofocus>${t('lk.part.back')}</button>${good.length ? html`<button type="button" class="btn btn-primary" id="part-go">${t('lk.part.go', { n: good.length })}</button>` : ''}`,
          onMount(panel, close) { const go2 = panel.querySelector('#part-go'); if (go2) go2.addEventListener('click', () => { close(); commit(); }); },
        });
      });
      const bar = el.querySelector('#buybar'), buyEl = el.querySelector('#look-buy');
      if ('IntersectionObserver' in window) { this._io = new IntersectionObserver(([en]) => { bar.hidden = en.isIntersecting; }); this._io.observe(buyEl); }
    },
    unmount() { if (this._io) this._io.disconnect(); },
  };
}
