import { PAGES } from "@/constants/ApplicationUrl";
import Api from "@/utils/Api";

export interface PlanFields {
  title: string;
  price: string;
  period: string;
  quarterlyPrice: string;
  halfYearlyPrice: string;
  yearlyPrice: string;
  points: string;
  careLevel?: string;
  summary?: string;
  href: string;
  sortOrder: number;
  status: "active" | "inactive";
}

export interface Plan extends PlanFields {
  id: string;
}

const cardsUrl = `${PAGES}/care-plans/cards`;

export async function listPlans(): Promise<Plan[]> {
  const response = await Api.GET(cardsUrl);
  return (response?.data ?? response).plans;
}

export async function getPlan(id: string): Promise<Plan> {
  const response = await Api.GET(`${cardsUrl}/${encodeURIComponent(id)}`);
  return (response?.data ?? response).plan;
}

export function savePlan(values: PlanFields, id?: string) {
  return id ? Api.PATCH(`${cardsUrl}/${encodeURIComponent(id)}`, values) : Api.POST(cardsUrl, values);
}
