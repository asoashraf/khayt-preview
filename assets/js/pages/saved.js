// pages/saved.js : saved items, looks and fitting-room outfits. Everything here lives on this device.
import { html, raw, t, L, lang, addStrings, href, on, icon, store, toast, announce, egp, fmtDate } from '../core.js';
import { getProduct, getLook, COLORS, curPrice, sizeLabel } from '../data.js';
import { saved, productAvailable, deleteOutfit, toggleLook } from '../shop.js';
import { productCard, lookCard, emptyState, note } from '../ui.js';
import { garmentSVG } from '../art.js';

addStrings({
  'sv.title': ['Saved', 'المحفوظات'], 'sv.sub': ['Kept on this device. No account needed.', 'محفوظة على الجهاز ده. مش محتاج حساب.'],
  'sv.items': ['Saved pieces', 'القطع المحفوظة'], 'sv.looks': ['Saved looks', 'اللوكات المحفوظة'], 'sv.outfits': ['Outfits from the Fitting Room', 'لبس من غرفة القياس'],
  'sv.empty.t': ['Nothing saved yet', 'مفيش حاجة محفوظة لسه'], 'sv.empty.b': ['Tap the heart on any piece or look, or save an outfit in the Fitting Room.', 'دوس على القلب في أي قطعة أو لوك، أو احفظ لبس من غرفة القياس.'],
  'sv.empty.shop': ['Browse the shop', 'اتفرّج على المحل'], 'sv.empty.looks': ['See the looks', 'شوف اللوكات'],
  'sv.flag.down': ['Price went down since you saved it. Was {was}.', 'السعر نزل من ساعة ما حفظته. كان {was}.'], 'sv.flag.up': ['Price went up since you saved it. Was {was}.', 'السعر زاد من ساعة ما حفظته. كان {was}.'],
  'sv.flag.out': ['Sold out right now. It stays saved, and you can ask for an alert on its page.', 'خلص دلوقتي. هيفضل محفوظ، وتقدر تطلب تنبيه من صفحته.'],
  'sv.flag.gone': ['No longer sold. Open it to see the closest pieces.', 'مبقاش بيتباع. افتحه عشان تشوف أقرب قطع ليه.'],
  'sv.flag.missing': ['This item is no longer in the catalogue.', 'القطعة دي مبقتش في الكتالوج.'],
  'sv.look.remove': ['Remove {name} from saved looks', 'شيل {name} من اللوكات المحفوظة'], 'sv.look.removed': ['Look removed from saved', 'اللوك اتشال من المحفوظات'],
  'sv.outfit.pieces': ['{n} pieces', '{n} قطع'], 'sv.outfit.saved': ['Saved {date}', 'اتحفظ {date}'], 'sv.outfit.open': ['Open in the Fitting Room', 'افتحه في غرفة القياس'],
  'sv.outfit.delete': ['Delete {name}', 'امسح {name}'], 'sv.outfit.deleted': ['Outfit deleted', 'اللبس اتمسح'], 'sv.outfit.note': ['Outfits store products, colors and sizes only. No measurements.', 'اللبس المحفوظ فيه المنتجات والألوان والمقاسات بس. من غير قياسات.'],
  'sv.outfit.partial': ['{n} of these pieces is not available now.', '{n} من القطع دي مش متوفرة دلوقتي.'],
  'sv.account.t': ['Want these on another device?', 'عايزهم على جهاز تاني؟'], 'sv.account.b': ['Signing in is optional. Syncing saved items is a choice you make in your account, never automatic.', 'تسجيل الدخول اختياري. مزامنة المحفوظات اختيار بتاخده من حسابك، ومش بتحصل لوحدها.'], 'sv.account.btn': ['Account options', 'اختيارات الحساب'],
});

export default function (ctx) {
  const s = saved();
  const items = (s.items || []).map((i) => ({ i, p: getProduct(i.slug) }));
  const looks = (s.looks || []).map(getLook).filter(Boolean);
  const outfits = s.outfits || [];
  const nothing = !items.length && !looks.length && !outfits.length;

  const flag = ({ i, p }) => {
    if (!p) return note(t('sv.flag.missing'), 'warn');
    if (p.archived) return note(t('sv.flag.gone'), 'warn');
    const out = [];
    if (productAvailable(p) === 0) out.push(note(t('sv.flag.out'), 'warn'));
    const now = curPrice(p);
    if (i.priceP && i.priceP !== now) out.push(html`<p class="note note-${now < i.priceP ? 'ok' : 'warn'}">${icon('info', 'ic-s')}<span>${raw(t(now < i.priceP ? 'sv.flag.down' : 'sv.flag.up', { was: egp(i.priceP).s }))}</span></p>`);
    return out;
  };
  const outfitCard = (o) => {
    const pcs = (o.pieces || []).map((pc) => ({ pc, p: getProduct(pc.slug) })).filter((x) => x.p);
    const total = pcs.reduce((sum, x) => sum + curPrice(x.p), 0);
    const missing = pcs.filter((x) => x.p.archived || productAvailable(x.p) === 0).length;
    const param = pcs.filter((x) => !x.p.archived).map((x) => `${x.pc.slug}.${x.pc.color}.${x.pc.size}`).join(',');
    return html`<li class="sv-outfit" id="sv-o-${o.id}">
      <div class="sv-outfit-art" aria-hidden="true">${pcs.slice(0, 3).map((x) => garmentSVG(x.p, x.pc.color, 'front', { decorative: true }))}</div>
      <div class="sv-outfit-main">
        <h3 class="sv-outfit-name" dir="auto">${o.name}</h3>
        <p class="muted small">${t('sv.outfit.pieces', { n: pcs.length })} · ${egp(total)} · ${t('sv.outfit.saved', { date: fmtDate(o.at) })}</p>
        <ul class="sv-outfit-list">${pcs.map((x) => html`<li><a href="${href('product/' + x.p.slug, { color: x.pc.color, size: x.p.sizes.length > 1 ? x.pc.size : null })}">${L(x.p.name)}</a> · ${L(COLORS[x.pc.color].n)} · <bdi>${sizeLabel(x.pc.size, lang())}</bdi></li>`)}</ul>
        ${missing ? note(t('sv.outfit.partial', { n: missing }), 'warn') : ''}
        <div class="row">
          ${param ? html`<a class="btn btn-s btn-ink" href="${href('fitting-room', { outfit: param })}">${icon('cube', 'ic-s')}${t('sv.outfit.open')}</a>` : ''}
          <button type="button" class="btn-text" id="sv-del-${o.id}" data-del-outfit="${o.id}" aria-label="${t('sv.outfit.delete', { name: o.name })}">${icon('trash', 'ic-s')}${t('c.remove')}</button>
        </div>
      </div></li>`;
  };

  return {
    title: t('sv.title'), cls: 'page-saved',
    html: html`<div class="container">
      <h1 class="page-title">${t('sv.title')}</h1>
      <p class="page-sub">${t('sv.sub')}</p>
      ${nothing ? emptyState({ ic: 'heart', title: t('sv.empty.t'), body: t('sv.empty.b'), actions: html`<a class="btn btn-primary" href="${href('shop')}">${t('sv.empty.shop')}</a><a class="btn" href="${href('looks')}">${t('sv.empty.looks')}</a><a class="btn" href="${href('fitting-room')}">${t('nav.fitting')}</a>` }) : ''}
      ${items.length ? html`<section class="sec" aria-labelledby="sv-items-h"><div class="sec-head"><h2 class="sec-title" id="sv-items-h">${t('sv.items')} <span class="muted">(${items.length})</span></h2></div>
        <div class="pgrid">${items.map((x) => html`<div class="sv-item">${x.p ? productCard(x.p, { color: x.i.color }) : ''}${flag(x)}</div>`)}</div></section>` : ''}
      ${looks.length ? html`<section class="sec" aria-labelledby="sv-looks-h"><div class="sec-head"><h2 class="sec-title" id="sv-looks-h">${t('sv.looks')} <span class="muted">(${looks.length})</span></h2></div>
        <div class="lgrid lgrid-3">${looks.map((l) => html`<div class="sv-look">${lookCard(l)}<button type="button" class="btn-text" id="sv-lk-${l.slug}" data-unlook="${l.slug}" aria-label="${t('sv.look.remove', { name: L(l.n) })}">${icon('trash', 'ic-s')}${t('c.remove')}</button></div>`)}</div></section>` : ''}
      ${outfits.length ? html`<section class="sec" aria-labelledby="sv-out-h"><div class="sec-head"><h2 class="sec-title" id="sv-out-h">${t('sv.outfits')} <span class="muted">(${outfits.length})</span></h2></div>
        <p class="muted small">${icon('lock', 'ic-xs')} ${t('sv.outfit.note')}</p>
        <ul class="sv-outfits">${outfits.map(outfitCard)}</ul></section>` : ''}
      ${nothing ? '' : html`<section class="sec sv-account"><div class="sec-head"><h2 class="sec-title">${t('sv.account.t')}</h2></div><p class="muted">${t('sv.account.b')}</p><a class="btn btn-s" href="${href('account')}">${t('sv.account.btn')}</a></section>`}
    </div>`,
    mount(el) {
      this._onSaved = () => ctx.refresh();
      window.addEventListener('app:saved', this._onSaved);
      on(el, 'click', '[data-unlook]', (e, b) => {
        const slug = b.dataset.unlook;
        toggleLook(slug); ctx.refresh();
        toast(t('sv.look.removed'), { action: { label: t('c.undo'), fn: () => { toggleLook(slug); ctx.refresh(); } } }); announce(t('sv.look.removed'));
      });
      on(el, 'click', '[data-del-outfit]', (e, b) => {
        const all = saved(), idx = all.outfits.findIndex((o) => o.id === b.dataset.delOutfit), gone = all.outfits[idx];
        if (!gone) return;
        deleteOutfit(gone.id); ctx.refresh();
        toast(t('sv.outfit.deleted'), { action: { label: t('c.undo'), fn: () => { const cur = saved(); if (!cur.outfits.some((o) => o.id === gone.id)) { cur.outfits.splice(Math.min(idx, cur.outfits.length), 0, gone); store.set('saved', cur); ctx.refresh(); } } } });
        announce(t('sv.outfit.deleted'));
      });
    },
    unmount() { window.removeEventListener('app:saved', this._onSaved); },
  };
}
