"use client";

import { adminMediaUrl as existingMediaUrl } from "@/utils/adminMediaUrl";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { useRouter } from "@/navigation";
import { Button, Card, Col, Form, Row, Spinner } from "react-bootstrap";
import { Controller, useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as Yup from "yup";
import { toast } from "react-toastify";
import Link from "@/navigation/Link";
import { createPage, getCarePlans, getErrorMessage, getPage, updateCarePlans, updatePage } from "@/services/pages";
import RichTextEditor from "./RichTextEditor";
import { usePermissions } from "@/hooks/usePermissions";
import { getPageCustomFields } from "@/services/custom-fields";
import type { CustomFieldDefinition } from "@/types/custom-field";
import CustomFieldRenderer from "./CustomFieldRenderer";

interface PageFormProps { pageId?: string; carePlans?: boolean; }

interface PageFormValues {
  title: string;
  slug: string;
  shortDescription: string;
  description: string;
  heading: string;
  status: "draft" | "published" | "unpublished";
  metaTitle: string;
  metaKeywords: string;
  metaDescription: string;
  robotsIndex: "index" | "noindex";
  featureImage?: FileList;
  ogImage?: FileList;
}

const allowedImageTypes = ["image/webp", "image/jpeg", "image/png"];
const imageSchema = Yup.mixed<FileList>()
  .test("fileType", "Use a WebP, JPEG, or PNG image", (files) => !files?.[0] || allowedImageTypes.includes(files[0].type))
  .test("fileSize", "Image must not exceed 5 MB", (files) => !files?.[0] || files[0].size <= 5 * 1024 * 1024)
  .optional();

const schema = Yup.object({
  title: Yup.string().trim().required("Title is required").max(255, "Title cannot exceed 255 characters"),
  slug: Yup.string().trim().required("Slug is required").matches(/^(?:\/|\/?[a-z0-9]+(?:[/-][a-z0-9]+)*)$/, "Use / for the home page, or lowercase letters, numbers, hyphens, and forward slashes"),
  shortDescription: Yup.string().default(""), description: Yup.string().default(""), heading: Yup.string().default(""),
  status: Yup.mixed<PageFormValues["status"]>().oneOf(["draft", "published", "unpublished"]).required(),
  metaTitle: Yup.string().max(60, "Meta title should not exceed 60 characters").default(""),
  metaKeywords: Yup.string().default(""),
  metaDescription: Yup.string().max(160, "Meta description should not exceed 160 characters").default(""),
  robotsIndex: Yup.mixed<PageFormValues["robotsIndex"]>().oneOf(["index", "noindex"]).required(),
  featureImage: imageSchema, ogImage: imageSchema,
});

const defaults: PageFormValues = { title: "", slug: "", shortDescription: "", description: "", heading: "", status: "draft", metaTitle: "", metaKeywords: "", metaDescription: "", robotsIndex: "index" };

const slugify = (value: string) => value.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
const normalizeSlug = (value: string) => {
  const slug = value.trim();
  return slug === "/" ? slug : slug.replace(/^\/+|\/+$/g, "");
};



export default function PageForm({ pageId, carePlans = false }: PageFormProps) {
  const router = useRouter();
  const editing = Boolean(pageId || carePlans);
  const permission = carePlans ? "plans-management" : "page-management";
  const { can } = usePermissions();
  const [loading, setLoading] = useState(editing);
  const [loadError, setLoadError] = useState(false);
  const [savedRevision, setSavedRevision] = useState(0);
  const [saving, setSaving] = useState(false);
  const [slugEdited, setSlugEdited] = useState(editing);
  const [existingFeatureImage, setExistingFeatureImage] = useState("");
  const [existingOgImage, setExistingOgImage] = useState("");
  const [removeFeatureImage, setRemoveFeatureImage] = useState(false);
  const [removeOgImage, setRemoveOgImage] = useState(false);
  const [customFields, setCustomFields] = useState<CustomFieldDefinition[]>([]);
  const [customValues, setCustomValues] = useState<Record<string, unknown>>({});
  const [customFiles, setCustomFiles] = useState<Record<string, File[]>>({});
  const [customErrors, setCustomErrors] = useState<Record<string, string>>({});
  const { register, control, handleSubmit, reset, setValue, watch, formState: { errors } } = useForm<PageFormValues>({ resolver: yupResolver(schema) as any, defaultValues: defaults });
  const title = watch("title");
  const metaTitle = watch("metaTitle") || "";
  const metaDescription = watch("metaDescription") || "";
  const featureFile = watch("featureImage")?.[0];
  const ogFile = watch("ogImage")?.[0];
  const featurePreview = useMemo(() => featureFile ? URL.createObjectURL(featureFile) : existingFeatureImage, [featureFile, existingFeatureImage]);
  const ogPreview = useMemo(() => ogFile ? URL.createObjectURL(ogFile) : existingOgImage, [ogFile, existingOgImage]);

  useEffect(() => () => { if (featureFile && featurePreview) URL.revokeObjectURL(featurePreview); }, [featureFile, featurePreview]);
  useEffect(() => () => { if (ogFile && ogPreview) URL.revokeObjectURL(ogPreview); }, [ogFile, ogPreview]);
  useEffect(() => { if (!slugEdited) setValue("slug", slugify(title), { shouldValidate: Boolean(title) }); }, [slugEdited, setValue, title]);

  useEffect(() => {
    if (!pageId && !carePlans) return;
    void (async () => {
      try {
        setLoading(true);
        setLoadError(false);
        const [item, fields] = pageId
          ? await Promise.all([getPage(pageId), getPageCustomFields(pageId)])
          : await getCarePlans();
        reset({ title: item.title || "", slug: item.slug || "", shortDescription: item.shortDescription || "", description: item.description || "", heading: item.heading || "", status: item.status || "draft", metaTitle: item.metaTitle || "", metaKeywords: item.metaKeywords || "", metaDescription: item.metaDescription || "", robotsIndex: item.robotsIndex || "index" });
        setCustomFields(fields);
        setCustomFiles({});
        setCustomValues(Object.fromEntries(fields.map((field) => [field.name, field.value ?? (field.type === "checkbox" ? false : field.type === "multi_select" || field.type === "gallery" || field.type === "repeater" ? [] : "")])));
        setExistingFeatureImage(existingMediaUrl(item.featureImage)); setExistingOgImage(existingMediaUrl(item.ogImage));
        setRemoveFeatureImage(false); setRemoveOgImage(false);
      } catch (error) {
        setLoadError(true);
        toast.error(getErrorMessage(error, carePlans ? "Failed to load care plans" : "Failed to load page"));
      }
      finally { setLoading(false); }
    })();
  }, [carePlans, pageId, reset, savedRevision]);

  const submit = async (values: PageFormValues, forcedStatus?: PageFormValues["status"]) => {
    const nextCustomErrors: Record<string, string> = {};
    for (const field of customFields) {
      const value = customValues[field.name];
      const hasFile = Object.entries(customFiles).some(([key, files]) => (key === `customField.${field.name}` || key.startsWith(`customField.${field.name}.`)) && files.length > 0);
      const plainText = typeof value === "string" ? value.replace(/<br\s*\/?\s*>/gi, "").replace(/<[^>]+>/g, "").replace(/&nbsp;/gi, "").trim() : value;
      const empty = !hasFile && (plainText === "" || plainText === null || plainText === undefined || (Array.isArray(plainText) && plainText.length === 0) || (field.type === "checkbox" && plainText !== true));
      if (field.isRequired && empty) nextCustomErrors[field.name] = `${field.label} is required`;
      if (!empty && field.type === "email" && (typeof value !== "string" || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value))) nextCustomErrors[field.name] = `${field.label} must be a valid email address`;
      if (!empty && field.type === "url" && (typeof value !== "string" || !/^https?:\/\//i.test(value))) nextCustomErrors[field.name] = `${field.label} must be a valid URL`;
      if (!empty && field.type === "number" && !Number.isFinite(Number(value))) nextCustomErrors[field.name] = `${field.label} must be a valid number`;
      if (!empty && (field.type === "select" || field.type === "radio") && !(field.options || []).some((option) => option.value === String(value))) nextCustomErrors[field.name] = `${field.label} contains an invalid option`;
      if (!empty && field.type === "multi_select" && (!Array.isArray(value) || value.some((item) => !(field.options || []).some((option) => option.value === String(item))))) nextCustomErrors[field.name] = `${field.label} contains an invalid option`;
    }
    setCustomErrors(nextCustomErrors);
    if (Object.keys(nextCustomErrors).length) return;
    const payload = new FormData();
    const status = forcedStatus || values.status;
    Object.entries({ ...values, status }).forEach(([key, value]) => {
      if (key === "featureImage" || key === "ogImage") return;
      payload.append(key, key === "slug" ? normalizeSlug(String(value ?? "")) : String(value ?? ""));
    });
    if (values.featureImage?.[0]) payload.append("featureImage", values.featureImage[0]);
    if (values.ogImage?.[0]) payload.append("ogImage", values.ogImage[0]);
    if (removeFeatureImage) payload.append("removeFeatureImage", "true");
    if (removeOgImage) payload.append("removeOgImage", "true");
    payload.append("customFields", JSON.stringify(customValues));
    Object.entries(customFiles).forEach(([fieldName, files]) => files.forEach((file) => payload.append(fieldName, file)));

    try {
      setSaving(true);
      const response = carePlans
        ? await updateCarePlans(payload)
        : pageId ? await updatePage(pageId, payload) : await createPage(payload);
      toast.success(carePlans ? "Care Plans page settings saved" : response?.data?.message || `Page ${editing ? "updated" : "created"} successfully`);
      if (carePlans) {
        setSavedRevision(revision => revision + 1);
      } else {
        router.push("/cms/pages");
      }
      router.refresh();
    } catch (error) { toast.error(getErrorMessage(error, `Failed to ${editing ? "update" : "create"} page`)); }
    finally { setSaving(false); }
  };

  if (loading) return <Card className="bg-white border-0"><Card.Body className="p-5 text-center"><Spinner size="sm" className="me-2" />Loading page...</Card.Body></Card>;

  if (loadError) return <p role="alert">{carePlans ? "Unable to load care plans." : "Unable to load this page."}</p>;

  const customFieldGroups = Array.from(customFields.reduce((groups, field) => {
    const key = field.group?.id || "ungrouped";
    const current = groups.get(key) || { name: field.group?.name || "Additional Fields", fields: [] as CustomFieldDefinition[] };
    current.fields.push(field); groups.set(key, current); return groups;
  }, new Map<string, { name: string; fields: CustomFieldDefinition[] }>()).entries());

  const imageField = (name: "featureImage" | "ogImage", preview: string, recommendation: string, remove: () => void, markRemoved: (removed: boolean) => void) => (
    <div className="cms-image-upload"><Form.Control type="file" accept="image/webp,image/jpeg,image/png" isInvalid={Boolean(errors[name])} {...register(name, { onChange: () => markRemoved(false) })} />
      <Form.Control.Feedback type="invalid">{errors[name]?.message}</Form.Control.Feedback>
      <Form.Text>{recommendation}. WebP, JPEG, or PNG, up to 5 MB.</Form.Text>
      {preview ? <div className="cms-image-preview"><Image src={preview} width={180} height={100} alt={`${name} preview`} unoptimized /><Button type="button" variant="outline-danger" size="sm" onClick={() => { setValue(name, undefined); remove(); markRemoved(true); }}>Remove</Button></div> : null}
    </div>
  );

  return <>
    <div className="client-projects-header roles-page-header mb-4"><div><span className="client-projects-eyebrow">{carePlans ? "Modules" : "CMS / Pages"}</span><h4>{carePlans ? "Care Plans Page Settings" : editing ? "Edit Page" : "Add New Page"}</h4><p>{carePlans ? "Manage the Care Plans page heading, banner, and shared content." : editing ? "Update page content, publication status, and search metadata." : "Create a dynamic page for the public website."}</p></div></div>
    <Form onSubmit={handleSubmit((values) => submit(values))} noValidate>
      <Card className="bg-white border-0 mb-4 cms-form-card"><Card.Body className="p-4"><div className="cms-section-heading"><span className="material-symbols-outlined">description</span><div><h5>Basic Page Information</h5><p>Primary content displayed on the website.</p></div></div>
        <Row className="g-4"><Col md={8}><Form.Label>Title <span className="required-mark">*</span></Form.Label><Form.Control {...register("title")} isInvalid={Boolean(errors.title)} placeholder="Enter page title" /><Form.Control.Feedback type="invalid">{errors.title?.message}</Form.Control.Feedback></Col>
          <Col md={4}><Form.Label>Status</Form.Label><Form.Select {...register("status")}><option value="draft">Draft</option><option value="published">Published</option><option value="unpublished">Unpublished</option></Form.Select></Col>
          <Col md={8}><Form.Label>Slug <span className="required-mark">*</span></Form.Label><Form.Control readOnly={carePlans} {...register("slug", { onChange: () => setSlugEdited(true) })} isInvalid={Boolean(errors.slug)} placeholder="page-slug" /><Form.Control.Feedback type="invalid">{errors.slug?.message}</Form.Control.Feedback></Col>
          <Col md={8}><Form.Label>Heading</Form.Label><Form.Control as="textarea" rows={2} {...register("heading")} placeholder="Optional display heading" /></Col>
          <Col xs={12}><Form.Label>Short Description</Form.Label><Controller name="shortDescription" control={control} render={({ field }) => <RichTextEditor value={field.value} onChange={field.onChange} disabled={saving} />} /></Col>
          <Col xs={12}><Form.Label>Description</Form.Label><Controller name="description" control={control} render={({ field }) => <RichTextEditor value={field.value} onChange={field.onChange} disabled={saving} />} /></Col>
          <Col xs={12}><Form.Label>Feature Image</Form.Label>{imageField("featureImage", featurePreview, "Recommended 1920 × 1080 px (16:9)", () => setExistingFeatureImage(""), setRemoveFeatureImage)}</Col>
        </Row>
      </Card.Body></Card>
      {editing && customFields.length ? customFieldGroups.map(([groupId, group]) => <Card className="bg-white border-0 mb-4 cms-form-card" key={groupId}><Card.Body className="p-4"><div className="cms-section-heading"><span className="material-symbols-outlined">dynamic_form</span><div><h5>{group.name}</h5><p>Manage the content for this page section.</p></div></div><CustomFieldRenderer fields={group.fields} values={customValues} errors={customErrors} disabled={saving} onChange={(name, value) => { setCustomValues((current) => ({ ...current, [name]: value })); setCustomErrors((current) => ({ ...current, [name]: "" })); }} onFiles={(fieldName, files) => setCustomFiles((current) => ({ ...current, [fieldName]: files }))} /></Card.Body></Card>) : null}
      {editing && !customFields.length ? <Card className="bg-white border-0 mb-4 cms-form-card"><Card.Body className="p-4"><p className="text-secondary mb-0">No active field groups are assigned to this page.</p></Card.Body></Card> : null}
      <Card className="bg-white border-0 mb-4 cms-form-card"><Card.Body className="p-4"><div className="cms-section-heading"><span className="material-symbols-outlined">travel_explore</span><div><h5>SEO Management</h5><p>Control how this page appears in search engines and social sharing.</p></div></div>
        <Row className="g-4"><Col md={8}><div className="d-flex justify-content-between"><Form.Label>Meta Title</Form.Label><small>{metaTitle.length}/60</small></div><Form.Control {...register("metaTitle")} isInvalid={Boolean(errors.metaTitle)} /><Form.Control.Feedback type="invalid">{errors.metaTitle?.message}</Form.Control.Feedback></Col>
          <Col md={4}><Form.Label>Robots Index</Form.Label><Form.Select {...register("robotsIndex")}><option value="index">Index</option><option value="noindex">No index</option></Form.Select></Col>
          <Col xs={12}><Form.Label>Meta Keywords</Form.Label><Form.Control {...register("metaKeywords")} placeholder="keyword one, keyword two" /></Col>
          <Col xs={12}><div className="d-flex justify-content-between"><Form.Label>Meta Description</Form.Label><small>{metaDescription.length}/160</small></div><Form.Control as="textarea" rows={4} {...register("metaDescription")} isInvalid={Boolean(errors.metaDescription)} /><Form.Control.Feedback type="invalid">{errors.metaDescription?.message}</Form.Control.Feedback></Col>
          <Col xs={12}><Form.Label>OG Image</Form.Label>{imageField("ogImage", ogPreview, "Recommended 1200 × 630 px", () => setExistingOgImage(""), setRemoveOgImage)}</Col>
        </Row>
      </Card.Body></Card>
      <div className="cms-form-actions"><Button as={Link as any} href={carePlans ? "/plans" : "/cms/pages"} variant="light" disabled={saving}>{carePlans ? "Back to Plans" : "Cancel"}</Button><Button type="button" variant="outline-primary" disabled={saving || !can(editing ? "edit" : "add", permission)} onClick={handleSubmit((values) => submit(values, "draft"))}>Save as Draft</Button><Button type="submit" className="btn-orange" disabled={saving || !can(editing ? "edit" : "add", permission)}>{saving ? <><Spinner size="sm" className="me-2" />Saving...</> : carePlans ? "Save Page Settings" : "Save Page"}</Button></div>
    </Form>
  </>;
}
