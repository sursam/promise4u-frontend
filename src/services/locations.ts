import Api from "@/utils/Api";
import { LOCATIONS } from "@/constants/ApplicationUrl";
import type { CmsLocation, CountryOption, LocationListQuery, LocationListResult } from "@/types/location";

const unwrap = (response: any) => response?.data ?? response;

export const getLocationErrorMessage = (error: any, fallback: string) => {
  const message = error?.response?.data?.message || error?.message;
  return Array.isArray(message) ? message.join(", ") : message || fallback;
};

export async function listLocations(query: LocationListQuery): Promise<LocationListResult> {
  const params = new URLSearchParams();
  Object.entries(query).forEach(([key, value]) => {
    if (value !== "" && value !== undefined) params.set(key, String(value));
  });

  const payload = unwrap(await Api.GET(`${LOCATIONS}?${params.toString()}`));
  const locations = payload?.locations ?? payload?.items ?? payload?.data ?? [];
  const meta = payload?.meta ?? payload?.pagination ?? {};

  return {
    locations,
    total: Number(meta.total ?? payload?.total ?? locations.length),
    totalPages: Number(meta.totalPages ?? payload?.totalPages ?? 1),
  };
}

export async function getLocation(id: string): Promise<CmsLocation> {
  const payload = unwrap(await Api.GET(`${LOCATIONS}/${encodeURIComponent(id)}`));
  return payload?.location ?? payload;
}

export async function getCountryOptions(): Promise<CountryOption[]> {
  const payload = unwrap(await Api.GET(`${LOCATIONS}/countries`));
  return payload?.countries ?? [];
}

export const createLocation = (payload: FormData) => Api.POSTDATA(LOCATIONS, payload);
export const updateLocation = (id: string, payload: FormData) =>
  Api.PATCHDATA(`${LOCATIONS}/${encodeURIComponent(id)}`, payload);
export const deleteLocation = (id: string) => Api.DELETE(`${LOCATIONS}/${encodeURIComponent(id)}`);
export const updateLocationStatus = (id: string, status: string) =>
  Api.PATCH(`${LOCATIONS}/${encodeURIComponent(id)}/status`, { status });
