import ServiceForm from "@/components/backend/Services/ServiceForm";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <ServiceForm serviceId={id} />;
}
