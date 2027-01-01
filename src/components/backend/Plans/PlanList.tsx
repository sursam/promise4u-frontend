"use client";

import RowActions from "@/components/backend/Tables/RowActions";
import { useEffect, useState } from "react";
import { Card, Col, Dropdown, Form, Row, Spinner, Table } from "react-bootstrap";
import Link from "@/navigation/Link";
import { planPrice } from "@/utils/planPrice";
import { usePermissions } from "@/hooks/usePermissions";
import { getErrorMessage } from "@/services/pages";
import { listPlans, type Plan } from "@/services/plans";

export default function PlanList() {
  const { can } = usePermissions();
  const [plans, setPlans] = useState<Plan[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");

  useEffect(() => {
    listPlans().then(setPlans).catch(error => setError(getErrorMessage(error, "Could not load plans.")))
      .finally(() => setLoading(false));
  }, []);

  const matching = plans.filter(plan =>
    (!status || plan.status === status) && plan.title.toLowerCase().includes(search.trim().toLowerCase()),
  );

  return <>
    <div className="client-projects-header roles-page-header mb-4">
      <div><span className="client-projects-eyebrow">Modules</span><h4>Plans Management</h4><p>Manage the cards shown on the Care Plans page.</p></div>
      <div className="client-projects-actions">
        <Link href="/plans/settings" className="btn btn-light">Page Settings</Link>
        {can("add", "plans-management") && <Link className="btn btn-orange" href="/plans/add">Add New Plan</Link>}
      </div>
    </div>
    <Card className="bg-white border-0 roles-list-card cms-pages-card">
      <Card.Body className="p-4">
        <Row className="g-3 mb-4">
          <Col md={6}><Form.Group controlId="plan-search"><Form.Label>Search Plans</Form.Label>
            <Form.Control value={search} onChange={event => setSearch(event.target.value)} placeholder="Search by plan name" />
          </Form.Group></Col>
          <Col md={4}><Form.Group controlId="plan-status-filter"><Form.Label>Status</Form.Label>
            <Form.Select value={status} onChange={event => setStatus(event.target.value)}>
              <option value="">All statuses</option><option value="active">Active</option><option value="inactive">Inactive</option>
            </Form.Select>
          </Form.Group></Col>
        </Row>
        {loading ? <p role="status"><Spinner as="span" size="sm" aria-hidden="true" /> Loading plans…</p> : error ? <p role="alert">{error}</p> :
          <Table responsive className="align-middle roles-table cms-pages-table cms-plans-table">
            <thead><tr><th>Plan</th><th>Quarterly</th><th>Half-yearly</th><th>Yearly</th><th>Single-period price</th><th>Display Order</th><th>Status</th><th className="cms-actions-heading">Actions</th></tr></thead>
            <tbody>
              {matching.length === 0 && <tr><td colSpan={8}>No plans found.</td></tr>}
              {matching.map(plan => <tr key={plan.id}>
                <td>{plan.title}</td><td>{plan.quarterlyPrice ? planPrice(plan.quarterlyPrice) : "—"}</td><td>{plan.halfYearlyPrice ? planPrice(plan.halfYearlyPrice) : "—"}</td><td>{plan.yearlyPrice ? planPrice(plan.yearlyPrice) : "—"}</td><td>{plan.price ? planPrice(plan.price) + (plan.period ? " / " + plan.period : "") : "—"}</td><td>{plan.sortOrder}</td>
                <td><span className={`cms-status cms-status-${plan.status}`}>{plan.status === "active" ? "Active" : "Inactive"}</span></td>
                <td>{can("edit", "plans-management") && <RowActions label={plan.title}><Dropdown.Item as={Link} href={`/plans/edit/${encodeURIComponent(plan.id)}`}>Edit</Dropdown.Item></RowActions>}</td>
              </tr>)}
            </tbody>
          </Table>}
      </Card.Body>
    </Card>
  </>;
}
