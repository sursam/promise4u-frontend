import PageForm from "@/components/backend/Pages/PageForm";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  return <PageForm pageId={id} />;
}
