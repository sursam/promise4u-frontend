import { COUNTER_SETTINGS } from '@/constants/ApplicationUrl';
import type { CounterSettingItem, CounterSettingsResponse } from '@/types/counter-settings';
import Api from '@/utils/Api';

const unwrap = (response: any) => response?.data ?? response;

export const counterSettingsErrorMessage = (error: any, fallback: string) => {
  const message = error?.response?.data?.message || error?.message;
  return Array.isArray(message) ? message.join(', ') : message || fallback;
};

export async function getCounterSettings(): Promise<CounterSettingItem[]> {
  const payload: CounterSettingsResponse = unwrap(await Api.GET(COUNTER_SETTINGS));
  return Array.isArray(payload?.counterSettings) ? payload.counterSettings : [];
}

export async function updateCounterSettings(counterSettings: CounterSettingItem[]) {
  return unwrap(await Api.PATCH(COUNTER_SETTINGS, { counterSettings }));
}

