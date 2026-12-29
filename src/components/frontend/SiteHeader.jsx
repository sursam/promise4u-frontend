import { area, assets, defaultNav } from './content';
import { photo, safeLink, templateImages } from './careold-content';

export function SocialLinks({ socials }) {
  return socials.filter(item => /^https?:\/\//i.test(item.url)).map(item =>
    <a href={safeLink(item.url)} key={item.url} target="_blank" rel="noopener noreferrer">
      <i className={item.iconClassName} aria-hidden="true" /><span className="p4-screen-reader">{item.iconName}</span>
    </a>
  );
}

export function TemplateButton({ href, children, className = '' }) {
  return <a href={href} className={('careold-btn ' + className).trim()}><i aria-hidden="true">{children}</i><span>{children}</span></a>;
}

function MenuItems({ menus, nested = false }) {
  return <ul className={nested ? 'sub-menu' : 'main-menu__list'}>{menus.map(item => {
    const children = item.children || [];
    return <li key={item.id} className={children.length ? 'dropdown' : undefined}>
      <a href={safeLink(item.url, '#main-content')} target={item.target === 'blank' ? '_blank' : undefined} rel={item.target === 'blank' ? 'noopener noreferrer' : undefined}>{item.title}</a>
      {!!children.length && <MenuItems menus={children} nested />}
    </li>;
  })}</ul>;
}

export default function SiteHeader({ header, menus, socials, fields }) {
  const logo = header?.siteLogo === assets + '/logo.webp'
    ? '/branding/promise4u-transparent.png'
    : photo(header?.siteLogo, '/branding/promise4u-transparent.png');
  return <>
    <div className="topbar-one" style={{ backgroundImage: `url(${templateImages}shapes/topbar-bg.jpg)` }}>
      <div className="container-fluid"><div className="topbar-one__inner">
        <ul className="list-unstyled topbar-one__info">
          <li className="topbar-one__info__item"><i className="fas fa-map-marker-alt topbar-one__info__icon" aria-hidden="true" /><a href="/locations">{header?.address || area}</a></li>
          {header?.email && <li className="topbar-one__info__item"><i className="fas fa-envelope topbar-one__info__icon" aria-hidden="true" /><a href={'mailto:' + header.email}>{header.email}</a></li>}
        </ul>
        <div className="topbar-one__right">
          {fields.care_topbar_note && <p className="topbar-one__text"><i className="fas fa-phone-square-alt topbar-one__text__icon" aria-hidden="true" />{fields.care_topbar_note}</p>}
          <ul className="list-unstyled topbar-one__links p4-topbar-actions">
            <li><a href="/faq" aria-label="Help"><i className="fas fa-question-circle" aria-hidden="true" /><span aria-hidden="true">Help</span></a></li>
            <li><a href="/contact-us" aria-label="Contact"><i className="fas fa-envelope" aria-hidden="true" /><span aria-hidden="true">Contact</span></a></li>
          </ul>
          {!!socials.length && <div className="topbar-one__social"><SocialLinks socials={socials} /></div>}
        </div>
      </div></div>
    </div>
    <header className="main-header sticky-header sticky-header--normal">
      <div className="container-fluid"><div className="main-header__inner">
        <div className="main-header__logo"><a href="/"><img src={logo} width="232" alt={header?.siteLogoAlt || 'Promise4u Elder Care'} /></a></div>
        <nav className="main-header__nav main-menu" aria-label="Main navigation"><MenuItems menus={menus ?? defaultNav} /></nav>
        <div className="main-header__right">
          <button className="mobile-nav__btn mobile-nav__toggler p4-template-icon-button" type="button" aria-label="Open navigation"><span /><span /><span /></button>
          <div className="main-header__info">
            <div className="main-header__info__icon"><i className="icon-phone" aria-hidden="true" /><span className="main-header__info__icon__zoom"><i className="icon-phone" aria-hidden="true" /></span></div>
            {header?.phone ? <a href={'tel:' + header.phone}>{header.phone}</a> : <a href="/contact-us">Talk to us</a>}
          </div>
          <a className="main-header__cart search-toggler" href="/search" aria-label="Search"><i className="icon-search1" aria-hidden="true" /></a>
          <div className="main-header__btn"><TemplateButton href={safeLink(fields.care_header_link, '/contact-us')}>{fields.care_header_button || 'Get a Consultation'}</TemplateButton></div>
        </div>
      </div></div>
    </header>
  </>;
}

export function TemplateOverlays({ header, socials }) {
  return <>
    <div className="mobile-nav__wrapper">
      <div className="mobile-nav__overlay mobile-nav__toggler" />
      <div className="mobile-nav__content">
        <button type="button" aria-label="Close navigation" className="mobile-nav__close mobile-nav__toggler p4-template-icon-button"><i className="fa fa-times" aria-hidden="true" /></button>
        <div className="logo-box"><a href="/"><img src={photo(header?.siteLogo, assets + '/logo.webp')} width="155" alt={header?.siteLogoAlt || 'Promise4u Elder Care'} /></a></div>
        <nav className="mobile-nav__container" aria-label="Mobile navigation" />
        <ul className="mobile-nav__contact list-unstyled">
          {header?.email && <li><i className="fa fa-envelope" aria-hidden="true" /><a href={'mailto:' + header.email}>{header.email}</a></li>}
          {header?.phone && <li><i className="fa fa-phone-alt" aria-hidden="true" /><a href={'tel:' + header.phone}>{header.phone}</a></li>}
        </ul>
        {!!socials.length && <div className="mobile-nav__social"><SocialLinks socials={socials} /></div>}
      </div>
    </div>
    <div className="search-popup">
      <div className="search-popup__overlay search-toggler" />
      <div className="search-popup__content">
        <form role="search" method="get" className="search-popup__form" action="/search">
          <input type="search" name="q" aria-label="Search services and guides" placeholder="Search Here..." required maxLength={100} />
          <button type="submit" aria-label="Search" className="careold-btn"><span><i className="icon-search1" aria-hidden="true" /></span></button>
        </form>
      </div>
    </div>
    <a href="#page-top" data-target="html" className="scroll-to-target scroll-to-top" aria-label="Back to top"><span className="scroll-to-top__text">back top</span><span className="scroll-to-top__wrapper"><span className="scroll-to-top__inner" /></span></a>
  </>;
}
