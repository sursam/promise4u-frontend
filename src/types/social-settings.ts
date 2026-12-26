export interface SocialSettingItem {
  iconClassName: string;
  iconName: string;
  url: string;
}

export interface SocialSettingsResponse {
  status: number;
  message?: string;
  socialSettings: SocialSettingItem[];
}
