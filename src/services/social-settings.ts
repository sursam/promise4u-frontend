import { SOCIAL_SETTINGS } from '@/constants/ApplicationUrl';
import type { SocialSettingItem, SocialSettingsResponse } from '@/types/social-settings';
import Api from '@/utils/Api';

const unwrap = (response: any) => response?.data ?? response;

export const socialSettingsErrorMessage = (error: any, fallback: string) => {
  const message = error?.response?.data?.message || error?.message;
  return Array.isArray(message) ? message.join(', ') : message || fallback;
};

export async function getSocialSettings(): Promise<SocialSettingItem[]> {
  const payload: SocialSettingsResponse = unwrap(await Api.GET(SOCIAL_SETTINGS));
  return Array.isArray(payload?.socialSettings) ? payload.socialSettings : [];
}

export async function updateSocialSettings(socialSettings: SocialSettingItem[]) {
  return unwrap(await Api.PATCH(SOCIAL_SETTINGS, { socialSettings }));
}
