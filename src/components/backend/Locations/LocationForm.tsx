"use client";

import { adminMediaUrl as mediaUrl } from "@/utils/adminMediaUrl";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Select from "react-select";
import { Button, Card, Col, Form, Row, Spinner } from "react-bootstrap";
import { Controller, useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as Yup from "yup";
import { toast } from "react-toastify";
import { useRouter } from "@/navigation";
import Link from "@/navigation/Link";
import { usePermissions } from "@/hooks/usePermissions";
import {
  createLocation,
  getCountryOptions,
  getLocation,
  getLocationErrorMessage,
  updateLocation,
} from "@/services/locations";
import RichTextEditor from "@/components/backend/Pages/RichTextEditor";
import type { CountryOption } from "@/types/location";
import { isAllowedMapEmbedInput, normalizeMapEmbedInput } from "@/lib/map-embed";

interface LocationFormProps { locationId?: string; }

interface LocationFormValues {
  countryId: string;
  title: string;
  slug: string;
  heading: string;
  shortDescription: string;
  iframeUrl: string;
  description: string;
  status: "active" | "inactive";
  featureImage?: FileList;
}

const allowedImageTypes = ["image/webp", "image/jpeg", "image/png"];
const imageSchema = Yup.mixed<FileList>()
  .test("fileType", "Use a WebP, JPEG, or PNG image", (files) => !files?.[0] || allowedImageTypes.includes(files[0].type))
  .test("fileSize", "Image must not exceed 5 MB", (files) => !files?.[0] || files[0].size <= 5 * 1024 * 1024)
  .optional();

const schema = Yup.object({
  countryId: Yup.string().required("Country is required"),
  title: Yup.string().trim().required("Title is required").max(191, "Title cannot exceed 191 characters"),
  slug: Yup.string().trim().required("Slug is required").matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers, and hyphens only"),
  heading: Yup.string().trim().max(255, "Heading cannot exceed 255 characters").default(""),
  shortDescription: Yup.string().trim().max(1000, "Short description cannot exceed 1000 characters").default(""),
  iframeUrl: Yup.string()
    .transform((val) => (typeof val === "string" ? normalizeMapEmbedInput(val) : val))
    .max(1000, "Iframe URL cannot exceed 1000 characters")
    .test(
      "valid-iframe-url",
      "Enter a Google Maps, OpenStreetMap, or Bing Maps embed URL, #, or leave blank",
      isAllowedMapEmbedInput
    )
    .default(""),
  description: Yup.string().default(""),
  status: Yup.mixed<LocationFormValues["status"]>().oneOf(["active", "inactive"]).required(),
  featureImage: imageSchema,
});

const defaults: LocationFormValues = {
  countryId: "",
  title: "",
  slug: "",
  heading: "",
  shortDescription: "",
  iframeUrl: "",
  description: "",
  status: "active",
};

const slugify = (value: string) => value.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");



export default function LocationForm({ locationId }: LocationFormProps) {
  const router = useRouter();
  const editing = Boolean(locationId);
  const { can } = usePermissions();
  const [loading, setLoading] = useState(editing);
  const [saving, setSaving] = useState(false);
  const [slugEdited, setSlugEdited] = useState(editing);
  const [existingFeatureImage, setExistingFeatureImage] = useState("");
  const [removeFeatureImage, setRemoveFeatureImage] = useState(false);
  const [countries, setCountries] = useState<CountryOption[]>([]);
  const { register, control, handleSubmit, reset, setValue, watch, formState: { errors } } = useForm<LocationFormValues>({ resolver: yupResolver(schema) as any, defaultValues: defaults });
  const title = watch("title");
  const featureFile = watch("featureImage")?.[0];
  const featurePreview = useMemo(() => featureFile ? URL.createObjectURL(featureFile) : existingFeatureImage, [featureFile, existingFeatureImage]);
  const countryOptions = useMemo(() => countries.map((country) => ({ value: country.id, label: country.name })), [countries]);

  useEffect(() => () => { if (featureFile && featurePreview) URL.revokeObjectURL(featurePreview); }, [featureFile, featurePreview]);
  useEffect(() => { if (!slugEdited) setValue("slug", slugify(title), { shouldValidate: Boolean(title) }); }, [slugEdited, setValue, title]);
  useEffect(() => {
    void getCountryOptions().then(setCountries).catch((error) => toast.error(getLocationErrorMessage(error, "Failed to load countries")));
  }, []);

  useEffect(() => {
    if (!locationId) return;
    void (async () => {
      try {
        const item = await getLocation(locationId);
        reset({
          countryId: item.country?.id || item.countryId || "",
          title: item.title || "",
          slug: item.slug || "",
          heading: item.heading || "",
          shortDescription: item.shortDescription || "",
          iframeUrl: item.iframeUrl || "",
          description: item.description || "",
          status: item.status || "active",
        });
        setExistingFeatureImage(mediaUrl(item.featureImage));
        setRemoveFeatureImage(false);
      } catch (error) {
        toast.error(getLocationErrorMessage(error, "Failed to load location"));
      } finally {
        setLoading(false);
      }
    })();
  }, [locationId, reset]);

  const submit = async (values: LocationFormValues) => {
    const payload = new FormData();
      const cleanIframeUrl = normalizeMapEmbedInput(values.iframeUrl);
      Object.entries({ ...values, iframeUrl: cleanIframeUrl }).forEach(([key, value]) => {
        if (key !== "featureImage") payload.append(key, String(value ?? ""));
      });
      if (values.featureImage?.[0]) payload.append("featureImage", values.featureImage[0]);
      if (removeFeatureImage) payload.append("removeFeatureImage", "true");

      try {
        setSaving(true);
        const response = locationId ? await updateLocation(locationId, payload) : await createLocation(payload);
        toast.success(response?.data?.message || `Location ${editing ? "updated" : "created"} successfully`);
        router.push("/locations");
        router.refresh();
      } catch (error) {
        toast.error(getLocationErrorMessage(error, `Failed to ${editing ? "update" : "create"} location`));
      } finally {
        setSaving(false);
      }
    };

    if (loading) return <Card className="bg-white border-0"><Card.Body className="p-5 text-center"><Spinner size="sm" className="me-2" />Loading location...</Card.Body></Card>;

    return <>
      <div className="client-projects-header roles-page-header mb-4"><div><span className="client-projects-eyebrow">CMS / Locations</span><h4>{editing ? "Edit Location" : "Add New Location"}</h4><p>{editing ? "Update location content, image, and availability." : "Create a location for the public website."}</p></div></div>
      <Form onSubmit={handleSubmit(submit)} noValidate>
        <Card className="bg-white border-0 mb-4 cms-form-card"><Card.Body className="p-4">
          <div className="cms-section-heading"><span className="material-symbols-outlined">location_on</span><div><h5>Location Information</h5><p>Content displayed for this location on the website.</p></div></div>
          <Row className="g-4">
            <Col lg={6} md={8}><Form.Label htmlFor="location-country">Country <span className="required-mark">*</span></Form.Label><Controller name="countryId" control={control} render={({ field }) => <Select inputId="location-country" aria-label="Country" aria-invalid={Boolean(errors.countryId)} options={countryOptions} value={countryOptions.find((option) => option.value === field.value) || null} onChange={(option) => field.onChange(option?.value || "")} onBlur={field.onBlur} placeholder="Search and select country..." noOptionsMessage={() => "No countries found"} isDisabled={saving} className={`cms-page-select${errors.countryId ? " is-invalid" : ""}`} classNamePrefix="cms-react-select" />} />{errors.countryId ? <div className="invalid-feedback d-block">{errors.countryId.message}</div> : null}</Col>
            <Col lg={6} md={8}><Form.Label>Title <span className="required-mark">*</span></Form.Label><Form.Control {...register("title")} isInvalid={Boolean(errors.title)} placeholder="Enter location title" /><Form.Control.Feedback type="invalid">{errors.title?.message}</Form.Control.Feedback></Col>
            <Col lg={6} md={8}><Form.Label>Slug <span className="required-mark">*</span></Form.Label><Form.Control {...register("slug", { onChange: () => setSlugEdited(true) })} isInvalid={Boolean(errors.slug)} placeholder="location-slug" /><Form.Control.Feedback type="invalid">{errors.slug?.message}</Form.Control.Feedback></Col>
            <Col lg={6} md={8}><Form.Label>Heading</Form.Label><Form.Control {...register("heading")} isInvalid={Boolean(errors.heading)} placeholder="Optional display heading" /><Form.Control.Feedback type="invalid">{errors.heading?.message}</Form.Control.Feedback></Col>
            <Col lg={6} md={8}>
              <Form.Label>Iframe URL</Form.Label>
              <Form.Control
                type="text"
                {...register("iframeUrl", {
                  onBlur: (e) => {
                    const cleaned = normalizeMapEmbedInput(e.target.value);
                    if (cleaned !== e.target.value) {
                      setValue("iframeUrl", cleaned, { shouldValidate: true });
                    }
                  },
                })}
                isInvalid={Boolean(errors.iframeUrl)}
                placeholder="https://www.google.com/maps/embed?... or #"
              />
              <Form.Control.Feedback type="invalid">{errors.iframeUrl?.message}</Form.Control.Feedback>
              <Form.Text className="text-muted">
                Optional. Use a Google Maps, OpenStreetMap, or Bing Maps embed URL, #, or leave blank.
              </Form.Text>
            </Col>
            <Col xs={12}><Form.Label>Short Description</Form.Label><Form.Control as="textarea" rows={3} maxLength={1000} {...register("shortDescription")} isInvalid={Boolean(errors.shortDescription)} placeholder="Brief summary shown on location listing cards" /><Form.Control.Feedback type="invalid">{errors.shortDescription?.message}</Form.Control.Feedback><Form.Text>Optional. Up to 1,000 characters. The full description is shown on the details page.</Form.Text></Col>
            <Col xs={12}><Form.Label>Description</Form.Label><Controller name="description" control={control} render={({ field }) => <RichTextEditor value={field.value} onChange={field.onChange} disabled={saving} />} /></Col>
            <Col xs={12}><Form.Label>Feature Image</Form.Label><div className="cms-image-upload"><Form.Control type="file" accept="image/webp,image/jpeg,image/png" isInvalid={Boolean(errors.featureImage)} {...register("featureImage", { onChange: () => setRemoveFeatureImage(false) })} /><Form.Control.Feedback type="invalid">{errors.featureImage?.message}</Form.Control.Feedback><Form.Text>Recommended 1920 × 1080 px (16:9). WebP, JPEG, or PNG, up to 5 MB.</Form.Text>{featurePreview ? <div className="cms-image-preview"><Image src={featurePreview} width={180} height={100} alt="Feature image preview" unoptimized /><Button type="button" variant="outline-danger" size="sm" onClick={() => { setValue("featureImage", undefined); setExistingFeatureImage(""); setRemoveFeatureImage(true); }}>Remove</Button></div> : null}</div></Col>
            <Col lg={3} md={4}><Form.Label>Status</Form.Label><Form.Select {...register("status")}><option value="active">Active</option><option value="inactive">Inactive</option></Form.Select></Col>
          </Row>
        </Card.Body></Card>
        <div className="cms-form-actions"><Button as={Link as any} href="/locations" variant="light" disabled={saving}>Cancel</Button><Button type="submit" className="btn-orange" disabled={saving || !can(editing ? "edit" : "add", "locations")}>{saving ? <><Spinner size="sm" className="me-2" />Saving...</> : "Save Location"}</Button></div>
      </Form>
    </>;
  }
