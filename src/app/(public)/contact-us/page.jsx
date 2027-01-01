import { optionalApi, pageMetadata, publicPage } from '@/lib/public-api';
import { getMapEmbedUrl } from '@/lib/map-embed';
import ContactForm from '@/components/frontend/ContactForm';
import { PageHeader, RichText } from '@/components/frontend/Sections';
import { area } from '@/components/frontend/content';
import { photo, templateImages } from '@/components/frontend/careold-content';

export async function generateMetadata() {
  return pageMetadata(await publicPage('contact-us'));
}

function ContactInfo({ icon, title, children }) {
  return <li className="contact-one__info__item">
    <div className="contact-one__info__icon" aria-hidden="true"><i className={icon} /><span className="contact-one__info__icon__zoom"><i className={icon} /></span></div>
    <div className="contact-one__info__content"><h3 className="contact-one__info__title">{title}</h3><p className="contact-one__info__text">{children}</p></div>
  </li>;
}

export default async function Contact({ searchParams }) {
  const { service, plan, period, topic } = await searchParams;
  const planSubject = typeof plan === 'string' && plan.trim() && plan.length <= 130
    ? `Membership enquiry: ${plan.trim()}${['Quarterly', 'Half-yearly', 'Yearly'].includes(period) ? ` (${period})` : ''}`
    : '';
  const initialSubject = topic === 'partnership' ? 'Partnership enquiry' : planSubject;
  const [page, { services }, { siteSettings }] = await Promise.all([
    publicPage('contact-us'),
    optionalApi('services?status=active&sortBy=createdAt&sortOrder=asc&limit=100', { services: [] }),
    optionalApi('settings/site-settings', {}),
  ]);
  const fields = page.fields;
  const selected = services.find(item => item.slug === service)?.slug || '';
  const careArea = siteSettings?.header?.address || area;
  const registeredAddress = siteSettings?.footer?.address;
  const phone = siteSettings?.header?.phone || siteSettings?.footer?.phone;
  const email = siteSettings?.header?.email || siteSettings?.footer?.email;
  const map = getMapEmbedUrl(fields.care_contact_map_url);
  const illustration = photo(fields.care_contact_illustration, templateImages + 'shapes/contact-2-1.png');
  return <>
    <PageHeader title={page.title} banner={fields.care_page_banner} pageKey="contact-us" />
    <section className="contact-one">
      <div className="container"><div className="row gutter-y-30">
        <div className="col-lg-5"><div className="contact-one__content">
          <h2 className="contact-one__title sec-title__title bw-split-in-up">{page.heading || page.title}</h2>
          <RichText html={page.description} className="contact-one__text" />
          <ul className="list-unstyled contact-one__info">
            <ContactInfo icon="icon-location-pin" title={fields.care_contact_area_label || 'Care Areas'}><a href="/locations">{careArea}</a></ContactInfo>
            {registeredAddress && registeredAddress !== careArea && <ContactInfo icon="icon-location-pin" title="Registered Office">{registeredAddress}</ContactInfo>}
            <ContactInfo icon="icon-customer-support" title={fields.care_contact_support_label || 'Support'}>
              {phone && <a href={'tel:' + phone}>{phone}</a>}{phone && email && <br />}{email && <a href={'mailto:' + email}>{email}</a>}
              {!phone && !email && <a href="#contact-form">Send us a message</a>}
            </ContactInfo>
          </ul>
        </div></div>
        <div className="col-lg-7">
          <div className="google-map google-map__contact">
            {map
              ? <><iframe className="map__contact" src={map} title={fields.care_contact_map_title || 'Promise4u service area'} loading="lazy" referrerPolicy="strict-origin-when-cross-origin" allowFullScreen />
                <a className="p4-contact-open-map" href={map} target="_blank" rel="noopener noreferrer">Open map</a></>
              : <div className="p4-contact-map-fallback"><a href="/locations">Explore our care areas</a></div>}
          </div>
        </div>
      </div></div>
    </section>
    <section className="contact-two" id="contact-form">
      <div className="contact-two__bg" style={{ backgroundImage: `url(${templateImages}shapes/contact-bg.jpg)` }} />
      <div className="container"><div className="row gutter-y-30">
        <div className="col-lg-5 wow fadeInUp" data-wow-delay="100ms">
          <div className="contact-two__content">
            <h2 className="contact-two__title sec-title__title bw-split-in-up">{fields.care_contact_form_heading || 'Send Us A Message'}</h2>
            <p className="contact-two__text">{fields.care_contact_form_copy}</p>
            <img src={illustration} alt="" loading="lazy" />
          </div>
        </div>
        <div className="col-lg-7 wow fadeInUp" data-wow-delay="200ms">
          <ContactForm key={selected || initialSubject} services={services.map(({ slug, title }) => ({ slug, title }))} selectedService={selected} initialSubject={initialSubject} button={fields.care_contact_form_button || 'Send Enquiry'} />
        </div>
      </div></div>
    </section>
  </>;
}
