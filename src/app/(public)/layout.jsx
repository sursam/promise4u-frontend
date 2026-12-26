import '@/styles/promise4u.css';
import '@/styles/careold-site.css';
import { optionalApi } from '@/lib/public-api';
import SiteHeader, { TemplateOverlays } from '@/components/frontend/SiteHeader';
import SiteFooter from '@/components/frontend/SiteFooter';
import CareChatbot from '@/components/frontend/CareChatbot';
import TemplateRuntime from '@/components/frontend/TemplateRuntime';
import { defaultNav } from '@/components/frontend/content';
import { fieldsOf, publicArticles, templateAssets } from '@/components/frontend/careold-content';

const stylesheets = [
  'vendors/bootstrap/css/bootstrap.min.css',
  'vendors/animate/animate.min.css',
  'vendors/fontawesome/css/all.min.css',
  'vendors/careold-icons/style.css',
  'vendors/owl-carousel/css/owl.carousel.min.css',
  'vendors/owl-carousel/css/owl.theme.default.min.css',
  'vendors/jquery-magnific-popup/jquery.magnific-popup.css',
  'css/careold.css',
];

export default async function PublicLayout({ children }) {
  const [{ siteSettings }, { menus }, { socialSettings }, home, articles] = await Promise.all([
    optionalApi('settings/site-settings', {}),
    optionalApi('frontend-menus/public', { menus: defaultNav }),
    optionalApi('settings/socials', { socialSettings: [] }),
    optionalApi('pages/public/home', null),
    publicArticles(),
  ]);
  const fields = fieldsOf(home);
  return <div className="careold-site custom-cursor" id="page-top">
    {stylesheets.map(path => <link key={path} rel="stylesheet" href={templateAssets + path} precedence="careold" />)}
    <a className="p4-template-skip" href="#main-content">Skip to main content</a>
    <div className="custom-cursor__cursor" aria-hidden="true" />
    <div className="custom-cursor__cursor-two" aria-hidden="true" />
    <div className="preloader" aria-hidden="true"><div className="preloader__image" style={{ backgroundImage: `url(${templateAssets}images/loader.png)` }} /></div>
    <noscript><style>{'.careold-site .preloader { display: none } .careold-site .owl-carousel { display: block }'}</style></noscript>
    <div className="page-wrapper">
      <SiteHeader header={siteSettings?.header} menus={menus} socials={socialSettings} fields={fields} />
      <main id="main-content">{children}</main>
      <SiteFooter footer={siteSettings?.footer} menus={menus} socials={socialSettings} fields={fields} articles={articles} />
    </div>
    <TemplateOverlays header={siteSettings?.header} socials={socialSettings} />
    <div className="promise4u careold-chat-host"><CareChatbot /></div>
    <TemplateRuntime />
  </div>;
}
