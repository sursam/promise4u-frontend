"use client";

import { useEffect, useState } from "react";
import Select from "react-select";
import { Button, Card, Col, Form, Row, Spinner } from "react-bootstrap";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as Yup from "yup";
import { toast } from "react-toastify";
import Swal from "sweetalert2";
import Link from "@/navigation/Link";
import { useRouter } from "@/navigation";
import { usePermissions } from "@/hooks/usePermissions";
import {
  createCustomField,
  getCustomField,
  getCustomFieldErrorMessage,
  searchPageOptions,
  updateCustomField,
} from "@/services/custom-fields";
import { getCustomFieldGroupOptions } from "@/services/custom-field-groups";
import {
  customFieldTypeLabels,
  customFieldTypes,
  type CustomFieldOption,
  type CustomFieldGroup,
  type CustomFieldPayload,
  type CustomFieldType,
  type PageOption,
  type RepeaterSubField,
} from "@/types/custom-field";

interface Props { customFieldId?: string; }
interface Values {
  label: string; name: string; type: CustomFieldType; isRequired: boolean;
  status: "active" | "inactive"; sortOrder: number;
}

const schema = Yup.object({
  label: Yup.string().trim().required("Field label is required").max(191),
  name: Yup.string().trim().required("Field name is required").matches(/^[a-z][a-z0-9_]*$/, "Use lowercase letters, numbers, and underscores"),
  type: Yup.mixed<CustomFieldType>().oneOf(customFieldTypes).required("Field type is required"),
  isRequired: Yup.boolean().required(),
  status: Yup.mixed<"active" | "inactive">().oneOf(["active", "inactive"]).required(),
  sortOrder: Yup.number().integer().min(0).required("Sort order is required"),
});
const defaults: Values = { label: "", name: "", type: "text", isRequired: false, status: "active", sortOrder: 0 };
const optionTypes = new Set<CustomFieldType>(["select", "multi_select", "radio"]);
const slugifyName = (value: string) => value.toLowerCase().trim().replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "");
const emptyOption = (): CustomFieldOption => ({ label: "", value: "" });
const emptyRepeaterField = (): RepeaterSubField => ({ label: "", name: "", type: "text", required: false, options: [] });

function move<T>(items: T[], index: number, direction: -1 | 1) {
  const target = index + direction;
  if (target < 0 || target >= items.length) return items;
  const next = [...items]; [next[index], next[target]] = [next[target], next[index]]; return next;
}

export default function CustomFieldForm({ customFieldId }: Props) {
  const editing = Boolean(customFieldId);
  const router = useRouter();
  const { can } = usePermissions();
  const [loading, setLoading] = useState(editing);
  const [saving, setSaving] = useState(false);
  const [nameEdited, setNameEdited] = useState(editing);
  const [options, setOptions] = useState<CustomFieldOption[]>([]);
  const [repeaterFields, setRepeaterFields] = useState<RepeaterSubField[]>([]);
  const [pages, setPages] = useState<PageOption[]>([]);
  const [selectedPageIds, setSelectedPageIds] = useState<string[]>([]);
  const [groups, setGroups] = useState<CustomFieldGroup[]>([]);
  const [pageGroupIds, setPageGroupIds] = useState<Record<string, string>>({});
  const [configError, setConfigError] = useState("");
  const [originalType, setOriginalType] = useState<CustomFieldType | null>(null);
  const { register, handleSubmit, reset, setValue, watch, formState: { errors } } = useForm<Values>({ resolver: yupResolver(schema) as any, defaultValues: defaults });
  const label = watch("label"); const type = watch("type");

  useEffect(() => { if (!nameEdited) setValue("name", slugifyName(label), { shouldValidate: Boolean(label) }); }, [label, nameEdited, setValue]);
  useEffect(() => { void searchPageOptions().then(setPages).catch((error) => toast.error(getCustomFieldErrorMessage(error, "Failed to load pages"))); }, []);
  useEffect(() => {
    if (!customFieldId) return;
    void (async () => {
      try {
        const item = await getCustomField(customFieldId);
        reset({ label: item.label, name: item.name, type: item.type, isRequired: item.isRequired, status: item.status, sortOrder: item.sortOrder });
        setOriginalType(item.type);
        setOptions(item.options || []); setRepeaterFields(item.repeaterFields || []); setSelectedPageIds(item.pageIds || []);
        setPageGroupIds(Object.fromEntries((item.pageAssignments || []).map((assignment) => [assignment.pageId, assignment.groupId || ""])));
      } catch (error) { toast.error(getCustomFieldErrorMessage(error, "Failed to load custom field")); }
      finally { setLoading(false); }
    })();
  }, [customFieldId, reset]);
  useEffect(() => {
    if (!selectedPageIds.length) { setGroups([]); return; }
    void getCustomFieldGroupOptions(selectedPageIds).then(setGroups).catch((error) => toast.error(getCustomFieldErrorMessage(error, "Failed to load field groups")));
  }, [selectedPageIds]);

  const updateOption = (index: number, key: keyof CustomFieldOption, value: string) => setOptions((current) => current.map((item, itemIndex) => itemIndex === index ? { ...item, [key]: value } : item));
  const updateRepeater = (index: number, patch: Partial<RepeaterSubField>) => setRepeaterFields((current) => current.map((item, itemIndex) => itemIndex === index ? { ...item, ...patch } : item));

  const submit = async (values: Values) => {
    setConfigError("");
    const cleanOptions = options.map((option) => ({ label: option.label.trim(), value: option.value.trim() }));
    if (optionTypes.has(values.type) && (!cleanOptions.length || cleanOptions.some((option) => !option.label || !option.value))) {
      setConfigError("Every option requires a label and value"); return;
    }
    if (optionTypes.has(values.type) && new Set(cleanOptions.map(({ value }) => value)).size !== cleanOptions.length) {
      setConfigError("Option values must be unique"); return;
    }
    const cleanRepeater = repeaterFields.map((field) => ({ ...field, label: field.label.trim(), name: field.name.trim() }));
    if (values.type === "repeater" && (!cleanRepeater.length || cleanRepeater.some((field) => !field.label || !field.name))) {
      setConfigError("Every repeater sub-field requires a label and name"); return;
    }
    const payload: CustomFieldPayload = {
      ...values, label: values.label.trim(), name: values.name.trim(), sortOrder: Number(values.sortOrder),
      options: optionTypes.has(values.type) ? cleanOptions : [],
      repeaterFields: values.type === "repeater" ? cleanRepeater : [], pageIds: selectedPageIds,
      pageAssignments: selectedPageIds.map((pageId) => ({ pageId, groupId: pageGroupIds[pageId] || undefined })),
    };
    if (editing && originalType && originalType !== values.type) {
      const confirmation = await Swal.fire({
        title: "Change field type?",
        text: "Changing the field type may affect existing Page values. Fields with saved values cannot be changed.",
        icon: "warning", showCancelButton: true, confirmButtonText: "Continue", cancelButtonText: "Cancel",
      });
      if (!confirmation.isConfirmed) return;
    }
    try {
      setSaving(true);
      const response = customFieldId ? await updateCustomField(customFieldId, payload) : await createCustomField(payload);
      toast.success(response?.data?.message || `Custom field ${editing ? "updated" : "created"} successfully`);
      router.push("/custom-fields"); router.refresh();
    } catch (error) { toast.error(getCustomFieldErrorMessage(error, `Failed to ${editing ? "update" : "create"} custom field`)); }
    finally { setSaving(false); }
  };

  if (loading) return <Card className="bg-white border-0"><Card.Body className="p-5 text-center"><Spinner size="sm" className="me-2" />Loading custom field...</Card.Body></Card>;
  const pageSelectOptions = pages.map((page) => ({ value: page.id, label: page.title }));

  return <>
    <div className="client-projects-header roles-page-header mb-4"><div><span className="client-projects-eyebrow">Custom Field Management / Fields</span><h4>{editing ? "Edit Custom Field" : "Add New Field"}</h4><p>Configure a reusable field and assign it to one or more pages.</p></div></div>
    <Form onSubmit={handleSubmit(submit)} noValidate>
      <Card className="bg-white border-0 mb-4 cms-form-card"><Card.Body className="p-4"><div className="cms-section-heading"><span className="material-symbols-outlined">dynamic_form</span><div><h5>Basic Field Information</h5><p>Define how the field is identified and displayed.</p></div></div>
        <Row className="g-4"><Col md={6}><Form.Label>Field Label <span className="required-mark">*</span></Form.Label><Form.Control {...register("label")} isInvalid={Boolean(errors.label)} /><Form.Control.Feedback type="invalid">{errors.label?.message}</Form.Control.Feedback></Col>
          <Col md={6}><Form.Label>Field Name <span className="required-mark">*</span></Form.Label><Form.Control {...register("name", { onChange: () => setNameEdited(true) })} isInvalid={Boolean(errors.name)} /><Form.Control.Feedback type="invalid">{errors.name?.message}</Form.Control.Feedback></Col>
          <Col md={6}><Form.Label>Field Type <span className="required-mark">*</span></Form.Label><Form.Select {...register("type")}>{customFieldTypes.map((value) => <option key={value} value={value}>{customFieldTypeLabels[value]}</option>)}</Form.Select></Col>
          <Col md={3}><Form.Label>Sort Order</Form.Label><Form.Control type="number" min={0} {...register("sortOrder")} isInvalid={Boolean(errors.sortOrder)} /><Form.Control.Feedback type="invalid">{errors.sortOrder?.message}</Form.Control.Feedback></Col>
          <Col md={3}><Form.Label>Status</Form.Label><Form.Select {...register("status")}><option value="active">Active</option><option value="inactive">Inactive</option></Form.Select></Col>
          <Col xs={12}><Form.Check type="switch" id="custom-field-required" label="Required on assigned Page forms" {...register("isRequired")} /></Col>
        </Row>
      </Card.Body></Card>

      {optionTypes.has(type) ? <Card className="bg-white border-0 mb-4 cms-form-card"><Card.Body className="p-4"><div className="cms-section-heading"><span className="material-symbols-outlined">list_alt</span><div><h5>Field Options</h5><p>Add, edit, remove, and reorder the allowed values.</p></div></div>
        {options.map((option, index) => <Row className="g-3 align-items-end mb-3" key={index}><Col md={5}><Form.Label>Label</Form.Label><Form.Control value={option.label} onChange={(event) => updateOption(index, "label", event.target.value)} /></Col><Col md={5}><Form.Label>Value</Form.Label><Form.Control value={option.value} onChange={(event) => updateOption(index, "value", event.target.value)} /></Col><Col md={2} className="d-flex gap-1"><Button type="button" variant="light" disabled={index === 0} onClick={() => setOptions((current) => move(current, index, -1))}>↑</Button><Button type="button" variant="light" disabled={index === options.length - 1} onClick={() => setOptions((current) => move(current, index, 1))}>↓</Button><Button type="button" variant="outline-danger" onClick={() => setOptions((current) => current.filter((_, itemIndex) => itemIndex !== index))}>×</Button></Col></Row>)}
        <Button type="button" variant="outline-primary" onClick={() => setOptions((current) => [...current, emptyOption()])}>Add Option</Button>
      </Card.Body></Card> : null}

      {type === "repeater" ? <Card className="bg-white border-0 mb-4 cms-form-card"><Card.Body className="p-4"><div className="cms-section-heading"><span className="material-symbols-outlined">view_list</span><div><h5>Repeater Fields</h5><p>Define one level of fields for every repeater row.</p></div></div>
        {repeaterFields.map((field, index) => <Card className="border mb-3" key={index}><Card.Body><Row className="g-3 align-items-end"><Col md={3}><Form.Label>Label</Form.Label><Form.Control value={field.label} onChange={(event) => { const value = event.target.value; updateRepeater(index, { label: value, name: field.name || slugifyName(value) }); }} /></Col><Col md={3}><Form.Label>Name</Form.Label><Form.Control value={field.name} onChange={(event) => updateRepeater(index, { name: slugifyName(event.target.value) })} /></Col><Col md={3}><Form.Label>Type</Form.Label><Form.Select value={field.type} onChange={(event) => updateRepeater(index, { type: event.target.value as RepeaterSubField["type"] })}>{customFieldTypes.filter((value) => value !== "repeater" && !optionTypes.has(value)).map((value) => <option key={value} value={value}>{customFieldTypeLabels[value]}</option>)}</Form.Select></Col><Col md={1}><Form.Check label="Required" checked={Boolean(field.required)} onChange={(event) => updateRepeater(index, { required: event.target.checked })} /></Col><Col md={2} className="d-flex gap-1"><Button type="button" variant="light" disabled={index === 0} onClick={() => setRepeaterFields((current) => move(current, index, -1))}>↑</Button><Button type="button" variant="light" disabled={index === repeaterFields.length - 1} onClick={() => setRepeaterFields((current) => move(current, index, 1))}>↓</Button><Button type="button" variant="outline-danger" onClick={() => setRepeaterFields((current) => current.filter((_, itemIndex) => itemIndex !== index))}>×</Button></Col></Row></Card.Body></Card>)}
        <Button type="button" variant="outline-primary" onClick={() => setRepeaterFields((current) => [...current, emptyRepeaterField()])}>Add Repeater Field</Button>
      </Card.Body></Card> : null}

      <Card className="bg-white border-0 mb-4 cms-form-card"><Card.Body className="p-4"><div className="cms-section-heading"><span className="material-symbols-outlined">web</span><div><h5>Page Assignment</h5><p>Search and select every Page that should use this field.</p></div></div>
        <Select
          isMulti
          inputId="custom-field-pages"
          aria-label="Assigned pages"
          options={pageSelectOptions}
          value={pageSelectOptions.filter((option) => selectedPageIds.includes(option.value))}
          onChange={(selected) => {
            const nextIds = selected.map((option) => option.value);
            setSelectedPageIds(nextIds);
            setPageGroupIds((current) => Object.fromEntries(nextIds.map((pageId) => [pageId, current[pageId] || ""])));
          }}
          onInputChange={(value) => { void searchPageOptions(value).then(setPages); }}
          placeholder="Search pages..."
          noOptionsMessage={({ inputValue }) => inputValue ? "No matching pages" : "No pages available"}
          closeMenuOnSelect={false}
          className="cms-page-select"
          classNamePrefix="cms-react-select"
        />
        {selectedPageIds.length ? <div className="cms-page-group-assignments">{selectedPageIds.map((pageId) => {
          const page = pages.find((item) => item.id === pageId);
          const pageGroups = groups.filter((group) => group.page.id === pageId || group.pageId === pageId);
          return <div className="cms-page-group-row" key={pageId}><div><strong>{page?.title || "Selected page"}</strong></div><Form.Select aria-label={`Field group for ${page?.title || "page"}`} value={pageGroupIds[pageId] || ""} onChange={(event) => setPageGroupIds((current) => ({ ...current, [pageId]: event.target.value }))}><option value="">Additional Fields (no group)</option>{pageGroups.map((group) => <option key={group.id} value={group.id}>{group.name}</option>)}</Form.Select></div>;
        })}</div> : null}
      </Card.Body></Card>
      {configError ? <div className="alert alert-danger">{configError}</div> : null}
      <div className="cms-form-actions"><Button as={Link as any} href="/custom-fields" variant="light" disabled={saving}>Cancel</Button><Button type="submit" className="btn-orange" disabled={saving || !can(editing ? "edit" : "add", "custom-fields")}>{saving ? <><Spinner size="sm" className="me-2" />Saving...</> : "Save Custom Field"}</Button></div>
    </Form>
  </>;
}
