import Api from "@/utils/Api";
import { CUSTOM_FIELD_GROUPS } from "@/constants/ApplicationUrl";
import type { CustomFieldGroup, CustomFieldGroupPayload } from "@/types/custom-field";

const unwrap = (response: any) => response?.data ?? response;

export async function listCustomFieldGroups(query: Record<string, string | number>) {
  const params = new URLSearchParams();
  Object.entries(query).forEach(([key, value]) => { if (value !== "") params.set(key, String(value)); });
  const payload = unwrap(await Api.GET(`${CUSTOM_FIELD_GROUPS}?${params.toString()}`));
  const groups = payload?.groups ?? [];
  if (!Array.isArray(groups) || groups.some(group => !group || typeof group !== 'object' || !group.id)) {
    throw new Error('The server returned invalid custom field group data. Please reload the page.');
  }
  const meta = payload?.meta ?? {};
  return {
    groups: groups as CustomFieldGroup[],
    total: Number(meta.total ?? groups.length),
    totalPages: Number(meta.totalPages ?? 1),
  };
}

export async function getCustomFieldGroupOptions(pageIds: string[] = []): Promise<CustomFieldGroup[]> {
  const params = new URLSearchParams();
  pageIds.forEach((pageId) => params.append("pageId", pageId));
  const payload = unwrap(await Api.GET(`${CUSTOM_FIELD_GROUPS}/options?${params.toString()}`));
  return payload?.groups ?? [];
}

export async function getCustomFieldGroup(id: string): Promise<CustomFieldGroup> {
  const payload = unwrap(await Api.GET(`${CUSTOM_FIELD_GROUPS}/${encodeURIComponent(id)}`));
  return payload?.group ?? payload;
}

export const createCustomFieldGroup = (payload: CustomFieldGroupPayload) => Api.POST(CUSTOM_FIELD_GROUPS, payload);
export const updateCustomFieldGroup = (id: string, payload: CustomFieldGroupPayload) => Api.PATCH(`${CUSTOM_FIELD_GROUPS}/${encodeURIComponent(id)}`, payload);
export const updateCustomFieldGroupStatus = (id: string, status: string) => Api.PATCH(`${CUSTOM_FIELD_GROUPS}/${encodeURIComponent(id)}/status`, { status });
export const deleteCustomFieldGroup = (id: string) => Api.DELETE(`${CUSTOM_FIELD_GROUPS}/${encodeURIComponent(id)}`);
