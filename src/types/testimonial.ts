export type TestimonialStatus = "active" | "inactive";

export interface CmsTestimonial {
  id: string;
  uuid: string;
  name: string;
  date?: string | null;
  shortDescription: string;
  rating?: number | null;
  status: TestimonialStatus;
  createdAt: string;
  updatedAt?: string | null;
}

export interface TestimonialListQuery {
  page: number;
  limit: number;
  search?: string;
  status?: string;
  rating?: number | string;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
}

export interface TestimonialListResult {
  testimonials: CmsTestimonial[];
  total: number;
  totalPages: number;
}

export interface TestimonialPayload {
  name: string;
  date: string | null;
  shortDescription: string;
  rating: number | null;
  status: TestimonialStatus;
}
