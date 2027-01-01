"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Button, Card, Col, Form, Row, Spinner } from "react-bootstrap";
import { toast } from "react-toastify";
import Link from "@/navigation/Link";
import { useRouter } from "@/navigation";
import { usePermissions } from "@/hooks/usePermissions";
import { getErrorMessage } from "@/services/pages";
import { getPlan, listPlans, savePlan, type PlanFields } from "@/services/plans";

const blank: PlanFields = { title: "", price: "", period: "", quarterlyPrice: "", halfYearlyPrice: "", yearlyPrice: "", careLevel: "", summary: "", points: "", href: "", sortOrder: 0, status: "active" };

export default function PlanForm({ planId }: { planId?: string }) {
  const router = useRouter();
  const { can } = usePermissions();
  const [values, setValues] = useState<PlanFields>(blank);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [saveError, setSaveError] = useState("");

  useEffect(() => {
    setLoading(true);
    setLoadError("");
    const request = planId ? getPlan(planId).then(({ id, title, price, period, quarterlyPrice, halfYearlyPrice, yearlyPrice, careLevel, summary, points, href, sortOrder, status }) =>
      ({ title, price, period, quarterlyPrice, halfYearlyPrice, yearlyPrice, careLevel, summary, points, href, sortOrder, status })) :
      listPlans().then(plans => ({ ...blank, sortOrder: Math.max(-1, ...plans.map(plan => plan.sortOrder)) + 1 }));
    request.then(setValues).catch(error => setLoadError(getErrorMessage(error, "Could not load plan.")))
      .finally(() => setLoading(false));
  }, [planId]);

  function change<K extends keyof PlanFields>(key: K, value: PlanFields[K]) {
    setValues(current => ({ ...current, [key]: value }));
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setSaveError("");
    try {
      await savePlan(values, planId);
      toast.success(planId ? "Plan updated" : "Plan added");
      router.push("/plans");
      router.refresh();
    } catch (error) {
      const message = getErrorMessage(error, "Could not save plan.");
      setSaveError(Array.isArray(message) ? message.join(". ") : message);
    } finally {
      setSaving(false);
    }
  }

  return <>
    <div className="client-projects-header roles-page-header mb-4">
      <div><span className="client-projects-eyebrow">Plans Management</span><h4>{planId ? "Edit Plan" : "Add New Plan"}</h4><p>Set the details for this plan card.</p></div>
    </div>
    {loading ? <p role="status"><Spinner as="span" size="sm" aria-hidden="true" /> Loading…</p> : loadError ? <p role="alert">{loadError}</p> :
      <Form onSubmit={submit}>
        <Card className="bg-white border-0 mb-4 cms-form-card">
          <Card.Body className="p-4"><Row className="g-4">
            <Col md={8}><Form.Group controlId="plan-title"><Form.Label>Plan Name</Form.Label>
              <Form.Control required maxLength={191} value={values.title} onChange={event => change("title", event.target.value)} />
            </Form.Group></Col>
            <Col md={4}><Form.Group controlId="plan-status"><Form.Label>Status</Form.Label>
              <Form.Select value={values.status} onChange={event => change("status", event.target.value === "inactive" ? "inactive" : "active")}>
                <option value="active">Active</option><option value="inactive">Inactive</option>
              </Form.Select><Form.Text>Only active plans appear on the website.</Form.Text>
            </Form.Group></Col>
            <Col md={4}><Form.Group controlId="plan-price"><Form.Label>Single-period price (INR)</Form.Label>
              <Form.Control maxLength={80} value={values.price} onChange={event => change("price", event.target.value)} />
              <Form.Text>Used for plans with one billing period.</Form.Text>
            </Form.Group></Col>
            <Col md={4}><Form.Group controlId="plan-period"><Form.Label>Billing Period</Form.Label>
              <Form.Control maxLength={80} placeholder="Monthly" value={values.period} onChange={event => change("period", event.target.value)} />
            </Form.Group></Col>
            {([["quarterlyPrice", "Quarterly"], ["halfYearlyPrice", "Half-yearly"], ["yearlyPrice", "Yearly"]] as const).map(([key, label]) =>
              <Col md={4} key={key}><Form.Group controlId={key}>
                <Form.Label>{label} price (INR)</Form.Label>
                <Form.Control value={values[key] || ""} inputMode="decimal" pattern="[0-9]{1,9}([.][0-9]{1,2})?" maxLength={12}
                  onChange={event => change(key, event.target.value)} />
              </Form.Group></Col>
            )}
            <Col md={4}><Form.Group controlId="plan-order"><Form.Label>Display Order</Form.Label>
              <Form.Control required type="number" step={1} min={0} value={Number.isNaN(values.sortOrder) ? "" : values.sortOrder} onChange={event => change("sortOrder", Number(event.target.value || NaN))} />
            </Form.Group></Col>
            <Col md={5}><Form.Group controlId="plan-care-level"><Form.Label>Care level</Form.Label>
              <Form.Control maxLength={100} value={values.careLevel || ""} onChange={event => change("careLevel", event.target.value)} />
            </Form.Group></Col>
            <Col md={7}><Form.Group controlId="plan-summary"><Form.Label>Plan summary</Form.Label>
              <Form.Control maxLength={280} value={values.summary || ""} onChange={event => change("summary", event.target.value)} />
            </Form.Group></Col>
            <Col xs={12}><Form.Group controlId="plan-points"><Form.Label>Inclusions</Form.Label>
              <Form.Control as="textarea" rows={5} maxLength={5000} value={values.points} onChange={event => change("points", event.target.value)} />
              <Form.Text>Enter one inclusion per line.</Form.Text>
            </Form.Group></Col>
            <Col xs={12}><Form.Group controlId="plan-link"><Form.Label>Plan Button Link</Form.Label>
              <Form.Control maxLength={500} placeholder="/contact-us" value={values.href} onChange={event => change("href", event.target.value)} />
            </Form.Group></Col>
          </Row></Card.Body>
        </Card>
        {saveError && <p role="alert" className="text-danger">{saveError}</p>}
        <div className="cms-form-actions">
          <Link href="/plans" className="btn btn-light">Cancel</Link>
          <Button type="submit" className="btn-orange" disabled={saving || !can(planId ? "edit" : "add", "plans-management")}>{saving ? "Saving…" : "Save Plan"}</Button>
        </div>
      </Form>}
  </>;
}
