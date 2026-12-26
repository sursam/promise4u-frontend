export interface SiteSettingsData {
  header: {
    address: string;
    email: string;
    phone: string;
    siteLogo: string | null;
    siteLogoAlt?: string;
  };
  footer: {
    title: string;
    description: string;
    copyright: string;
    phone: string;
    email: string;
    address: string;
    footerLogo: string | null;
  };
  pages: {
    defaultBanner: string | null;
  };
}
