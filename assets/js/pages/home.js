// home.js : one shoppable look first, then the 3D example, new arrivals, categories, a brand and the promise.
import { html, raw, t, L, addStrings, href, egp, icon, on, go, store } from '../core.js';
import { LOOKS, CREATORS, CATEGORIES, BRANDS, liveProducts, getProduct, COLORS } from '../data.js';
import { productAvailable, district, isCovered } from '../shop.js';
import { productCard, lookCard, lookVisual, lookTotal, sectionHead, promiseStrip, brandMark, note, openDistrictDialog } from '../ui.js';
import { garmentSVG } from '../art.js';

addStrings({
  'home.title': ['Egyptian labels, tried on in 3D', 'براندات مصرية تجرّبها 3D'],
  'home.kicker': ['This week’s look', 'لوك الأسبوع'],
  'home.shopLook': ['Shop the look', 'اشتري اللوك'],
  'home.tryLook': ['Try it on your avatar', 'جرّبه على الأفاتار بتاعك'],
  'home.from': ['{n} pieces, {total} for all', '{n} قطع، {total} للكل'],
  'home.search': ['Search', 'بحث'],
  'home.3d.kicker': ['3D Fitting Room', 'غرفة القياس 3D'],
  'home.3d.title': ['See it on a body shaped like yours', 'شوفه على جسم بمقاساتك'],
  'home.3d.body': ['Type your height, chest, waist and hips, or start with the default body. Turn it around, compare two sizes and get a size suggestion that comes from the garment’s real measurements.', 'اكتب طولك وقياس الصدر والوسط والأرداف، أو ابدأ بالجسم الافتراضي. لفّه وقارن مقاسين وخد ترشيح مقاس مبني على قياسات القطعة الحقيقية.'],
  'home.3d.cta': ['Try on your avatar', 'جرّب على الأفاتار بتاعك'],
  'home.3d.how': ['How 3D works', 'الـ3D بيشتغل إزاي'],
  'home.3d.count': ['{n} styles are 3D-ready today', '{n} موديل جاهز 3D النهارده'],
  'home.3d.p1': ['No photo upload, no AI', 'من غير رفع صور ومن غير ذكاء اصطناعي'],
  'home.3d.p2': ['Measurements stay on your device', 'القياسات بتفضل على جهازك'],
  'home.3d.p3': ['You can buy without ever opening it', 'تقدر تشتري من غير ما تفتحه خالص'],
  'home.new': ['New in', 'وصل جديد'], 'home.looks': ['Looks to shop', 'لوكات تتسوّقها'], 'home.looks.k': ['Styled by creators', 'تنسيق صنّاع محتوى'],
  'home.cats': ['Shop by category', 'تسوّق بالقسم'], 'home.cat.n': ['{n} styles', '{n} موديل'],
  'home.brand.k': ['Brand spotlight', 'براند تحت الضوء'], 'home.brand.all': ['All brands A to Z', 'كل البراندات'], 'home.brand.shop': ['Shop {name}', 'تسوّق {name}'],
  'home.brand.since': ['Since {y}', 'من {y}'],
  'home.nocover': ['We don’t deliver to {name} yet. You can still browse, save pieces and build looks in 3D.', 'لسه ما بنوصّلش لـ{name}. تقدر تتفرج وتحفظ قطع وتركّب لوكات 3D.'],
  'home.nocover.cta': ['Join the waitlist', 'سجّل في قايمة الانتظار'],
  'home.district.ask': ['Check if we deliver to you', 'شوف بنوصّل لمنطقتك ولا لأ'],
});

export default function () {
  const hero = LOOKS.find((l) => l.hero) || LOOKS[0];
  const cr = CREATORS[hero.creator];
  const fresh = liveProducts().filter((p) => p.isNew && productAvailable(p) > 0).sort((a, b) => b.day - a.day).slice(0, 8);
  const looks = LOOKS.filter((l) => l !== hero).slice(0, 3);
  const three = liveProducts().filter((p) => p.three);
  const demo = getProduct('heavy-hoodie');
  const brand = BRANDS[0];
  const brandPicks = liveProducts().filter((p) => p.brand === brand.id && productAvailable(p) > 0).sort((a, b) => b.sold - a.sold).slice(0, 4);
  const d = district();
  const cats = CATEGORIES.map((c) => ({ c, n: liveProducts().filter((p) => p.cat === c.id).length, p: liveProducts().filter((p) => p.cat === c.id).sort((a, b) => b.sold - a.sold)[0] })).filter((x) => x.n);

  return {
    title: t('home.title'), cls: 'page-home',
    html: html`
      <div class="container">
        <form class="home-search" role="search" id="home-search" autocomplete="off">
          <label class="sr-only" for="home-q">${t('nav.search')}</label>
          ${icon('search', 'ic-s')}<input id="home-q" name="q" type="search" placeholder="${t('nav.searchPh')}" enterkeyhint="search">
          <button type="submit" class="btn-text">${t('home.search')}</button>
        </form>
        ${d && !isCovered() ? html`<div class="home-cover">${note(html`${t('home.nocover', { name: L(d.n) })} <a href="${href('help/delivery')}">${t('home.nocover.cta')}</a>`, 'warn')}</div>` : ''}

        <section class="hero" aria-labelledby="hero-h">
          <a class="hero-media" href="${href('looks/' + hero.slug)}" tabindex="-1" aria-hidden="true">${lookVisual(hero)}</a>
          <div class="hero-text">
            <p class="kicker">${t('home.kicker')}</p>
            <h1 id="hero-h" class="hero-title">${L(hero.n)}</h1>
            <p class="hero-note">${L(hero.note)}</p>
            <p class="hero-meta">${t('look.by', { name: L(cr.n) })}${hero.paid ? html` · <span class="tag-paid">${t('look.paid')}</span>` : ''}<br>${raw(t('home.from', { n: hero.pieces.length, total: egp(lookTotal(hero)).s }))}</p>
            <div class="row hero-actions">
              <a class="btn btn-primary" href="${href('looks/' + hero.slug)}">${t('home.shopLook')}</a>
              <a class="btn-text" href="${href('fitting-room', { look: hero.slug })}">${icon('cube', 'ic-s')}${t('home.tryLook')}</a>
            </div>
            ${d ? '' : html`<button type="button" class="btn-text hero-district" id="home-district">${icon('pin', 'ic-s')}${t('home.district.ask')}</button>`}
          </div>
        </section>

        <section class="sec try3d" aria-labelledby="try3d-h">
          <div class="try3d-text">
            <p class="kicker">${t('home.3d.kicker')}</p>
            <h2 id="try3d-h" class="sec-title">${t('home.3d.title')}</h2>
            <p>${t('home.3d.body')}</p>
            <ul class="ticks">${['p1', 'p2', 'p3'].map((k) => html`<li>${icon('check', 'ic-s')}<span>${t('home.3d.' + k)}</span></li>`)}</ul>
            <div class="row">
              <a class="btn btn-ink" href="${href('fitting-room', { p: demo.slug, color: 'sand', size: 'L' })}">${icon('cube', 'ic-s')}${t('home.3d.cta')}</a>
              <a class="link-more" href="${href('help/how-3d-works')}">${t('home.3d.how')}${icon('chevron', 'ic-s')}</a>
            </div>
            <p class="muted small try3d-count">${t('home.3d.count', { n: three.length })}</p>
          </div>
          <a class="try3d-poster" href="${href('fitting-room', { p: demo.slug, color: 'sand', size: 'L' })}" aria-label="${t('home.3d.cta')}">
            <span class="try3d-ring" aria-hidden="true"></span>
            ${garmentSVG(demo, 'sand', 'front', { decorative: true })}
            <span class="badge badge-3d try3d-badge">${icon('cube', 'ic-xs')}${t('badge.3dLong')}</span>
          </a>
        </section>

        <section class="sec" aria-labelledby="new-h">
          ${sectionHead(html`<span id="new-h">${t('home.new')}</span>`, href('new'))}
          <div class="pgrid-row">${fresh.map((p) => productCard(p))}</div>
        </section>

        <section class="sec" aria-labelledby="looks-h">
          ${sectionHead(html`<span id="looks-h">${t('home.looks')}</span>`, href('looks'), null, t('home.looks.k'))}
          <div class="lgrid lgrid-3">${looks.map((l) => lookCard(l))}</div>
        </section>

        <section class="sec" aria-labelledby="cats-h">
          ${sectionHead(html`<span id="cats-h">${t('home.cats')}</span>`, href('shop'))}
          <ul class="catlist">${cats.map(({ c, n, p }) => html`<li><a href="${href('shop/' + c.id)}">
            <span class="catlist-art" aria-hidden="true">${garmentSVG(p, p.colors[0], 'front', { decorative: true })}</span>
            <span class="catlist-name">${L(c.n)}</span><span class="catlist-n">${t('home.cat.n', { n })}</span>${icon('chevron', 'ic-s')}</a></li>`)}</ul>
        </section>

        <section class="sec spotlight" aria-labelledby="brand-h">
          ${sectionHead(html`<span id="brand-h">${L(brand.n)}</span>`, href('brands'), t('home.brand.all'), t('home.brand.k'))}
          <div class="spotlight-grid">
            <div class="spotlight-text">
              ${brandMark(brand, 'brandmark-l')}
              <p class="spotlight-tag">${L(brand.tag)}</p>
              <p class="muted">${L(brand.story)}</p>
              <p class="muted small">${t('home.brand.since', { y: brand.since })}</p>
              <a class="btn" href="${href('brands/' + brand.id)}">${t('home.brand.shop', { name: L(brand.n) })}</a>
            </div>
            <div class="pgrid spotlight-picks">${brandPicks.map((p) => productCard(p))}</div>
          </div>
        </section>

        <div class="sec">${promiseStrip()}</div>
      </div>`,
    mount(el, ctx) {
      on(el, 'submit', '#home-search', (e, form) => { e.preventDefault(); go('search', { q: form.querySelector('input').value.trim() }); });
      on(el, 'click', '#home-district', () => openDistrictDialog(() => ctx.refresh()));
      const input = el.querySelector('#home-q');
      input.addEventListener('focus', async () => {
        const m = await import('../search.js');
        let panel = el.querySelector('#home-suggest');
        if (!panel) { panel = document.createElement('div'); panel.className = 'suggest'; panel.id = 'home-suggest'; panel.hidden = true; input.parentElement.appendChild(panel); }
        m.attachSuggest(input, panel, () => window.dispatchEvent(new Event('app:nav')));
      }, { once: true });
    },
  };
}
