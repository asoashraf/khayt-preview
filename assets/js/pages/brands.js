// pages/brands.js : the brand list and one brand's page. All brands are fictional examples for the preview.
import { html, t, L, addStrings, href, icon, nf } from '../core.js';
import { BRANDS, getBrand, liveProducts, LOOKS, getProduct, brandRating, REVIEW_MIN } from '../data.js';
import { productAvailable } from '../shop.js';
import { productCard, lookCard, brandMark, crumbs, note, exampleTag } from '../ui.js';
import { garmentSVG } from '../art.js';

addStrings({
  'br.title': ['Brands', 'البراندات'], 'br.sub': ['Independent Egyptian labels, each with its own page, fit tips and reviews.', 'براندات مصرية مستقلة، كل براند ليه صفحته ونصايح المقاس والتقييمات.'],
  'br.example': ['Fictional brands written for this preview. Real brands replace them after signed agreements.', 'براندات خيالية مكتوبة للمعاينة دي. البراندات الحقيقية هتيجي مكانها بعد توقيع الاتفاقات.'],
  'br.styles': ['{n} styles', '{n} موديل'], 'br.since': ['Since {y}', 'من {y}'], 'br.shop': ['Shop {name}', 'اتسوّق {name}'],
  'br.rating': ['{avg} out of 5 from {n} verified product reviews', '{avg} من 5 من {n} تقييم موثّق على المنتجات'], 'br.rating.none': ['Not enough reviews yet', 'مفيش تقييمات كفاية لسه'],
  'br.rating.h': ['Brand rating', 'تقييم البراند'],
  'br.rating.how': ['The score is the average of verified product reviews across this brand’s styles, shown once there are at least {n}. Delivery complaints go to our service feedback, not to the brand. A brand cannot remove a negative review.', 'التقييم هو متوسط التقييمات الموثّقة على موديلات البراند، وبيظهر لما يبقوا {n} على الأقل. شكاوى التوصيل بتروح لتقييم خدمتنا مش للبراند. البراند ما يقدرش يشيل تقييم سلبي.'],
  'br.rating.report': ['Report a review', 'بلّغ عن تقييم'],
  'br.story': ['The story', 'الحكاية'], 'br.fit': ['How it fits', 'المقاس بييجي إزاي'], 'br.origin': ['Origin claims appear here only when the brand has shown proof.', 'معلومات المنشأ بتظهر هنا بس لما البراند يقدّم إثبات.'],
  'br.three': ['Try these in 3D', 'جرّب دول 3D'], 'br.all': ['Everything from {name}', 'كل حاجة من {name}'], 'br.looks': ['Looks with {name}', 'لوكات فيها {name}'],
  'br.none': ['No styles are live from this brand right now.', 'مفيش موديلات معروضة من البراند ده دلوقتي.'], 'br.filter': ['Filter and sort these', 'فلتر ورتّب دول'],
});

const stylesOf = (id) => liveProducts().filter((p) => p.brand === id).sort((a, b) => (productAvailable(b) > 0) - (productAvailable(a) > 0) || b.sold - a.sold);
const ratingLine = (id) => { const r = brandRating(id); return r ? html`<span class="rating" role="img" aria-label="${t('br.rating', { avg: nf(r.avg), n: r.n })}">${icon('star', 'ic-s')}<span aria-hidden="true">${nf(r.avg)} <span class="muted">(${r.n})</span></span></span>` : html`<span class="rating rating-none">${t('br.rating.none')}</span>`; };

function listView() {
  return {
    title: t('br.title'), cls: 'page-brands',
    html: html`<div class="container">
      <h1 class="page-title">${t('br.title')}</h1>
      <p class="page-sub">${t('br.sub')}</p>
      <p class="muted small">${exampleTag()} ${t('br.example')}</p>
      <ul class="brlist">${BRANDS.map((b) => { const list = stylesOf(b.id), hero = list[0]; return html`<li class="brrow">
        <a class="brrow-art" href="${href('brands/' + b.id)}" tabindex="-1" aria-hidden="true" style="--tone:${b.tone}">${hero ? garmentSVG(hero, hero.colors[0], 'front', { decorative: true }) : ''}</a>
        <div class="brrow-main">
          <p class="brrow-top">${brandMark(b)}<span class="muted small">${t('br.since', { y: b.since })} · ${t('br.styles', { n: list.length })}</span></p>
          <h2 class="brrow-name"><a href="${href('brands/' + b.id)}">${L(b.n)}</a></h2>
          <p class="brrow-tag">${L(b.tag)}</p>
          <p>${ratingLine(b.id)}</p>
          <a class="link-more" href="${href('brands/' + b.id)}">${t('br.shop', { name: L(b.n) })}${icon('chevron', 'ic-s dir-flip')}</a>
        </div></li>`; })}</ul>
    </div>`,
  };
}

export default function (ctx) {
  if (!ctx.parts[1]) return listView();
  const b = getBrand(ctx.parts[1]);
  if (!b || ctx.parts[2]) return null;
  const list = stylesOf(b.id), three = list.filter((p) => p.three && productAvailable(p) > 0).slice(0, 4);
  const looks = LOOKS.filter((l) => l.pieces.some((pc) => { const p = getProduct(pc.slug); return p && p.brand === b.id; }));
  const r = brandRating(b.id), hero = list[0];
  return {
    title: L(b.n), cls: 'page-brands',
    html: html`<div class="container">
      ${crumbs([{ label: t('c.home'), href: href('') }, { label: t('br.title'), href: href('brands') }, { label: L(b.n) }])}
      <header class="brhead">
        <div class="brhead-text">
          <p class="brrow-top">${brandMark(b, 'brandmark-l')}<span class="muted small">${t('br.since', { y: b.since })} · ${t('br.styles', { n: list.length })}</span></p>
          <h1 class="page-title">${L(b.n)}</h1>
          <p class="brhead-tag">${L(b.tag)}</p>
          <p>${ratingLine(b.id)}</p>
          <p class="muted small">${exampleTag()} ${t('br.example')}</p>
        </div>
        <div class="brhead-art" style="--tone:${b.tone}" aria-hidden="true">${hero ? garmentSVG(hero, hero.colors[0], 'front', { decorative: true }) : ''}</div>
      </header>
      <div class="brcols">
        <section aria-labelledby="br-story-h"><h2 class="h-small" id="br-story-h">${t('br.story')}</h2><p>${L(b.story)}</p><p class="muted small">${t('br.origin')}</p></section>
        <section aria-labelledby="br-fit-h"><h2 class="h-small" id="br-fit-h">${t('br.fit')}</h2><p>${L(b.fitTip)}</p><p><a href="${href('help/size-guide')}">${t('foot.sizeguide')}</a></p></section>
        <section aria-labelledby="br-rate-h"><h2 class="h-small" id="br-rate-h">${t('br.rating.h')}</h2>
          <p>${r ? html`<strong class="brscore">${nf(r.avg)}<span class="muted">/5</span></strong> ${t('br.rating', { avg: nf(r.avg), n: r.n })}` : t('br.rating.none')}</p>
          <p class="muted small">${t('br.rating.how', { n: REVIEW_MIN })} <a href="${href('help/contact')}">${t('br.rating.report')}</a></p></section>
      </div>
      ${three.length ? html`<section class="sec" aria-labelledby="br-3d-h"><div class="sec-head"><h2 class="sec-title" id="br-3d-h">${t('br.three')}</h2><a class="link-more" href="${href('fitting-room', { p: three[0].slug })}">${t('nav.fitting')}${icon('chevron', 'ic-s dir-flip')}</a></div><div class="pgrid">${three.map((p) => productCard(p))}</div></section>` : ''}
      <section class="sec" aria-labelledby="br-all-h"><div class="sec-head"><h2 class="sec-title" id="br-all-h">${t('br.all', { name: L(b.n) })}</h2><a class="link-more" href="${href('shop', { brand: b.id })}">${t('br.filter')}${icon('chevron', 'ic-s dir-flip')}</a></div>
        ${list.length ? html`<div class="pgrid">${list.map((p) => productCard(p))}</div>` : note(t('br.none'))}</section>
      ${looks.length ? html`<section class="sec" aria-labelledby="br-looks-h"><div class="sec-head"><h2 class="sec-title" id="br-looks-h">${t('br.looks', { name: L(b.n) })}</h2></div><div class="lgrid lgrid-3">${looks.slice(0, 3).map((l) => lookCard(l))}</div></section>` : ''}
    </div>`,
  };
}
