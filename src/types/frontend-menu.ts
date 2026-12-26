export type FrontendMenuType = "page" | "custom_url";
export type FrontendMenuTarget = "self" | "blank";
export type FrontendMenuStatus = "active" | "inactive";

export interface FrontendMenuPage {
  id: string;
  uuid: string;
  title: string;
  slug: string;
  url: string;
  status: "draft" | "published" | "unpublished";
}

export interface FrontendMenuItem {
  id: string;
  title: string;
  type: FrontendMenuType;
  pageId: string | null;
  url: string | null;
  resolvedUrl: string;
  parentId: string | null;
  target: FrontendMenuTarget;
  sortOrder: number;
  status: FrontendMenuStatus;
  page: FrontendMenuPage | null;
  parent: { id: string; title: string } | null;
  childCount: number;
}

export interface PublicFrontendMenuItem {
  id: string;
  title: string;
  url: string;
  target: FrontendMenuTarget;
  parentId: string | null;
  sortOrder: number;
  children: PublicFrontendMenuItem[];
}

export interface FrontendMenuInput {
  title: string;
  type: FrontendMenuType;
  pageId: string | null;
  url: string | null;
  parentId: string | null;
  target: FrontendMenuTarget;
  sortOrder: number;
  status: FrontendMenuStatus;
}
