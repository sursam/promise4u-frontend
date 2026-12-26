import PlanForm from "@/components/backend/Plans/PlanForm";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <PlanForm planId={id} />;
}
