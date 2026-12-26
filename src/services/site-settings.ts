import { SITE_SETTINGS } from '@/constants/ApplicationUrl';
import type { SiteSettingsData } from '@/types/site-settings';
import Api from '@/utils/Api';

const unwrap = (response: any) => response?.data ?? response;

export const siteSettingsErrorMessage = (error: any, fallback: string) => {
  const message = error?.response?.data?.message || error?.message;
  return Array.isArray(message) ? message.join(', ') : message || fallback;
};

export async function getSiteSettings(): Promise<SiteSettingsData> {
  const payload = unwrap(await Api.GET(SITE_SETTINGS));
  return (
    payload?.siteSettings ?? {
      header: { address: '', email: '', phone: '', siteLogo: null, siteLogoAlt: '' },
      footer: { title: '', description: '', copyright: '', phone: '', email: '', address: '', footerLogo: null },
      pages: { defaultBanner: null },
    }
  );
}

export async function updateSiteSettings(formData: FormData) {
  return unwrap(await Api.PATCHDATA(SITE_SETTINGS, formData));
}
