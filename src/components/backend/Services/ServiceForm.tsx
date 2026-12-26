"use client";

import { adminMediaUrl as mediaUrl } from "@/utils/adminMediaUrl";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { Button, Card, Col, Form, Row, Spinner } from "react-bootstrap";
import { Controller, useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as Yup from "yup";
import { toast } from "react-toastify";
import { useRouter } from "@/navigation";
import Link from "@/navigation/Link";
import { usePermissions } from "@/hooks/usePermissions";
import {
  createService,
  getService,
  getServiceErrorMessage,
  updateService,
} from "@/services/services";
import RichTextEditor from "@/components/backend/Pages/RichTextEditor";
import type { ServicePageDetails } from "@/types/service";

interface ServiceFormProps {
  serviceId?: string;
}

interface ServiceFormValues {
  title: string;
  slug: string;
  heading: string;
  shortDescription: string;
  description: string;
  status: "active" | "inactive";
  showHome: boolean;
  details: ServicePageDetails;
  featureImage?: FileList;
  serviceBanner?: FileList;
}

const detailFields: {
  key: keyof ServicePageDetails;
  label: string;
  maxLength: number;
  rows?: number;
  hint?: string;
}[] = [
  { key: "sectionHeading", label: "Heading Above Full Description", maxLength: 255 },
  { key: "highlightOneTitle", label: "First Highlight Title", maxLength: 120 },
  { key: "highlightOneText", label: "First Highlight Text", maxLength: 500, rows: 3 },
  { key: "highlightTwoTitle", label: "Second Highlight Title", maxLength: 120 },
  { key: "highlightTwoText", label: "Second Highlight Text", maxLength: 500, rows: 3 },
  { key: "supportTitle", label: "Advice and Support Heading", maxLength: 255 },
  { key: "supportImage", label: "Supporting Image", maxLength: 500, hint: "Enter a site path or an image URL." },
  { key: "supportIntro", label: "Advice and Support Introduction", maxLength: 1000, rows: 3 },
  { key: "supportChecklist", label: "Advice and Support Checklist", maxLength: 1500, rows: 4, hint: "Enter one checklist item per line." },
  { key: "supportNote", label: "Advice and Support Closing Text", maxLength: 1000, rows: 3 },
  { key: "faqHeading", label: "FAQ Heading", maxLength: 255, hint: "Manage questions and answers in the FAQs module." },
  { key: "ctaTitle", label: "Enquiry Banner Heading", maxLength: 255 },
  { key: "ctaText", label: "Enquiry Banner Text", maxLength: 1000, rows: 3 },
  { key: "ctaButton", label: "Enquiry Button Label", maxLength: 100 },
];

const allowedImageTypes = ["image/webp", "image/jpeg", "image/png"];
const imageSchema = Yup.mixed<FileList>()
  .test("fileType", "Use a WebP, JPEG, or PNG image", (files) => !files?.[0] || allowedImageTypes.includes(files[0].type))
  .test("fileSize", "Image must not exceed 5 MB", (files) => !files?.[0] || files[0].size <= 5 * 1024 * 1024)
  .optional();

const schema = Yup.object({
  title: Yup.string().trim().required("Title is required").max(191, "Title cannot exceed 191 characters"),
  slug: Yup.string()
    .trim()
    .required("Slug is required")
    .matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers, and hyphens only"),
  heading: Yup.string().trim().max(255, "Heading cannot exceed 255 characters").default(""),
  shortDescription: Yup.string().trim().required("Short description is required").default(""),
  description: Yup.string().default(""),
  status: Yup.mixed<ServiceFormValues["status"]>().oneOf(["active", "inactive"]).required(),
  showHome: Yup.boolean().default(false),
  details: Yup.object(Object.fromEntries(detailFields.map(({ key, maxLength }) => [
    key,
    Yup.string().trim().max(maxLength).default(""),
  ]))).default({}),
  featureImage: imageSchema,
  serviceBanner: imageSchema,
});

const defaults: ServiceFormValues = {
  title: "",
  slug: "",
  heading: "",
  shortDescription: "",
  description: "",
  status: "active",
  showHome: false,
  details: {},
};

const slugify = (value: string) =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");



export default function ServiceForm({ serviceId }: ServiceFormProps) {
  const router = useRouter();
  const editing = Boolean(serviceId);
  const { can } = usePermissions();
  const [loading, setLoading] = useState(editing);
  const [saving, setSaving] = useState(false);
  const [slugEdited, setSlugEdited] = useState(editing);
  const [existingFeatureImage, setExistingFeatureImage] = useState("");
  const [existingServiceBanner, setExistingServiceBanner] = useState("");
  const [removeFeatureImage, setRemoveFeatureImage] = useState(false);
  const [removeServiceBanner, setRemoveServiceBanner] = useState(false);

  const {
    register,
    control,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm<ServiceFormValues>({
    resolver: yupResolver(schema) as any,
    defaultValues: defaults,
  });

  const title = watch("title");
  const featureFile = watch("featureImage")?.[0];
  const bannerFile = watch("serviceBanner")?.[0];

  const featurePreview = useMemo(
    () => (featureFile ? URL.createObjectURL(featureFile) : existingFeatureImage),
    [featureFile, existingFeatureImage],
  );

  const bannerPreview = useMemo(
    () => (bannerFile ? URL.createObjectURL(bannerFile) : existingServiceBanner),
    [bannerFile, existingServiceBanner],
  );

  useEffect(() => {
    return () => {
      if (featureFile && featurePreview) URL.revokeObjectURL(featurePreview);
    };
  }, [featureFile, featurePreview]);

  useEffect(() => {
    return () => {
      if (bannerFile && bannerPreview) URL.revokeObjectURL(bannerPreview);
    };
  }, [bannerFile, bannerPreview]);

  useEffect(() => {
    if (!slugEdited) {
      setValue("slug", slugify(title), { shouldValidate: Boolean(title) });
    }
  }, [slugEdited, setValue, title]);

  useEffect(() => {
    if (!serviceId) return;
    void (async () => {
      try {
        const item = await getService(serviceId);
        reset({
          title: item.title || "",
          slug: item.slug || "",
          heading: item.heading || "",
          shortDescription: item.shortDescription || "",
          description: item.description || "",
          status: item.status || "active",
          showHome: Boolean(item.showHome),
          details: item.details?.careold || {},
        });
        setExistingFeatureImage(mediaUrl(item.featureImage));
        setExistingServiceBanner(mediaUrl(item.serviceBanner));
        setRemoveFeatureImage(false);
        setRemoveServiceBanner(false);
      } catch (error) {
        toast.error(getServiceErrorMessage(error, "Failed to load service"));
      } finally {
        setLoading(false);
      }
    })();
  }, [serviceId, reset]);

  const submit = async (values: ServiceFormValues) => {
    const payload = new FormData();
    const { details, featureImage, serviceBanner, ...fields } = values;
    Object.entries(fields).forEach(([key, value]) => {
      payload.append(key, String(value ?? ""));
    });
    payload.append("details", JSON.stringify(details));
    if (featureImage?.[0]) payload.append("featureImage", featureImage[0]);
    if (serviceBanner?.[0]) payload.append("serviceBanner", serviceBanner[0]);
    if (removeFeatureImage) payload.append("removeFeatureImage", "true");
    if (removeServiceBanner) payload.append("removeServiceBanner", "true");

    try {
      setSaving(true);
      const response = serviceId ? await updateService(serviceId, payload) : await createService(payload);
      toast.success(response?.data?.message || `Service ${editing ? "updated" : "created"} successfully`);
      router.push("/services");
      router.refresh();
    } catch (error) {
      toast.error(getServiceErrorMessage(error, `Failed to ${editing ? "update" : "create"} service`));
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <Card className="bg-white border-0">
        <Card.Body className="p-5 text-center">
          <Spinner size="sm" className="me-2" />
          Loading service...
        </Card.Body>
      </Card>
    );
  }

  return (
    <>
      <div className="client-projects-header roles-page-header mb-4">
        <div>
          <span className="client-projects-eyebrow">CMS / Services</span>
          <h4>{editing ? "Edit Service" : "Add New Service"}</h4>
          <p>{editing ? "Update service content, image, and availability." : "Create a service for the public website."}</p>
        </div>
      </div>

      <Form onSubmit={handleSubmit(submit)} noValidate>
        <Card className="bg-white border-0 mb-4 cms-form-card">
          <Card.Body className="p-4">
            <div className="cms-section-heading">
              <span className="material-symbols-outlined">home_repair_service</span>
              <div>
                <h5>Service Information</h5>
                <p>Content displayed for this service on the website.</p>
              </div>
            </div>

            <Row className="g-4">
              <Col lg={6} md={8}>
                <Form.Label>
                  Title <span className="required-mark">*</span>
                </Form.Label>
                <Form.Control
                  {...register("title")}
                  isInvalid={Boolean(errors.title)}
                  placeholder="Enter service title"
                />
                <Form.Control.Feedback type="invalid">{errors.title?.message}</Form.Control.Feedback>
              </Col>

              <Col lg={6} md={8}>
                <Form.Label>
                  Slug <span className="required-mark">*</span>
                </Form.Label>
                <Form.Control
                  {...register("slug", { onChange: () => setSlugEdited(true) })}
                  isInvalid={Boolean(errors.slug)}
                  placeholder="service-slug"
                />
                <Form.Control.Feedback type="invalid">{errors.slug?.message}</Form.Control.Feedback>
              </Col>

              <Col lg={6} md={8}>
                <Form.Label>Heading</Form.Label>
                <Form.Control
                  {...register("heading")}
                  isInvalid={Boolean(errors.heading)}
                  placeholder="Optional display heading"
                />
                <Form.Control.Feedback type="invalid">{errors.heading?.message}</Form.Control.Feedback>
              </Col>

              <Col lg={3} md={4}>
                <Form.Label>Status</Form.Label>
                <Form.Select {...register("status")}>
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </Form.Select>
              </Col>

              <Col lg={3} md={4} className="d-flex align-items-center pt-lg-4">
                <Form.Check
                  type="checkbox"
                  id="showHome"
                  label="Show on Home Page"
                  className="fw-semibold"
                  {...register("showHome")}
                />
              </Col>

              <Col xs={12}>
                <Form.Label>
                  Short Description <span className="required-mark">*</span>
                </Form.Label>
                <Form.Control
                  as="textarea"
                  rows={3}
                  {...register("shortDescription")}
                  isInvalid={Boolean(errors.shortDescription)}
                  placeholder="Brief summary of the service"
                />
                <Form.Control.Feedback type="invalid">{errors.shortDescription?.message}</Form.Control.Feedback>
              </Col>

              <Col xs={12}>
                <Form.Label>Description</Form.Label>
                <Controller
                  name="description"
                  control={control}
                  render={({ field }) => (
                    <RichTextEditor
                      value={field.value}
                      onChange={field.onChange}
                      disabled={saving}
                    />
                  )}
                />
              </Col>

              <Col md={6} xs={12}>
                <Form.Label>Feature Image</Form.Label>
                <div className="cms-image-upload">
                  <Form.Control
                    type="file"
                    accept="image/webp,image/jpeg,image/png"
                    isInvalid={Boolean(errors.featureImage)}
                    {...register("featureImage", { onChange: () => setRemoveFeatureImage(false) })}
                  />
                  <Form.Control.Feedback type="invalid">{errors.featureImage?.message}</Form.Control.Feedback>
                  <Form.Text>Recommended 1920 × 1080 px (16:9). WebP, JPEG, or PNG, up to 5 MB.</Form.Text>
                  {featurePreview ? (
                    <div className="cms-image-preview mt-2">
                      <Image
                        src={featurePreview}
                        width={180}
                        height={100}
                        alt="Feature image preview"
                        unoptimized
                      />
                      <Button
                        type="button"
                        variant="outline-danger"
                        size="sm"
                        onClick={() => {
                          setValue("featureImage", undefined);
                          setExistingFeatureImage("");
                          setRemoveFeatureImage(true);
                        }}
                      >
                        Remove
                      </Button>
                    </div>
                  ) : null}
                </div>
              </Col>

              <Col md={6} xs={12}>
                <Form.Label>Service Banner Image</Form.Label>
                <div className="cms-image-upload">
                  <Form.Control
                    type="file"
                    accept="image/webp,image/jpeg,image/png"
                    isInvalid={Boolean(errors.serviceBanner)}
                    {...register("serviceBanner", { onChange: () => setRemoveServiceBanner(false) })}
                  />
                  <Form.Control.Feedback type="invalid">{errors.serviceBanner?.message}</Form.Control.Feedback>
                  <Form.Text>Recommended 1920 × 600 px (32:10). WebP, JPEG, or PNG, up to 5 MB.</Form.Text>
                  {bannerPreview ? (
                    <div className="cms-image-preview mt-2">
                      <Image
                        src={bannerPreview}
                        width={220}
                        height={70}
                        alt="Service banner preview"
                        unoptimized
                      />
                      <Button
                        type="button"
                        variant="outline-danger"
                        size="sm"
                        onClick={() => {
                          setValue("serviceBanner", undefined);
                          setExistingServiceBanner("");
                          setRemoveServiceBanner(true);
                        }}
                      >
                        Remove
                      </Button>
                    </div>
                  ) : null}
                </div>
              </Col>
            </Row>
          </Card.Body>
        </Card>

        <Card className="bg-white border-0 mb-4">
          <Card.Body className="p-4">
            <h2 className="h5 mb-3">Service Detail Page</h2>
            <Row className="g-3">
              {detailFields.map(({ key, label, maxLength, rows, hint }) => (
                <Col key={key} md={6}>
                  <Form.Group controlId={`service-detail-${key}`}>
                    <Form.Label>{label}</Form.Label>
                    <Form.Control
                      {...(rows ? { as: "textarea", rows } : { type: "text" })}
                      maxLength={maxLength}
                      isInvalid={Boolean(errors.details?.[key])}
                      {...register(`details.${key}`)}
                    />
                    <Form.Control.Feedback type="invalid">{errors.details?.[key]?.message}</Form.Control.Feedback>
                    {hint && <Form.Text>{hint}</Form.Text>}
                  </Form.Group>
                </Col>
              ))}
            </Row>
          </Card.Body>
        </Card>

        <div className="cms-form-actions">
          <Button as={Link as any} href="/services" variant="light" disabled={saving}>
            Cancel
          </Button>
          <Button
            type="submit"
            className="btn-orange"
            disabled={saving || !can(editing ? "edit" : "add", "services")}
          >
            {saving ? (
              <>
                <Spinner size="sm" className="me-2" />
                Saving...
              </>
            ) : (
              "Save Service"
            )}
          </Button>
        </div>
      </Form>
    </>
  );
}
