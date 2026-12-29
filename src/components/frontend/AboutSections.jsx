import { assets } from './content';
import { arrayField, photo, safeLink, templateImages } from './careold-content';
import { careoldWhy } from './CareoldHome';
import { Heading, RichText } from './Sections';
import { TemplateButton } from './SiteHeader';

const shape = name => templateImages + 'shapes/' + name;
const background = name => ({ backgroundImage: `url(${shape(name)})` });
const featureColors = ['#b5e5d9', '#fbece5', '#effbc4'];
const testimonialBreakpoints = { 0: { items: 1 }, 992: { items: 2 } };
const teamBreakpoints = { 0: { items: 1 }, 768: { items: 2 }, 992: { items: 3 }, 1200: { items: 4 } };

function AnimatedIcon({ base, icon }) {
  return <div className={base} aria-hidden="true">
    <i className={icon} />
    <span className={base + '__zoom'}><i className={icon} /></span>
  </div>;
}

function Carousel({ className, responsive, children }) {
  const options = { items: 1, margin: 30, loop: false, smartSpeed: 700, nav: false, dots: true, autoplay: false, responsive };
  return <div className={className + ' careold-owl__carousel careold-owl__carousel--basic-nav owl-carousel'} data-owl-options={JSON.stringify(options)}>
    {children}
  </div>;
}

function AboutIntro({ page, fields }) {
  const highlights = [
    [fields.care_about_box_1, fields.care_about_box_1_text, 'icon-strategies', '#c4eee4'],
    [fields.care_about_box_2, fields.care_about_box_2_text, 'icon-complete', '#f8ce75'],
  ];
  const count = Math.max(0, Number(fields.care_about_intro_count) || 0);
  return <section className="about-two">
    <div className="about-two__bg" />
    <div className="about-two__shape" style={background('about-1-shape-2.png')} />
    <div className="container"><div className="row">
      <div className="col-lg-6">
        <div className="about-two__image wow fadeInLeft" data-wow-delay="0ms">
          <img src={photo(fields.care_about_intro_image, photo(page.featureImage, templateImages + 'resources/about-2-1.jpg'))} alt="" />
          <div className="about-two__image__experiance count-box wow fadeInUp" data-wow-delay="200ms">
            <p className="about-two__image__experiance__count"><span className="count-text" data-stop={count} data-speed="1500">0</span></p>
            <p className="about-two__image__experiance__text">{fields.care_about_intro_count_label}</p>
            <img src={shape('star.png')} alt="" />
          </div>
          {fields.care_about_badge_note && <div className="about-two__image__ratings wow fadeInUp" data-wow-delay="300ms">
            <div className="about-two__image__ratings__icon"><img src={shape('star.png')} alt="" /></div>
            {fields.care_about_badge_note}
          </div>}
        </div>
      </div>
      <div className="col-lg-6 wow fadeInRight" data-wow-delay="300ms">
        <div className="about-two__content">
          <Heading label={fields.care_about_tagline}>{fields.care_about_heading || page.heading || page.title}</Heading>
          <RichText html={page.description} className="about-two__content__text" />
          {highlights.filter(([title]) => title).map(([title, description, icon, color]) => <div className="about-two__content__box" style={{ '--accent-color': color }} key={icon}>
            <AnimatedIcon base="about-two__content__box__icon" icon={icon} />
            <h3 className="about-two__content__box__title">{title}</h3>
            <p className="about-two__content__box__text">{description}</p>
          </div>)}
          <ul className="about-two__content__list">
            {[fields.care_about_point_1, fields.care_about_point_2].map((point, index) => point && <li key={index}><span className="icon-check" aria-hidden="true" />{point}</li>)}
          </ul>
          <TemplateButton href="/locations">{fields.care_about_button || 'Learn More'}</TemplateButton>
        </div>
      </div>
    </div></div>
  </section>;
}

function AboutFeatures({ fields }) {
  const features = arrayField(fields, 'care_features');
  return <section className="feature-two feature-two--about">
    <div className="feature-two__bg" style={background('feature-bg-2.jpg')} />
    <div className="container">
      <div className="row gutter-y-30">{features.map((feature, index) =>
        <div className="col-lg-4 col-md-6 wow fadeInUp" data-wow-delay={index * 100 + 'ms'} key={index}>
          <div className="feature-two__item text-center" style={{ '--accent-color': featureColors[index % featureColors.length] }}>
            <AnimatedIcon base="feature-two__item__icon" icon={feature.icon} />
            <h3 className="feature-two__item__title p4-about-lines">{feature.title}</h3>
            <p className="feature-two__item__text">{feature.text}</p>
          </div>
        </div>
      )}</div>
      <h2 className="sec-title__title feature-two__bottom bw-split-in-up">{fields.care_about_feature_statement}</h2>
    </div>
  </section>;
}

function AboutFeedback({ fields, testimonials, faqs }) {
  const fromFamilies = Boolean(testimonials.length);
  const entries = fromFamilies ? testimonials : faqs;
  if (!entries.length) return null;
  return <section className="testimonials-two">
    <div className="testimonials-two__bg" style={background('testimonial-bg-2.png')} />
    <div className="container"><Heading center label={fields[fromFamilies ? 'care_reviews_tagline' : 'care_questions_tagline']}>
      {fields[fromFamilies ? 'care_reviews_heading' : 'care_questions_heading']}
    </Heading></div>
    <div className="testimonials-two__container container">
      <Carousel className="testimonials-two__carousel careold-owl__carousel--with-shadow" responsive={testimonialBreakpoints}>
        {entries.map((item, index) => {
          const rating = Math.max(0, Math.min(5, Math.floor(Number(item.rating) || 0)));
          return <div className="item" key={item.id}>
            <article className={'testimonials-card-two wow fadeInUp' + (fromFamilies ? '' : ' p4-about-faq-card')} data-wow-duration="1500ms" data-wow-delay={index * 100 + 'ms'}>
              <div className="testimonials-card-two__bg" style={background('testi-card-bg-2-1.jpg')} />
              <div className="testimonials-card-two__top">
                <div className="testimonials-card-two__quote"><i className="icon-quote" aria-hidden="true" /></div>
                {!!rating && <div className="testimonials-card-two__rating" aria-label={rating + ' out of 5 stars'}>
                  {Array.from({ length: rating }, (_, i) => <i key={i} className="icon-star" aria-hidden="true" />)}
                </div>}
              </div>
              {fromFamilies
                ? <>
                  <p className="testimonials-card-two__content">{item.shortDescription}</p>
                  <h3 className="testimonials-card-two__name">{item.name}</h3>
                </>
                : <>
                  <h3 className="testimonials-card-two__name">{item.question}</h3>
                  <RichText className="testimonials-card-two__content" html={item.answer} />
                </>}
              <div className="testimonials-card-two__image"><img src={assets + '/icon.png'} alt="" loading="lazy" /></div>
            </article>
          </div>;
        })}
      </Carousel>
    </div>
  </section>;
}

function AboutTeam({ fields }) {
  const roles = arrayField(fields, 'care_about_roles');
  if (!roles.length) return null;
  return <section className="team-two">
    <div className="team-two__bg" style={background('team-bg-1.jpg')} />
    <div className="container"><div className="row">
      <div className="col-lg-8"><Heading label={fields.care_team_tagline}>{fields.care_team_heading}</Heading></div>
      <div className="col-lg-4"><div className="team-two__btn"><TemplateButton href="/services">{fields.care_about_team_button || 'Explore Services'}</TemplateButton></div></div>
    </div></div>
    <div className="container team-two__container">
      <Carousel className="team-two__carousel" responsive={teamBreakpoints}>
        {roles.map((role, index) => {
          const href = safeLink(role.href, '/services');
          return <div className="item" key={index}>
            <article className="team-card-two wow fadeInUp" data-wow-duration="1500ms" data-wow-delay={index * 100 + 'ms'}>
              <div className="team-card-two__image"><img src={photo(role.image, templateImages + 'team/team-2-1.jpg')} alt="" loading="lazy" /></div>
              <div className="team-card-two__content">
                <div className="team-card-two__social"><a href={href} aria-label={'Learn about ' + role.title}><i className="icon-up-right-arrow" aria-hidden="true" /></a></div>
                <h3 className="team-card-two__title"><a href={href}>{role.title}</a></h3>
                <p className="team-card-two__designation">{role.role}</p>
              </div>
            </article>
          </div>;
        })}
      </Carousel>
    </div>
  </section>;
}

function AboutPartners({ partners }) {
  if (!partners.length) return null;
  return <section className="p4-inner-section"><div className="container">
    <Heading>Trusted Partners</Heading>
    <ul className="p4-partner-list">{partners.map(item => {
      const logo = <img src={photo(item.logo)} alt={item.logoAltText || item.name} width="140" height="72" loading="lazy" />;
      return <li key={item.id}>{item.websiteUrl
        ? <a href={safeLink(item.websiteUrl)} target="_blank" rel="noopener noreferrer">{logo}</a>
        : logo}</li>;
    })}</ul>
  </div></section>;
}

export default function AboutSections({ page, partners, testimonials, faqs }) {
  const fields = page.fields;
  return <>
    <AboutIntro page={page} fields={fields} />
    <AboutFeatures fields={fields} />
    {!!arrayField(fields, 'care_why_cards').length && <div className="p4-template-section" dangerouslySetInnerHTML={{ __html: careoldWhy(fields) }} />}
    <AboutFeedback fields={fields} testimonials={testimonials} faqs={faqs} />
    <AboutTeam fields={fields} />
    <AboutPartners partners={partners} />
    <section className="cta-one cta-one--about">
      <div className="container wow fadeInUp" data-wow-delay="200ms"><div className="cta-one__inner text-center">
        <div className="cta-one__inner__shape-one" /><div className="cta-one__inner__shape-two" /><div className="cta-one__inner__shape-three" />
        <h2 className="cta-one__title">{fields.care_about_cta_title}</h2>
        <p className="cta-one__text">{fields.care_about_cta_copy}</p>
        <TemplateButton href="/contact-us">{fields.care_about_cta_button || 'Contact Our Team'}</TemplateButton>
      </div></div>
    </section>
  </>;
}
