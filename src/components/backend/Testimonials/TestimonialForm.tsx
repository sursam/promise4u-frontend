"use client";

import { useEffect, useState } from "react";
import DateTimePicker from "react-datetime-picker";
import { Button, Card, Col, Form, Row, Spinner } from "react-bootstrap";
import { Controller, useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as Yup from "yup";
import { toast } from "react-toastify";
import { useRouter } from "@/navigation";
import Link from "@/navigation/Link";
import { usePermissions } from "@/hooks/usePermissions";
import RichTextEditor from "@/components/backend/Pages/RichTextEditor";
import {
  createTestimonial,
  getTestimonial,
  getTestimonialErrorMessage,
  updateTestimonial,
} from "@/services/testimonials";
import type { TestimonialPayload } from "@/types/testimonial";

interface TestimonialFormProps {
  testimonialId?: string;
}

interface TestimonialFormValues {
  name: string;
  date: string;
  shortDescription: string;
  rating: string;
  status: "active" | "inactive";
}

const richTextContent = (value?: string) =>
  (value || "")
    .replace(/<br\s*\/?\s*>/gi, "")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;|&#160;/gi, "")
    .trim();

const schema = Yup.object({
  name: Yup.string().trim().required("Name is required").max(191, "Name cannot exceed 191 characters"),
  date: Yup.string()
    .test("validDate", "Select a valid date", (value) => !value || !Number.isNaN(new Date(`${value}T00:00:00`).getTime()))
    .default(""),
  shortDescription: Yup.string()
    .required("Short description is required")
    .test("richTextRequired", "Short description is required", (value) => Boolean(richTextContent(value))),
  rating: Yup.string().oneOf(["", "1", "2", "3", "4", "5"], "Rating must be between 1 and 5").default(""),
  status: Yup.mixed<TestimonialFormValues["status"]>().oneOf(["active", "inactive"]).required(),
});

const defaults: TestimonialFormValues = {
  name: "",
  date: "",
  shortDescription: "",
  rating: "",
  status: "active",
};

const toDateValue = (value: string) => {
  if (!value) return null;
  const date = new Date(`${value.slice(0, 10)}T12:00:00`);
  return Number.isNaN(date.getTime()) ? null : date;
};

const toDateInput = (value: Date | null) => {
  if (!value) return "";
  const year = value.getFullYear();
  const month = String(value.getMonth() + 1).padStart(2, "0");
  const day = String(value.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

export default function TestimonialForm({ testimonialId }: TestimonialFormProps) {
  const router = useRouter();
  const editing = Boolean(testimonialId);
  const { can } = usePermissions();
  const [loading, setLoading] = useState(editing);
  const [saving, setSaving] = useState(false);

  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<TestimonialFormValues>({
    resolver: yupResolver(schema) as any,
    defaultValues: defaults,
  });

  useEffect(() => {
    if (!testimonialId) return;
    void (async () => {
      try {
        const item = await getTestimonial(testimonialId);
        reset({
          name: item.name || "",
          date: item.date?.slice(0, 10) || "",
          shortDescription: item.shortDescription || "",
          rating: item.rating == null ? "" : String(item.rating),
          status: item.status || "active",
        });
      } catch (error) {
        toast.error(getTestimonialErrorMessage(error, "Failed to load testimonial"));
      } finally {
        setLoading(false);
      }
    })();
  }, [reset, testimonialId]);

  const submit = async (values: TestimonialFormValues) => {
    const payload: TestimonialPayload = {
      name: values.name.trim(),
      date: values.date || null,
      shortDescription: values.shortDescription,
      rating: values.rating ? Number(values.rating) : null,
      status: values.status,
    };

    try {
      setSaving(true);
      const response = testimonialId
        ? await updateTestimonial(testimonialId, payload)
        : await createTestimonial(payload);
      toast.success(response?.data?.message || `Testimonial ${editing ? "updated" : "created"} successfully`);
      router.push("/testimonials");
      router.refresh();
    } catch (error) {
      toast.error(getTestimonialErrorMessage(error, `Failed to ${editing ? "update" : "create"} testimonial`));
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <Card className="bg-white border-0">
        <Card.Body className="p-5 text-center"><Spinner size="sm" className="me-2" />Loading testimonial...</Card.Body>
      </Card>
    );
  }

  return (
    <>
      <div className="client-projects-header roles-page-header mb-4">
        <div>
          <span className="client-projects-eyebrow">CMS / Testimonials</span>
          <h4>{editing ? "Edit Testimonial" : "Add Testimonial"}</h4>
          <p>{editing ? "Update testimonial content and availability." : "Add a customer testimonial to the website."}</p>
        </div>
      </div>

      <Form onSubmit={handleSubmit(submit)} noValidate>
        <Card className="bg-white border-0 mb-4 cms-form-card">
          <Card.Body className="p-4">
            <div className="cms-section-heading">
              <span className="material-symbols-outlined">format_quote</span>
              <div><h5>Testimonial Information</h5><p>Customer feedback displayed on the website.</p></div>
            </div>

            <Row className="g-4">
              <Col lg={6} md={8} xs={12}>
                <Form.Label>Name <span className="required-mark">*</span></Form.Label>
                <Form.Control {...register("name")} isInvalid={Boolean(errors.name)} placeholder="Enter customer name" />
                <Form.Control.Feedback type="invalid">{errors.name?.message}</Form.Control.Feedback>
              </Col>

              <Col lg={6} md={8} xs={12}>
                <Form.Label>Date</Form.Label>
                <Controller
                  name="date"
                  control={control}
                  render={({ field }) => (
                    <>
                      <DateTimePicker
                        className={`activity-bootstrap-datepicker ${errors.date ? "is-invalid" : ""}`}
                        value={toDateValue(field.value)}
                        onChange={(value) => field.onChange(toDateInput(value))}
                        onBlur={field.onBlur}
                        name={field.name}
                        disabled={saving}
                        format="y-MM-dd"
                        disableClock
                        calendarIcon={<span className="material-symbols-outlined">calendar_month</span>}
                        clearIcon={<span className="material-symbols-outlined">close</span>}
                      />
                      {errors.date ? <div className="invalid-feedback d-block">{errors.date.message}</div> : null}
                    </>
                  )}
                />
              </Col>

              <Col xs={12}>
                <Form.Label>Short Description <span className="required-mark">*</span></Form.Label>
                <Controller
                  name="shortDescription"
                  control={control}
                  render={({ field }) => (
                    <RichTextEditor value={field.value} onChange={field.onChange} disabled={saving} />
                  )}
                />
                {errors.shortDescription ? <div className="invalid-feedback d-block">{errors.shortDescription.message}</div> : null}
              </Col>

              <Col lg={6} md={8} xs={12}>
                <Form.Label>Rating</Form.Label>
                <Form.Select {...register("rating")} isInvalid={Boolean(errors.rating)}>
                  <option value="">Select Rating</option>
                  {[1, 2, 3, 4, 5].map((value) => <option key={value} value={value}>{value}</option>)}
                </Form.Select>
                <Form.Control.Feedback type="invalid">{errors.rating?.message}</Form.Control.Feedback>
              </Col>

              <Col lg={6} md={8} xs={12}>
                <Form.Label>Status</Form.Label>
                <Form.Select {...register("status")} isInvalid={Boolean(errors.status)}>
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </Form.Select>
                <Form.Control.Feedback type="invalid">{errors.status?.message}</Form.Control.Feedback>
              </Col>
            </Row>
          </Card.Body>
        </Card>

        <div className="cms-form-actions">
          <Button as={Link as any} href="/testimonials" variant="light" disabled={saving}>Cancel</Button>
          <Button type="submit" className="btn-orange" disabled={saving || !can(editing ? "edit" : "add", "testimonials")}>
            {saving ? <><Spinner size="sm" className="me-2" />Saving...</> : "Save Testimonial"}
          </Button>
        </div>
      </Form>
    </>
  );
}
