export interface CounterSettingItem {
  icon: string;
  value: string;
  suffix?: string;
  label: string;
  status?: 'active' | 'inactive';
}

export interface CounterSettingsResponse {
  status: number;
  message?: string;
  counterSettings: CounterSettingItem[];
}

