"use client";

import { useEffect, useState } from "react";
import { Button, Card, Col, Form, Row, Spinner } from "react-bootstrap";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as Yup from "yup";
import { toast } from "react-toastify";
import Link from "@/navigation/Link";
import { useRouter } from "@/navigation";
import { usePermissions } from "@/hooks/usePermissions";
import { getCustomFieldErrorMessage, searchPageOptions } from "@/services/custom-fields";
import { createCustomFieldGroup, getCustomFieldGroup, updateCustomFieldGroup } from "@/services/custom-field-groups";
import type { CustomFieldGroupPayload, PageOption } from "@/types/custom-field";

interface Props { groupId?: string; }
const schema = Yup.object({
  pageId: Yup.string().required("Page is required"),
  name: Yup.string().trim().required("Group name is required").max(191),
  status: Yup.mixed<"active" | "inactive">().oneOf(["active", "inactive"]).required(),
  sortOrder: Yup.number().integer().min(0).required(),
});

export default function CustomFieldGroupForm({ groupId }: Props) {
  const editing = Boolean(groupId);
  const router = useRouter();
  const { can } = usePermissions();
  const [pages, setPages] = useState<PageOption[]>([]);
  const [loading, setLoading] = useState(editing);
  const [saving, setSaving] = useState(false);
  const { register, handleSubmit, reset, formState: { errors } } = useForm<CustomFieldGroupPayload>({ resolver: yupResolver(schema) as any, defaultValues: { pageId: "", name: "", status: "active", sortOrder: 0 } });

  useEffect(() => { void searchPageOptions().then(setPages).catch((error) => toast.error(getCustomFieldErrorMessage(error, "Failed to load pages"))); }, []);
  useEffect(() => {
    if (!groupId) return;
    void getCustomFieldGroup(groupId).then((group) => reset({ pageId: group.page.id || group.pageId, name: group.name, status: group.status, sortOrder: group.sortOrder })).catch((error) => toast.error(getCustomFieldErrorMessage(error, "Failed to load custom field group"))).finally(() => setLoading(false));
  }, [groupId, reset]);

  const submit = async (values: CustomFieldGroupPayload) => {
    try {
      setSaving(true);
      const payload = { ...values, name: values.name.trim(), sortOrder: Number(values.sortOrder) };
      const response = groupId ? await updateCustomFieldGroup(groupId, payload) : await createCustomFieldGroup(payload);
      toast.success(response?.data?.message || `Custom field group ${editing ? "updated" : "created"} successfully`);
      router.push("/custom-field-groups"); router.refresh();
    } catch (error) { toast.error(getCustomFieldErrorMessage(error, `Failed to ${editing ? "update" : "create"} custom field group`)); }
    finally { setSaving(false); }
  };

  if (loading) return <Card className="bg-white border-0"><Card.Body className="p-5 text-center"><Spinner size="sm" className="me-2" />Loading custom field group...</Card.Body></Card>;
  return <>
    <div className="client-projects-header roles-page-header mb-4"><div><span className="client-projects-eyebrow">Custom Field Management / Groups</span><h4>{editing ? "Edit Custom Field Group" : "Add Custom Field Group"}</h4><p>Choose a page and name the section shown in its editor.</p></div></div>
    <Form onSubmit={handleSubmit(submit)} noValidate><Card className="bg-white border-0 mb-4 cms-form-card"><Card.Body className="p-4"><div className="cms-section-heading"><span className="material-symbols-outlined">view_list</span><div><h5>Group Information</h5><p>This name replaces the generic Custom Fields heading on the selected page.</p></div></div><Row className="g-4"><Col md={8}><Form.Label>Choose Page <span className="required-mark">*</span></Form.Label><Form.Select {...register("pageId")} isInvalid={Boolean(errors.pageId)}><option value="">Select a page</option>{pages.map((page) => <option key={page.id} value={page.id}>{page.title}</option>)}</Form.Select><Form.Control.Feedback type="invalid">{errors.pageId?.message}</Form.Control.Feedback></Col><Col md={4}><Form.Label>Status</Form.Label><Form.Select {...register("status")}><option value="active">Active</option><option value="inactive">Inactive</option></Form.Select></Col><Col md={8}><Form.Label>Group Name <span className="required-mark">*</span></Form.Label><Form.Control {...register("name")} isInvalid={Boolean(errors.name)} /><Form.Control.Feedback type="invalid">{errors.name?.message}</Form.Control.Feedback></Col><Col md={4}><Form.Label>Sort Order</Form.Label><Form.Control type="number" min={0} {...register("sortOrder")} isInvalid={Boolean(errors.sortOrder)} /><Form.Control.Feedback type="invalid">{errors.sortOrder?.message}</Form.Control.Feedback></Col></Row></Card.Body></Card><div className="cms-form-actions"><Button as={Link as any} href="/custom-field-groups" variant="light" disabled={saving}>Cancel</Button><Button type="submit" className="btn-orange" disabled={saving || !can(editing ? "edit" : "add", "custom-fields")}>{saving ? <><Spinner size="sm" className="me-2" />Saving...</> : "Save Group"}</Button></div></Form>
  </>;
}
