import Api from "@/utils/Api";
import { CUSTOM_FIELDS, PAGES } from "@/constants/ApplicationUrl";
import type { CustomFieldDefinition, CustomFieldPayload, PageOption } from "@/types/custom-field";

const unwrap = (response: any) => response?.data ?? response;
export const getCustomFieldErrorMessage = (error: any, fallback: string) => {
  const message = error?.response?.data?.message || error?.message;
  return Array.isArray(message) ? message.join(", ") : message || fallback;
};

export async function listCustomFields(query: Record<string, string | number>) {
  const params = new URLSearchParams();
  Object.entries(query).forEach(([key, value]) => { if (value !== "") params.set(key, String(value)); });
  const payload = unwrap(await Api.GET(`${CUSTOM_FIELDS}?${params.toString()}`));
  const customFields = payload?.customFields ?? [];
  const meta = payload?.meta ?? {};
  return { customFields: customFields as CustomFieldDefinition[], total: Number(meta.total ?? customFields.length), totalPages: Number(meta.totalPages ?? 1) };
}

export async function getCustomField(id: string): Promise<CustomFieldDefinition> {
  const payload = unwrap(await Api.GET(`${CUSTOM_FIELDS}/${encodeURIComponent(id)}`));
  return payload?.customField ?? payload;
}

export async function searchPageOptions(search = ""): Promise<PageOption[]> {
  const payload = unwrap(await Api.GET(`${CUSTOM_FIELDS}/page-options?search=${encodeURIComponent(search)}&limit=100`));
  return payload?.pages ?? [];
}

export async function getPageCustomFields(pageId: string): Promise<CustomFieldDefinition[]> {
  const payload = unwrap(await Api.GET(`${PAGES}/${encodeURIComponent(pageId)}/custom-fields`));
  return payload?.fields ?? [];
}

export const createCustomField = (payload: CustomFieldPayload) => Api.POST(CUSTOM_FIELDS, payload);
export const updateCustomField = (id: string, payload: CustomFieldPayload) => Api.PATCH(`${CUSTOM_FIELDS}/${encodeURIComponent(id)}`, payload);
export const deleteCustomField = (id: string) => Api.DELETE(`${CUSTOM_FIELDS}/${encodeURIComponent(id)}`);
export const updateCustomFieldStatus = (id: string, status: string) => Api.PATCH(`${CUSTOM_FIELDS}/${encodeURIComponent(id)}/status`, { status });
