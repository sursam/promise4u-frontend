import { arrayField, photo, safeLink } from './careold-content';
import { RichText } from './Sections';
import { TemplateButton } from './SiteHeader';

export default function AboutCarePage({ page }) {
  const items = arrayField(page.fields, 'care_about_page_items');
  const { care_partner_enquiry_heading: enquiryHeading, care_partner_enquiry_copy: enquiryCopy } = page.fields;
  const cta = page.fields.care_about_page_cta_label;

  return <section className="p4-about-care p4-inner-section">
    <div className="container">
      <div className="p4-about-care__intro">
        <h2 className="sec-title__title">{page.heading || page.title}</h2>
        <RichText html={page.description} />
      </div>
      {items.length > 0 && <ul role="list" className={'p4-about-care__grid' + (items.some(item => photo(item.image)) ? ' p4-about-care__photo-grid' : '')}>
        {items.map((item, index) => {
          const image = photo(item.image);
          const icon = /^icon-[a-z0-9-]+$/.test(item.icon) ? item.icon : 'icon-check';
          return <li key={index} className={image ? 'p4-about-care__photo-card' : undefined}>
            {image ? <img src={image} alt="" loading="lazy" width="960" height="540" /> :
              <span className="p4-about-care__mark" aria-hidden="true"><i className={icon} /></span>}
            <div className="p4-about-care__item-copy">
              <h3>{item.title}</h3>
              <p>{item.text}</p>
            </div>
          </li>;
        })}
      </ul>}
      {(enquiryHeading || enquiryCopy || cta) && <div className={'p4-about-care__action' + (enquiryHeading || enquiryCopy ? ' p4-partner-enquiry' : '')}>
        {enquiryHeading && <h3>{enquiryHeading}</h3>}
        {enquiryCopy && <p>{enquiryCopy}</p>}
        {cta && <TemplateButton href={safeLink(page.fields.care_about_page_cta_link, '/contact-us')}>{cta}</TemplateButton>}
      </div>}
    </div>
  </section>;
}
