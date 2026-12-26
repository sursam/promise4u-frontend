import Api from "@/utils/Api";
import { API_URL } from "@/constants/ApplicationUrl";

export type KnowledgeStatus = "draft" | "published" | "archived";
export type KnowledgeFields = { title: string; content: string; sourceUrl: string; status: KnowledgeStatus };
export type KnowledgeEntry = Omit<KnowledgeFields, "sourceUrl"> & { id: string; sourceUrl: string | null; updatedAt: string };

const url = API_URL.replace(/\/+$/, "") + "/chatbot/knowledge";

export async function listKnowledge(): Promise<KnowledgeEntry[]> {
  return (await Api.GET(url)).entries;
}

export function saveKnowledge(values: KnowledgeFields, id?: string) {
  return id ? Api.PATCH(url + "/" + encodeURIComponent(id), values) : Api.POST(url, values);
}
