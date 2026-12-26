import { notFound } from 'next/navigation';
import { optionalApi, pageMetadata, publicPage } from '@/lib/public-api';
import { ArticlesGrid, DetailNavigation, FAQList, Heading, PageHeader, Reviews, RichText, ServicesGrid } from '@/components/frontend/Sections';
import { TemplateButton } from '@/components/frontend/SiteHeader';
import { arrayField, photo, plainText, publicArticles, safeLink, templateImages } from '@/components/frontend/careold-content';

import { planPrice } from "@/utils/planPrice";

const guidePhotos = {
  'blog-1-1.jpg': 'blog-2-1.jpg',
  'blog-1-2.jpg': 'blog-l-1-2.jpg',
  'blog-1-3.jpg': 'blog-details-1.jpg',
};

export async function generateMetadata({ params }) {
  const { slug } = await params;
  if (slug === 'home') notFound();
  return pageMetadata(await publicPage(slug));
}

async function Search({ page, params }) {
  const { q } = await params;
  const query = typeof q === 'string' ? q.trim().slice(0, 100) : '';
  const [articles, { services }] = await Promise.all([
    publicArticles(),
    query ? optionalApi('services?status=active&limit=100', { services: [] }) : { services: [] },
  ]);
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const matches = item => words.every(word => (item.title + ' ' + plainText(item.shortDescription) + ' ' + plainText(item.description)).toLowerCase().includes(word));
  const serviceResults = services.filter(matches);
  const guides = articles.filter(matches);
  return <section className="p4-inner-section"><div className="container">
    <Heading>{page.heading || page.title}</Heading><RichText html={page.description} />
    <form action="/search" method="get" className="form-one p4-search-form" role="search">
      <div className="form-one__control"><label htmlFor="care-search" className="p4-screen-reader">Search services and guides</label><input id="care-search" type="search" name="q" defaultValue={query} placeholder="Search services and guides" maxLength={100} required /></div>
      <button className="careold-btn" type="submit"><i aria-hidden="true">Search</i><span>Search</span></button>
    </form>
    {query && (serviceResults.length || guides.length ? <>
      {!!serviceResults.length && <div className="p4-content-intro"><h3>Services</h3><ServicesGrid services={serviceResults} /></div>}
      {!!guides.length && <div className="p4-content-intro"><h3>Care Guides</h3><ArticlesGrid articles={guides} /></div>}
    </> : <p>No matching services or guides.</p>)}
  </div></section>;
}

async function PageContent({ slug, page, searchParams, articles, isGuide }) {
  const fields = page.fields;
  if (slug === 'faq') {
    const { faqs } = await optionalApi('faqs?status=active&limit=100', { faqs: [] });
    const general = faqs.filter(item => !item.serviceId);
    return <section className="faq-page">
      <div className="faq-page__bg" style={{ backgroundImage: `url(${templateImages}shapes/faq-bg.jpg)` }} />
      <div className="container wow fadeInUp"><div className="row align-items-center gy-3">
        <div className="col-lg-8"><Heading>{page.heading || page.title}</Heading><RichText html={page.description} className="faq-page__text" /></div>
        <div className="col-lg-4"><div className="faq-page__btn"><TemplateButton href="/contact-us">Contact</TemplateButton></div></div>
      </div>
      {general.length ? <FAQList faqs={general} /> : <p>Contact us with your questions about care.</p>}
      </div>
    </section>;
  }
  if (slug === 'care-plans') {
    const supportPhotos = [1, 2, 3].map(index => photo(fields['care_plans_support_image_' + index]));
    return <><section className="package-page"><div className="container">
      <Heading center label={fields.care_plans_label}>{page.heading || page.title}</Heading>
      <RichText html={page.description} className="text-center p4-content-intro" />
      <div className="row gutter-y-30">{arrayField(fields, 'care_plan_cards').map((plan, index) =>
        <div className="col-md-6 col-lg-4 wow fadeInUp" key={index} data-wow-delay={index % 3 * 100 + 'ms'}><article className="package-card">
          <div className="package-card__price">{planPrice(plan.price)}</div>
          <h3 className="package-card__title">{plan.title}</h3><div className="package-card__period">{plan.period}</div>
          <div className="package-card__border" />
          <ul className="package-card__list">{String(plan.points || '').split(/\r?\n/).filter(Boolean).map((point, j) => <li key={j}><i className="fas fa-check" aria-hidden="true" />{point}</li>)}</ul>
          <TemplateButton href={safeLink(plan.href, '/contact-us')}>{fields.care_plans_button || 'Explore Plan'}</TemplateButton>
        </article></div>
      )}</div>
    </div></section>
    {fields.care_plans_support_heading && <section className="cta-two p4-plan-support">
      <div className="container">
        <div className="row align-items-center">
          <div className="col-lg-8 wow fadeInUp" data-wow-delay="00ms">
            <h2 className="cta-two__title sec-title__title bw-split-in-up">{fields.care_plans_support_heading}</h2>
            <p className="cta-two__text">{fields.care_plans_support_copy}</p>
          </div>
          <div className="col-lg-4 wow fadeInUp" data-wow-delay="200ms">
            <div className="cta-two__thumb">
              {supportPhotos.map((image, index) => image && <img key={index} src={image} alt="" loading="lazy" />)}
              <a href={safeLink(fields.care_plans_support_link, '/contact-us')} className="cta-two__thumb__more" aria-label="Contact us about care plans"><i className="icon-plus" aria-hidden="true" /></a>
            </div>
          </div>
        </div>
      </div>
    </section>}
    </>;
  }
  if (slug === 'locations') {
    const { locations } = await optionalApi('locations?status=active&limit=100', { locations: [] });
    return <section className="feature-one"><div className="container">
      <Heading>{page.heading || page.title}</Heading><RichText html={page.description} className="p4-content-intro" />
      <div className="row gutter-y-30">{locations.map(item => <div className="col-lg-4 col-md-6" key={item.id}>
        <article className="feature-one__item text-center wow fadeInUp"><div className="feature-one__item__icon"><i className="icon-location-pin" aria-hidden="true" /></div>
          <h3 className="feature-one__item__title">{item.title}</h3>
          <RichText className="feature-one__item__text" html={item.description} />
          <TemplateButton href="/contact-us">Ask About Availability</TemplateButton>
        </article>
      </div>)}</div>
    </div></section>;
  }
  if (slug === 'reviews') {
    const { testimonials } = await optionalApi('testimonials?status=active&limit=100', { testimonials: [] });
    return <section className="testimonials-one testimonials-one--page"><div className="container">
      <Heading>{page.heading || page.title}</Heading><RichText html={page.description} />
      {testimonials.length ? <Reviews testimonials={testimonials} /> : <p>Family reviews will appear here when published.</p>}
    </div></section>;
  }
  if (slug === 'articles') {
    return <section className="blog-one"><div className="container">
      <Heading center>{page.heading || page.title}</Heading><RichText html={page.description} className="text-center p4-content-intro" />
      {articles.length ? <ArticlesGrid articles={articles} /> : <p>Care guides will appear here when published.</p>}
    </div></section>;
  }
  if (slug === 'search') return <Search page={page} params={searchParams} />;
  if (isGuide) {
    const blogImages = templateImages + 'blog/';
    const original = photo(page.featureImage);
    const fullSize = original.startsWith(blogImages) && guidePhotos[original.slice(blogImages.length)];
    const image = fullSize ? blogImages + fullSize : original;
    const category = plainText(page.shortDescription);

    return <section className="service-details p4-guide-detail">
      <div className="service-details__bg" style={{ backgroundImage: `url(${templateImages}shapes/service-details-bg.jpg)` }} />
      <div className="container"><div className="row gutter-y-30">
        <div className="col-lg-8 order-lg-2">
          <article className="service-details__content">
            {image && <div className="service-details__thumbnail"><img src={image} alt="" /></div>}
            {category && <div className="blog-details__cate"><span>{category}</span></div>}
            <h2 className="service-details__title">{page.heading || page.title}</h2>
            <RichText html={page.description} className="service-details__text" />
            <TemplateButton href="/articles">View All Guides</TemplateButton>
          </article>
        </div>
        <div className="col-lg-4 order-lg-1">
          <aside className="service-sidebar">
            <DetailNavigation title="Care Guides" items={articles} currentSlug={slug} />
          </aside>
        </div>
      </div></div>
    </section>;
  }
  return <section className="p4-inner-section"><div className="container p4-narrow-content">
    {photo(page.featureImage) && <div className="blog-details__image"><img src={photo(page.featureImage)} alt="" /></div>}
    {page.heading && <Heading>{page.heading}</Heading>}
    <RichText html={page.description} />
  </div></section>;
}

export default async function CmsPage({ params, searchParams }) {
  const { slug } = await params;
  if (slug === 'home') notFound();
  const [page, articles] = await Promise.all([publicPage(slug), publicArticles()]);
  const isGuide = articles.some(item => item.slug === slug);
  return <>
    <PageHeader title={page.title} banner={page.fields.care_page_banner}
      parent={isGuide ? { title: 'Care Guides', href: '/articles' } : undefined}
      breadcrumb={isGuide ? 'Guide Details' : undefined} />
    <PageContent slug={slug} page={page} searchParams={searchParams} articles={articles} isGuide={isGuide} />
  </>;
}
