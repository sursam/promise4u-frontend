import * as template from './careold-templates';
import { assets } from './content';
import { arrayField, articleCard, background, headingFields, photo, plainText, renderTemplate, safeLink, templateImages } from './careold-content';

function renderCards(source, records, mapper) {
  return records.map((record, index) => renderTemplate(source, { delay: index * 100 + 'ms', ...mapper(record, index) })).join('');
}

export function careoldServiceCard(service, fields = {}) {
  return {
    image: photo(service.featureImage, assets + '/about.webp'), imageAlt: '',
    title: service.title, text: plainText(service.shortDescription),
    href: '/services/' + encodeURIComponent(service.slug),
    button: fields.care_service_button || 'Learn More', eyebrow: fields.care_service_eyebrow || 'Service',
  };
}

function careoldAbout(page, fields, link = '/about-us') {
  return renderTemplate(template.about, {
    ...headingFields(fields, 'care_about'), heading: fields.care_about_heading || page.heading || page.title,
    image: photo(page.featureImage, templateImages + 'resources/about-1-1.jpg'), imageAlt: '',
    copy: page.description, badgeTitle: fields.care_about_badge_title, badgeText: fields.care_about_badge_copy,
    badgeNote: fields.care_about_badge_note, boxTitle0: fields.care_about_box_1, boxText0: fields.care_about_box_1_text,
    boxTitle1: fields.care_about_box_2, boxText1: fields.care_about_box_2_text, point0: fields.care_about_point_1,
    point1: fields.care_about_point_2, href: link, button: fields.care_about_button || 'Learn More',
  });
}

export function careoldWhy(fields) {
  const colors = ['#fdeecd', '#fbece5', '#f6f0e7', '#c6f0e5'];
  return renderTemplate(template.why, {
    ...headingFields(fields, 'care_why'),
    imageStyle: background(fields.care_why_image, templateImages + 'resources/why-choose-1-1.jpg'),
    text: fields.care_why_text, count: Math.max(0, Number(fields.care_why_count) || 0),
    suffix: fields.care_why_suffix, countLabel: fields.care_why_count_label,
    items: renderCards(template.whyItem, arrayField(fields, 'care_why_cards'), (row, index) => ({
      ...row, accentStyle: '--accent-color:' + colors[index % colors.length], delay: 200 + index * 50 + 'ms',
    })),
  });
}

function testimonialCard(item) {
  const rating = Math.min(5, Math.max(0, Number(item.rating) || 0));
  return {
    title: item.name, text: item.shortDescription, role: '',
    image: assets + '/icon.png', imageAlt: '',
    stars: rating ? '<span aria-label="' + rating + ' out of 5 stars">' + '<i class="icon-star" aria-hidden="true"></i>'.repeat(rating) + '</span>' : '',
  };
}

export default function CareoldHome({ home, about, services, faqs, testimonials, articles }) {
  const fields = home.fields;
  const list = (key) => arrayField(fields, key);
  const featured = services.slice(0, 3);
  const slideRows = list('care_slides');
  const slides = slideRows.length ? slideRows : [{}];
  const hero = renderTemplate(template.hero, {
    items: renderCards(template.heroItem, slides, (slide, index) => ({
      heading: slide.title || home.heading || home.title,
      tagline: slide.tagline || 'Elder care services',
      imageStyle: background(slide.image || (index === 0 ? home.featureImage : ''), templateImages + 'backgrounds/slider-1-' + (index % 3 + 1) + '.jpg'),
      href: safeLink(slide.href, '/contact-us'), button: slide.button || 'Get a Consultation',
    })),
  });
  const sections = [hero];
  if (list('care_features').length) sections.push(renderTemplate(template.features, { items: renderCards(template.featuresItem, list('care_features'), row => row) }));
  if (about) sections.push(careoldAbout(about, fields));
  if (featured.length) sections.push(renderTemplate(template.services, {
    ...headingFields(fields, 'care_services'), items: renderCards(template.servicesItem, featured, service => careoldServiceCard(service, fields)),
  }));
  if (list('care_why_cards').length) sections.push(careoldWhy(fields));
  if (list('care_portfolio_cards').length) sections.push(renderTemplate(template.portfolio, {
    ...headingFields(fields, 'care_portfolio'),
    items: renderCards(template.portfolioItem, list('care_portfolio_cards'), row => ({
      ...row, href: safeLink(row.href, '/services'), image: photo(row.image, assets + '/about.webp'), imageAlt: '',
    })),
  }));
  if (list('care_steps').length) sections.push(renderTemplate(template.process, {
    ...headingFields(fields, 'care_process'), items: renderCards(template.processItem, list('care_steps'), row => row),
  }));
  if (testimonials.length || faqs.length) sections.push(renderTemplate(template.reviews, {
    ...headingFields(fields, testimonials.length ? 'care_reviews' : 'care_questions'),
    items: testimonials.length
      ? renderCards(template.reviewsItem, testimonials, testimonialCard)
      : renderCards(template.reviewsItem, faqs.slice(0, 8), faq => ({
        title: faq.question, text: plainText(faq.answer), role: '', image: assets + '/icon.png', imageAlt: '', stars: '',
      })),
  }));
  if (list('care_team_cards').length) sections.push(renderTemplate(template.team, {
    ...headingFields(fields, 'care_team'), items: renderCards(template.teamItem, list('care_team_cards'), row => ({
      ...row, href: safeLink(row.href, '/services'), image: photo(row.image, assets + '/about.webp'), imageAlt: '',
    })),
  }));
  if (articles.length) sections.push(renderTemplate(template.articles, {
    ...headingFields(fields, 'care_articles'), items: renderCards(template.articlesItem, articles, article => articleCard(article, 'Learn More')),
  }));
  const audiences = list('care_audiences');
  return <>
    <h1 className="p4-screen-reader">{home.heading || home.title}</h1>
    {sections.map((html, index) => <div key={index} className="p4-template-section" dangerouslySetInnerHTML={{ __html: html }} />)}
    {(audiences.length > 0 || fields.care_closing_heading) && <section className="p4-home-care">
      <div className="container">
        {audiences.length > 0 && <>
          <h2 className="sec-title__title text-center">Who We Care For</h2>
          <ul className="p4-care-audiences" role="list">
            {audiences.map((item, index) => <li key={index}>
              <i className="icon-check" aria-hidden="true" />
              <span>{item.title}</span>
            </li>)}
          </ul>
        </>}
        {fields.care_closing_heading && <div className="p4-home-consultation">
          <div>
            <h2>{fields.care_closing_heading}</h2>
            {fields.care_closing_copy && <p>{fields.care_closing_copy}</p>}
          </div>
          <a href="/contact-us">
            {fields.care_closing_button || 'Book a Care Consultation'}
            <i className="icon-up-right-arrow" aria-hidden="true" />
          </a>
        </div>}
      </div>
    </section>}
  </>;
}
