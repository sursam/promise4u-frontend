export type LocationStatus = "active" | "inactive";
export interface CountryOption { id: string; name: string; iso2: string; }

export interface CmsLocation {
  id: string;
  uuid: string;
  title: string;
  countryId?: string | null;
  country?: CountryOption | null;
  slug: string;
  heading?: string | null;
  shortDescription?: string | null;
  iframeUrl?: string | null;
  description?: string | null;
  featureImage?: string | null;
  status: LocationStatus;
  createdAt: string;
  updatedAt?: string | null;
}

export interface LocationListQuery {
  page: number;
  limit: number;
  search?: string;
  status?: string;
  countryId?: string;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
}

export interface LocationListResult {
  locations: CmsLocation[];
  total: number;
  totalPages: number;
}
