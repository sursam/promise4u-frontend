import CustomFieldGroupForm from "@/components/backend/CustomFields/CustomFieldGroupForm";
export default async function Page({ params }: { params: Promise<{ id: string }> }) { const { id } = await params; return <CustomFieldGroupForm groupId={id} />; }
