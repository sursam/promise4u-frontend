export type PageStatus = "draft" | "published" | "unpublished";

export interface CmsPage {
  id: string;
  title: string;
  slug: string;
  shortDescription?: string | null;
  description?: string | null;
  heading?: string | null;
  featureImage?: string | null;
  status: PageStatus;
  metaTitle?: string | null;
  metaKeywords?: string | null;
  metaDescription?: string | null;
  ogImage?: string | null;
  robotsIndex: "index" | "noindex";
  createdAt: string;
  updatedAt?: string | null;
}

export interface PageListQuery {
  page: number;
  limit: number;
  search?: string;
  status?: string;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
}

export interface PageListResult {
  pages: CmsPage[];
  total: number;
  totalPages: number;
}
