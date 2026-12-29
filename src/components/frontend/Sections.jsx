import { optionalApi } from '@/lib/public-api';
import { articleCard, photo, plainText, renderTemplate, templateImages } from './careold-content';
import { articlesItem } from './careold-templates';

const pageBanners = new Map([
  ['about-us', '/promise4u/images/about.webp'],
  ['services', '/promise4u/images/service-5.webp'],
  ['care-plans', '/promise4u/images/service-7.webp'],
  ['faq', templateImages + 'resources/service-d-1.jpg'],
  ['contact-us', '/branding/auth/password-recovery.webp'],
  ['locations', templateImages + 'resources/why-choose-1-1.jpg'],
  ['reviews', templateImages + 'resources/about-1-1.jpg'],
  ['articles', templateImages + 'blog/blog-details-1.jpg'],
]);

export async function PageHeader({ title, banner, pageKey, contextualBanner, parent, breadcrumb = title }) {
  const custom = photo(banner);
  const contextual = photo(contextualBanner, pageBanners.get(pageKey) || '');
  const { siteSettings } = custom || contextual ? {} : await optionalApi('settings/site-settings', {});
  const fallback = templateImages + 'backgrounds/page-header-bg-1-1.jpg';
  const image = custom || contextual || photo(siteSettings?.pages?.defaultBanner, fallback);
  return <section className="page-header">
    <div className={'page-header__bg' + (!custom && contextual ? ' p4-contextual-banner' : '')} style={{ backgroundImage: 'url(' + JSON.stringify(image) + ')' }} />
    <div className="page-header__shape" />
    <div className="container">
      <h1 className="page-header__title bw-split-in-right">{title}</h1>
      <ul className="careold-breadcrumb list-unstyled">
        <li><a href="/">Home</a></li>
        {parent && <li><a href={parent.href}>{parent.title}</a></li>}
        <li><span aria-current="page">{breadcrumb}</span></li>
      </ul>
    </div>
  </section>;
}

export function Heading({ label, children, center = false }) {
  return <div className={'sec-title ' + (center ? 'text-center' : 'text-left')}>
    {label && <div className="sec-title__tagline bw-split-in-up-fast"><span className="sec-title__tagline__border" />{label}<span className="sec-title__tagline__border" /></div>}
    <h2 className="sec-title__title bw-split-in-up">{children}</h2>
  </div>;
}

export function RichText({ html, className = '' }) {
  return html ? <div className={('p4-content-copy ' + className).trim()} dangerouslySetInnerHTML={{ __html: html }} /> : null;
}

export function DetailNavigation({ title, items, currentSlug, basePath = '' }) {
  return <nav className="service-sidebar__single" aria-labelledby="detail-navigation-title">
    <h2 className="service-sidebar__title" id="detail-navigation-title"><img src={templateImages + 'shapes/star.png'} alt="" />{title}</h2>
    <ul className="list-unstyled service-sidebar__nav">
      {items.map(item => <li key={item.id} className={item.slug === currentSlug ? 'current' : undefined}>
        <a href={basePath + '/' + encodeURIComponent(item.slug)} aria-current={item.slug === currentSlug ? 'page' : undefined}>{item.title}</a>
      </li>)}
    </ul>
  </nav>;
}

export function ServicesGrid({ services }) {
  if (!services.length) return <p>Contact us to enquire about available services.</p>;
  return <div className="row gutter-y-30">{services.map((service, index) => {
    const href = '/services/' + encodeURIComponent(service.slug);
    return <div className="col-lg-4 col-md-6" key={service.id}><article className="service-two__item wow fadeInUp" data-wow-delay={(index % 3) * 100 + 'ms'}>
      <div className="service-two__item__shape" style={{ backgroundImage: `url(${templateImages}shapes/service-2-shape.png)` }} />
      <div className="service-two__item__image"><img src={photo(service.featureImage, templateImages + 'resources/service-2-1.jpg')} alt="" loading="lazy" /></div>
      <div className="service-two__item__number">Service</div>
      <h3 className="service-two__item__title"><a href={href}>{service.title}</a></h3>
      <p className="service-two__item__text">{plainText(service.shortDescription)}</p>
      <a href={href} className="service-two__item__link" aria-label={'Learn more about ' + service.title}>Learn More<span className="service-two__item__link__icon"><i className="icon-right-arrow" aria-hidden="true" /></span></a>
    </article></div>;
  })}</div>;
}

export function FAQList({ faqs, group = 'page-faq', variant = 'faq-page__accordion' }) {
  return <div className={variant + ' careold-accrodion'} data-grp-name={group}>{faqs.map((faq, index) =>
    <div className={'accrodion' + (index === 0 ? ' active' : '')} key={faq.id}>
      <div className="accrodion-title"><h4><button type="button" aria-expanded={index === 0} aria-controls={group + '-' + faq.id}>{faq.question}<span className="accrodion-title__icon" aria-hidden="true" /></button></h4></div>
      <div className="accrodion-content" id={group + '-' + faq.id}><div className="inner"><RichText html={faq.answer} /></div></div>
    </div>
  )}</div>;
}

export function Reviews({ testimonials }) {
  return <div className="row gutter-y-30">{testimonials.map((item, index) => {
    const rating = Math.min(5, Math.max(0, Number(item.rating) || 0));
    return <div className="col-xl-3 col-md-6" key={item.id}><figure className="testimonials-card wow fadeInUp" data-wow-delay={(index % 4) * 100 + 'ms'}>
      <div className="testimonials-card__bg" style={{ backgroundImage: `url(${templateImages}shapes/testi-card-bg-1-1.jpg)` }} />
      <div className="testimonials-card__top"><figcaption className="testimonials-card__name">{item.name}</figcaption><blockquote className="testimonials-card__content">{item.shortDescription}</blockquote></div>
      <div className="testimonials-card__bottom"><div className="testimonials-card__quote"><i className="icon-quote" aria-hidden="true" /></div>
        {!!rating && <div className="testimonials-card__rating" aria-label={rating + ' out of 5 stars'}>{Array.from({ length: rating }, (_, i) => <i key={i} className="icon-star" aria-hidden="true" />)}</div>}
      </div>
    </figure></div>;
  })}</div>;
}

export function ArticlesGrid({ articles }) {
  return <div className="row gutter-y-30">{articles.map((article, index) =>
    <div className="col-lg-4 col-md-6" key={article.id} dangerouslySetInnerHTML={{ __html: renderTemplate(articlesItem, { ...articleCard(article, 'Learn More'), delay: index % 3 * 100 + 'ms' }) }} />
  )}</div>;
}

