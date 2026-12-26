import Api from "@/utils/Api";
import { SERVICES } from "@/constants/ApplicationUrl";
import type { CmsService, ServiceListQuery, ServiceListResult } from "@/types/service";

const unwrap = (response: any) => response?.data ?? response;

export const getServiceErrorMessage = (error: any, fallback: string) => {
  const message = error?.response?.data?.message || error?.message;
  return Array.isArray(message) ? message.join(", ") : message || fallback;
};

export async function listServices(query: ServiceListQuery): Promise<ServiceListResult> {
  const params = new URLSearchParams();
  Object.entries(query).forEach(([key, value]) => {
    if (value !== "" && value !== undefined) params.set(key, String(value));
  });

  const payload = unwrap(await Api.GET(`${SERVICES}?${params.toString()}`));
  const services = payload?.services ?? payload?.items ?? payload?.data ?? [];
  const meta = payload?.meta ?? payload?.pagination ?? {};

  return {
    services,
    total: Number(meta.total ?? payload?.total ?? services.length),
    totalPages: Number(meta.totalPages ?? payload?.totalPages ?? 1),
  };
}

export async function getService(id: string): Promise<CmsService> {
  const payload = unwrap(await Api.GET(`${SERVICES}/${encodeURIComponent(id)}`));
  return payload?.service ?? payload;
}

export const createService = (payload: FormData) => Api.POSTDATA(SERVICES, payload);
export const updateService = (id: string, payload: FormData) =>
  Api.PATCHDATA(`${SERVICES}/${encodeURIComponent(id)}`, payload);
export const deleteService = (id: string) => Api.DELETE(`${SERVICES}/${encodeURIComponent(id)}`);
export const updateServiceStatus = (id: string, status: string) =>
  Api.PATCH(`${SERVICES}/${encodeURIComponent(id)}/status`, { status });

