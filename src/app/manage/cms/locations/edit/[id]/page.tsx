import LocationForm from "@/components/backend/Locations/LocationForm";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <LocationForm locationId={id} />;
}
