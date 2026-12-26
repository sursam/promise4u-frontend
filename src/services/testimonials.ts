import Api from "@/utils/Api";
import { TESTIMONIALS } from "@/constants/ApplicationUrl";
import type {
  CmsTestimonial,
  TestimonialListQuery,
  TestimonialListResult,
  TestimonialPayload,
} from "@/types/testimonial";

const unwrap = (response: any) => response?.data ?? response;

export const getTestimonialErrorMessage = (error: any, fallback: string) => {
  const message = error?.response?.data?.message || error?.message;
  return Array.isArray(message) ? message.join(", ") : message || fallback;
};

export async function listTestimonials(query: TestimonialListQuery): Promise<TestimonialListResult> {
  const params = new URLSearchParams();
  Object.entries(query).forEach(([key, value]) => {
    if (value !== "" && value !== undefined) params.set(key, String(value));
  });

  const payload = unwrap(await Api.GET(`${TESTIMONIALS}?${params.toString()}`));
  const testimonials = payload?.testimonials ?? payload?.items ?? payload?.data ?? [];
  const meta = payload?.meta ?? payload?.pagination ?? {};

  return {
    testimonials,
    total: Number(meta.total ?? payload?.total ?? testimonials.length),
    totalPages: Number(meta.totalPages ?? payload?.totalPages ?? 1),
  };
}

export async function getTestimonial(id: string): Promise<CmsTestimonial> {
  const payload = unwrap(await Api.GET(`${TESTIMONIALS}/${encodeURIComponent(id)}`));
  return payload?.testimonial ?? payload;
}

export const createTestimonial = (payload: TestimonialPayload) => Api.POST(TESTIMONIALS, payload);
export const updateTestimonial = (id: string, payload: TestimonialPayload) =>
  Api.PATCH(`${TESTIMONIALS}/${encodeURIComponent(id)}`, payload);
export const deleteTestimonial = (id: string) =>
  Api.DELETE(`${TESTIMONIALS}/${encodeURIComponent(id)}`);
export const updateTestimonialStatus = (id: string, status: string) =>
  Api.PATCH(`${TESTIMONIALS}/${encodeURIComponent(id)}/status`, { status });
