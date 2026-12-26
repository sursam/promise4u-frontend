import CustomFieldForm from "@/components/backend/CustomFields/CustomFieldForm";
export default async function Page({ params }: { params: Promise<{ id: string }> }) { const { id } = await params; return <CustomFieldForm customFieldId={id} />; }
