import { assets } from './content';
import { photo, safeLink, templateImages } from './careold-content';
import { SocialLinks } from './SiteHeader';

export default function SiteFooter({ footer, menus, socials, fields, articles }) {
  return <footer className="main-footer">
    <div className="main-footer__shape-two" style={{ backgroundImage: `url(${templateImages}shapes/footer-1-shape-2.png)` }} />
    <div className="main-footer__top"><div className="container"><div className="row gutter-y-40">
      <div className="col-md-6 col-xl-3 wow fadeInUp" data-wow-delay="0ms"><div className="footer-widget footer-widget--about">
        <a href="/" className="footer-widget__logo"><img src={photo(footer?.footerLogo, assets + '/logo.webp')} width="185" alt={footer?.title || 'Promise4u Care Services Pvt Ltd'} /></a>
        <div className="footer-widget__text" dangerouslySetInnerHTML={{ __html: footer?.description || '' }} />
        {footer?.address && <address className="footer-widget__text mt-3">
          <strong>Registered Office</strong><br />{footer.address}
        </address>}
        <p className="footer-widget__text mt-2"><strong>CIN</strong> U86909WR2026PTC298675</p>
        <div className="main-footer__shape-one" aria-hidden="true" style={{ backgroundImage: `url(${templateImages}shapes/footer-1-shape-1.png)` }} />
      </div></div>
      <div className="col-md-6 col-xl-3 wow fadeInUp" data-wow-delay="100ms"><div className="footer-widget footer-widget--links">
        <h2 className="footer-widget__title">{fields.care_footer_links || 'Links'}</h2>
        <ul className="list-unstyled footer-widget__links">{menus.map(item => <li key={item.id}><a href={safeLink(item.url)} target={item.target === 'blank' ? '_blank' : undefined} rel={item.target === 'blank' ? 'noopener noreferrer' : undefined}>{item.title}</a></li>)}</ul>
      </div></div>
      <div className="col-md-6 col-xl-3 wow fadeInUp" data-wow-delay="200ms"><div className="footer-widget footer-widget--post">
        <h2 className="footer-widget__title">{fields.care_footer_articles || 'Latest Guides'}</h2>
        <ul className="list-unstyled">
          {articles.map((article, index) => <li key={article.slug} className="footer-widget--post__item">
            <div className="footer-widget--post__img"><img src={photo(article.featureImage, assets + '/about.webp')} alt="" width="48" height="48" loading="lazy" /></div>
            <div className="footer-widget--post__content">
              <span className="p4-footer-guide-step">Step {index + 1}</span>
              <h3 className="footer-widget--post__title"><a href={'/' + encodeURIComponent(article.slug)}>{article.title}</a></h3>
            </div>
          </li>)}
        </ul>
      </div></div>
      <div className="col-md-6 col-xl-3 wow fadeInUp" data-wow-delay="300ms"><div className="footer-widget footer-widget--mail">
        <h2 className="footer-widget__title">{fields.care_footer_find || 'Find Care'}</h2>
        <p className="footer-widget__text">{fields.care_footer_find_copy}</p>
        <form action="/search" method="get" className="footer-widget__newsletter" role="search">
          <input type="text" name="q" aria-label="Find care" placeholder="Search for care" maxLength={100} required />
          <button type="submit" className="icon-up-right-arrow" aria-label="Search" />
        </form>
      </div></div>
    </div></div></div>
    <div className="main-footer__bottom wow fadeInUp" style={{ backgroundImage: `url(${templateImages}shapes/footer-1-copyright-bg.png)` }}>
      <div className="container"><div className="main-footer__bottom__inner">
        {footer?.copyright
          ? <div className="main-footer__copyright" dangerouslySetInnerHTML={{ __html: footer.copyright }} />
          : <p className="main-footer__copyright">© Copyright <span className="dynamic-year">{new Date().getFullYear()}</span> by {footer?.title || 'Promise4u Care Services Pvt Ltd'}.</p>}
        {!!socials.length && <div className="main-footer__social"><SocialLinks socials={socials} /></div>}
      </div></div>
    </div>
  </footer>;
}
