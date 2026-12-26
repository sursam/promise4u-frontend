import Api from "@/utils/Api";
import { PAGES } from "@/constants/ApplicationUrl";
import type { CmsPage, PageListQuery, PageListResult } from "@/types/page";
import type { CustomFieldDefinition } from "@/types/custom-field";

const unwrap = (response: any) => response?.data ?? response;

export const getErrorMessage = (error: any, fallback: string) =>
  error?.response?.data?.message || error?.message || fallback;

export async function listPages(query: PageListQuery): Promise<PageListResult> {
  const params = new URLSearchParams();
  Object.entries(query).forEach(([key, value]) => {
    if (value !== "" && value !== undefined) params.set(key, String(value));
  });

  const payload = unwrap(await Api.GET(`${PAGES}?${params.toString()}`));
  const pages = payload?.pages ?? payload?.items ?? payload?.data ?? [];
  const meta = payload?.meta ?? payload?.pagination ?? {};

  return {
    pages,
    total: Number(meta.total ?? payload?.total ?? pages.length),
    totalPages: Number(meta.totalPages ?? payload?.totalPages ?? 1),
  };
}

export async function getPage(id: string): Promise<CmsPage> {
  const payload = unwrap(await Api.GET(`${PAGES}/${encodeURIComponent(id)}`));
  return payload?.page ?? payload;
}

export async function getCarePlans(): Promise<[CmsPage, CustomFieldDefinition[]]> {
  const { page, fields } = unwrap(await Api.GET(`${PAGES}/care-plans`));
  return [page, fields];
}

export const updateCarePlans = (payload: FormData) => Api.PATCHDATA(`${PAGES}/care-plans`, payload);

export async function getPublicPage(slug: string = '/'): Promise<{ page: CmsPage; customFields: any[] }> {
  const normalizedSlug = ['', '/', 'home'].includes(slug.trim()) ? 'home' : slug.trim();
  const payload = unwrap(await Api.GET(`${PAGES}/public/${encodeURIComponent(normalizedSlug)}`));
  return {
    page: payload?.page ?? null,
    customFields: Array.isArray(payload?.customFields) ? payload.customFields : [],
  };
}

export const createPage = (payload: FormData) => Api.POSTDATA(PAGES, payload);
export const updatePage = (id: string, payload: FormData) =>
  Api.PATCHDATA(`${PAGES}/${encodeURIComponent(id)}`, payload);
export const deletePage = (id: string) => Api.DELETE(`${PAGES}/${encodeURIComponent(id)}`);
export const updatePageStatus = (id: string, status: string) =>
  Api.PATCH(`${PAGES}/${encodeURIComponent(id)}/status`, { status });
