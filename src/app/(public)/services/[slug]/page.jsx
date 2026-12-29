import { optionalApi, publicService } from '@/lib/public-api';
import { DetailNavigation, FAQList, PageHeader, RichText } from '@/components/frontend/Sections';
import { TemplateButton } from '@/components/frontend/SiteHeader';
import { photo, plainText, templateImages } from '@/components/frontend/careold-content';

export async function generateMetadata({ params }) {
  const item = await publicService((await params).slug);
  return { title: item.title, description: item.shortDescription };
}

export default async function ServiceDetail({ params }) {
  const { slug } = await params;
  const [service, { services }, { faqs }] = await Promise.all([
    publicService(slug),
    optionalApi('services?status=active&sortBy=createdAt&sortOrder=asc&limit=100', { services: [] }),
    optionalApi('faqs?status=active&limit=100&service=' + encodeURIComponent(slug), { faqs: [] }),
  ]);

  const details = service.details?.careold ?? {};
  const relatedFaqs = faqs.filter(item => item.service?.slug === slug);
  const generalFaqs = faqs.filter(item => !item.serviceId);
  const serviceFaqs = [...relatedFaqs, ...generalFaqs.slice(0, Math.max(0, 3 - relatedFaqs.length))];
  const enquiry = '/contact-us?service=' + encodeURIComponent(slug);
  const featureImage = photo(service.featureImage, templateImages + 'resources/service-d-2.jpg');

  return <>
    <PageHeader title={service.title} banner={service.serviceBanner} contextualBanner={featureImage} parent={{ title: 'Services', href: '/services' }} breadcrumb="Service Details" />
    <section className="service-details">
      <div className="service-details__bg" style={{ backgroundImage: 'url(' + templateImages + 'shapes/service-details-bg.jpg)' }} />
      <div className="container">
        <div className="row gutter-y-30">
          <div className="col-md-12 col-lg-4">
            <aside className="service-sidebar">
              <DetailNavigation title="Services List" items={services} currentSlug={slug} basePath="/services" />
              <div className="service-sidebar__single">
                <div className="service-sidebar__contact text-center">
                  <div className="service-sidebar__contact__image"><img src={templateImages + 'resources/service-author.jpg'} alt="" /></div>
                  <h2 className="service-sidebar__contact__title">Need Help? <br />Get In Touch</h2>
                  <TemplateButton href={enquiry}>Enquire Now</TemplateButton>
                </div>
              </div>
            </aside>
          </div>
          <div className="col-md-12 col-lg-8">
            <article className="service-details__content">
              <div className="service-details__thumbnail"><img src={featureImage} alt="" /></div>
              <h2 className="service-details__title">{service.heading || service.title}</h2>
              <p className="service-details__text">{plainText(service.shortDescription)}</p>
              {details.sectionHeading && <h3 className="service-details__sub-title">{details.sectionHeading}</h3>}
              <RichText html={service.description} className="service-details__text" />
              <ServiceHighlights details={details} />
              <ServiceSupport details={details} />
              {!!serviceFaqs.length && <>
                <h3 className="service-details__sub-title">{details.faqHeading || 'Common Questions'}</h3>
                <FAQList faqs={serviceFaqs} group="service-faq" variant="service-details__accordion" />
              </>}
            </article>
          </div>
        </div>
      </div>
      <div className="container wow fadeInUp" data-wow-delay="200ms">
        <div className="cta-one__inner text-center">
          <div className="cta-one__inner__shape-one" />
          <div className="cta-one__inner__shape-two" />
          <div className="cta-one__inner__shape-three" />
          <h2 className="cta-one__title">{details.ctaTitle || 'Let’s Talk About Care'}</h2>
          {details.ctaText && <p className="cta-one__text">{details.ctaText}</p>}
          <TemplateButton href={enquiry}>{details.ctaButton || 'Send a Care Enquiry'}</TemplateButton>
        </div>
      </div>
    </section>
  </>;
}

function ServiceHighlights({ details }) {
  const cards = [
    { title: details.highlightOneTitle, text: details.highlightOneText, icon: 'icon-care', accent: '#abe6d7', delay: '00ms' },
    { title: details.highlightTwoTitle, text: details.highlightTwoText, icon: 'icon-support', accent: '#f8e1b1', delay: '100ms' },
  ].filter(card => card.title || card.text);
  if (!cards.length) return null;

  return <div className="row gutter-y-30">
    {cards.map(({ title, text, icon, accent, delay }) => <div className="col-lg-6 col-md-6 wow fadeInUp" data-wow-delay={delay} key={icon}>
      <div className="service-details__item h-100" style={{ '--accent-color': accent }}>
        <div className="service-details__item__icon" aria-hidden="true">
          <i className={icon} />
          <span className="service-details__item__icon__zoom"><i className={icon} /></span>
        </div>
        {title && <h3 className="service-details__item__title">{title}</h3>}
        {text && <p className="service-details__item__text">{text}</p>}
      </div>
    </div>)}
  </div>;
}

function ServiceSupport({ details }) {
  const { supportTitle, supportIntro, supportNote } = details;
  const image = photo(details.supportImage);
  const checklist = (details.supportChecklist || '').split(/\r?\n/).map(item => item.trim()).filter(Boolean);
  const hasCopy = Boolean(supportTitle || supportIntro || checklist.length || supportNote);
  if (!image && !hasCopy) return null;

  return <div className="row gutter-y-30 mt30">
    {image && <div className="col-lg-5">
      <div className="service-details__image"><img src={image} alt="" loading="lazy" /></div>
    </div>}
    {hasCopy && <div className={image ? 'col-lg-7' : 'col-12'}>
      <div className="service-details__support">
        {supportTitle && <h3 className="service-details__sub-title">{supportTitle}</h3>}
        {supportIntro && <p className="service-details__text">{supportIntro}</p>}
        {!!checklist.length && <ul className="list-unstyled service-details__list">
          {checklist.map((item, index) => <li key={index}><i className="fas fa-check" aria-hidden="true" />{item}</li>)}
        </ul>}
        {supportNote && <p className="service-details__text">{supportNote}</p>}
      </div>
    </div>}
  </div>;
}
