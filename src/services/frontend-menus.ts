import { API_URL } from "@/constants/ApplicationUrl";
import type {
  FrontendMenuInput,
  FrontendMenuItem,
  FrontendMenuPage,
  FrontendMenuStatus,
  PublicFrontendMenuItem,
} from "@/types/frontend-menu";
import Api from "@/utils/Api";

const endpoint = `${API_URL}frontend-menus`;
let publicMenuRequest: Promise<PublicFrontendMenuItem[]> | null = null;

export const frontendMenuError = (error: any, fallback = "The request could not be completed") => {
  const message = error?.response?.data?.message || error?.message || fallback;
  return Array.isArray(message) ? message.join(". ") : String(message);
};

export async function listFrontendMenus(search = ""): Promise<FrontendMenuItem[]> {
  const query = search ? `?search=${encodeURIComponent(search)}` : "";
  const response = await Api.GET(`${endpoint}${query}`);
  return response?.menus || response?.data?.menus || [];
}

export async function listFrontendMenuPages(): Promise<FrontendMenuPage[]> {
  const response = await Api.GET(`${endpoint}/page-options`);
  return response?.pages || response?.data?.pages || [];
}

export async function createFrontendMenu(input: FrontendMenuInput) {
  return Api.POST(endpoint, input);
}

export async function updateFrontendMenu(id: string, input: FrontendMenuInput) {
  return Api.PATCH(`${endpoint}/${encodeURIComponent(id)}`, input);
}

export async function updateFrontendMenuStatus(id: string, status: FrontendMenuStatus) {
  return Api.PATCH(`${endpoint}/${encodeURIComponent(id)}/status`, { status });
}

export async function reorderFrontendMenus(items: Array<{ id: string; parentId: string | null; sortOrder: number }>) {
  return Api.PATCH(`${endpoint}/reorder`, { items });
}

export async function deleteFrontendMenu(id: string) {
  return Api.DELETE(`${endpoint}/${encodeURIComponent(id)}`);
}

export function clearPublicFrontendMenuCache() {
  publicMenuRequest = null;
}

export function getPublicFrontendMenus(): Promise<PublicFrontendMenuItem[]> {
  if (!publicMenuRequest) {
    publicMenuRequest = Api.GET(`${endpoint}/public`)
      .then((response) => response?.menus || response?.data?.menus || [])
      .catch((error) => {
        publicMenuRequest = null;
        throw error;
      });
  }
  return publicMenuRequest;
}
