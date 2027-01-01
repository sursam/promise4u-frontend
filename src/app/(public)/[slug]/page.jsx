import AboutCarePage from '@/components/frontend/AboutCarePage';
import { notFound, redirect } from 'next/navigation';
import { optionalApi, pageMetadata, publicPage } from '@/lib/public-api';
import { ArticlesGrid, DetailNavigation, FAQList, Heading, PageHeader, Reviews, RichText } from '@/components/frontend/Sections';
import { TemplateButton } from '@/components/frontend/SiteHeader';
import { arrayField, photo, plainText, publicArticles, safeLink, templateImages } from '@/components/frontend/careold-content';

import MembershipPlans from "@/components/frontend/MembershipPlans";

const aboutCareSlugs = new Set(['promise4u-advantage', 'who-we-care-for']);

const guidePhotos = {
  'blog-1-1.jpg': 'blog-2-1.jpg',
  'blog-1-2.jpg': 'blog-l-1-2.jpg',
  'blog-1-3.jpg': 'blog-details-1.jpg',
};

export async function generateMetadata({ params }) {
  const { slug } = await params;
  if (slug === 'how-promise4u-works') redirect('/articles');
  if (slug === 'home') notFound();
  return pageMetadata(await publicPage(slug));
}

function searchWords(value) {
  return value.toLowerCase().normalize('NFKD').replace(/\p{M}/gu, '')
    .match(/[\p{L}\p{N}]+/gu) || [];
}

function findResults(items, words, category) {
  const categoryWords = searchWords(category);
  const matchesWord = (tokens, word) => tokens.includes(word)
    || (word.length > 2 && (tokens.includes(word + 's') || (word.endsWith('s') && tokens.includes(word.slice(0, -1)))));

  return items.flatMap(item => {
    const title = searchWords([plainText(item.title), plainText(item.heading), item.slug].join(' '));
    const text = searchWords([plainText(item.shortDescription), plainText(item.description)].join(' '));
    if (!words.length || !words.every(word => [title, categoryWords, text].some(tokens => matchesWord(tokens, word)))) return [];
    const score = words.filter(word => matchesWord(title, word)).length;
    return [{ item, score }];
  }).sort((a, b) => b.score - a.score || a.item.title.localeCompare(b.item.title)).map(({ item }) => item);
}

function SearchResults({ title, items, basePath }) {
  if (!items.length) return null;
  return <div className="p4-search-results">
    <h3>{title}</h3>
    <ul role="list">{items.map(item => <li key={item.slug}>
      <a href={basePath + encodeURIComponent(item.slug)}>
        <strong>{plainText(item.title)}</strong>
        <i className="icon-up-right-arrow" aria-hidden="true" />
        {item.shortDescription && <span>{plainText(item.shortDescription)}</span>}
      </a>
    </li>)}</ul>
  </div>;
}

async function Search({ page, params, articles }) {
  const { q } = await params;
  const input = Array.isArray(q) ? q[0] : q;
  const query = typeof input === 'string' ? input.trim().slice(0, 100) : '';
  const words = searchWords(query);
  const category = words.join(' ');
  const guidesOnly = /^(care )?guides?$/.test(category);
  const servicesOnly = /^services?$/.test(category);
  const data = words.length && !guidesOnly ? await optionalApi('services?status=active&limit=100', null) : { services: [] };
  const services = guidesOnly ? [] : findResults(data?.services ?? [], words, 'services');
  const guides = servicesOnly ? [] : findResults(articles, words, 'care guides');
  const count = services.length + guides.length;

  return <section className="p4-inner-section"><div className="container">
    <Heading>{page.heading || page.title}</Heading><RichText html={page.description} />
    <form action="/search" method="get" className="form-one p4-search-form" role="search">
      <div className="form-one__control"><label htmlFor="care-search" className="p4-screen-reader">Search services and guides</label><input id="care-search" type="search" name="q" defaultValue={query} placeholder="Search services and guides" maxLength={100} required /></div>
      <button className="careold-btn" type="submit"><i aria-hidden="true">Search</i><span>Search</span></button>
    </form>
    {query && <div className="p4-search-results-wrap">
      {(count > 0 || data) && <p>{count ? count + (count === 1 ? ' result' : ' results') + ' for “' + query + '”' : 'No matching services or guides for “' + query + '”.'}</p>}
      {!data && <p>Service search is temporarily unavailable. <a href="/services">Browse all services</a>.</p>}
      <SearchResults title="Services" items={services} basePath="/services/" />
      <SearchResults title="How Promise4u Works" items={guides} basePath="/" />
    </div>}
  </div></section>;
}

async function PageContent({ slug, page, searchParams, articles, isGuide }) {
  const fields = page.fields;
  if (aboutCareSlugs.has(slug) || slug === 'partner-with-us') return <AboutCarePage page={page} />;
  if (slug === 'faq') {
    const { faqs } = await optionalApi('faqs?status=active&limit=100', { faqs: [] });
    const general = faqs.filter(item => !item.serviceId);
    return <section className="faq-page">
      <div className="faq-page__bg" style={{ backgroundImage: `url(${templateImages}shapes/faq-bg.jpg)` }} />
      <div className="container wow fadeInUp">
        <Heading>{page.heading || page.title}</Heading>
        <RichText html={page.description} className="faq-page__text" />
        {general.length ? <FAQList faqs={general} /> : <p>Contact us with your questions about care.</p>}
      </div>
    </section>;
  }
  if (slug === 'care-plans') {
    const supportPhotos = [1, 2, 3].map(index => photo(fields['care_plans_support_image_' + index]));
    return <><section className="package-page"><div className="container">
      <Heading center label={fields.care_plans_label}>{page.heading || page.title}</Heading>
      <RichText html={page.description} className="text-center p4-content-intro" />
      <MembershipPlans plans={arrayField(fields, 'care_plan_cards').map(plan => ({
        ...plan,
        anchor: 'plan-' + plan.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
        href: safeLink(plan.href, '/contact-us'),
      }))} button={fields.care_plans_button || 'Explore Plan'} />
      <RichText html={fields.care_plans_terms} className="p4-membership-terms" />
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
      {articles.length ? <ArticlesGrid articles={articles} /> : <p>Care steps will appear here when published.</p>}
    </div></section>;
  }
  if (slug === 'search') return <Search page={page} params={searchParams} articles={articles} />;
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
            <TemplateButton href="/articles">View All Steps</TemplateButton>
          </article>
        </div>
        <div className="col-lg-4 order-lg-1">
          <aside className="service-sidebar">
            <DetailNavigation title="How Promise4u Works" items={articles} currentSlug={slug} />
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
  if (slug === 'how-promise4u-works') redirect('/articles');
  if (slug === 'home') notFound();
  const [page, articles] = await Promise.all([publicPage(slug), publicArticles()]);
  const isGuide = articles.some(item => item.slug === slug);
  return <>
    <PageHeader title={page.title} banner={page.fields.care_page_banner} pageKey={slug}
      contextualBanner={isGuide || aboutCareSlugs.has(slug) ? page.featureImage : undefined} />
    <PageContent slug={slug} page={page} searchParams={searchParams} articles={articles} isGuide={isGuide} />
  </>;
}
