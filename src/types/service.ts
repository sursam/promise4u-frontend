export type ServiceStatus = "active" | "inactive";

export interface ServicePageDetails {
  sectionHeading?: string;
  highlightOneTitle?: string;
  highlightOneText?: string;
  highlightTwoTitle?: string;
  highlightTwoText?: string;
  supportTitle?: string;
  supportIntro?: string;
  supportChecklist?: string;
  supportNote?: string;
  supportImage?: string;
  faqHeading?: string;
  ctaTitle?: string;
  ctaText?: string;
  ctaButton?: string;
}

export interface CmsService {
  id: string;
  uuid: string;
  title: string;
  slug: string;
  heading?: string | null;
  shortDescription: string;
  description?: string | null;
  featureImage?: string | null;
  serviceBanner?: string | null;
  details?: { careold?: ServicePageDetails } | null;
  showHome: boolean;
  status: ServiceStatus;
  createdAt: string;
  updatedAt?: string | null;
}

export interface ServiceListQuery {
  page: number;
  limit: number;
  search?: string;
  status?: string;
  showHome?: boolean | string;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
}

export interface ServiceListResult {
  services: CmsService[];
  total: number;
  totalPages: number;
}
