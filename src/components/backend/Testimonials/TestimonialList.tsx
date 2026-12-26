"use client";

import RowActions from "@/components/backend/Tables/RowActions";
import { useCallback, useEffect, useState } from "react";
import { Button, Card, Col, Dropdown, Form, Row, Spinner, Table } from "react-bootstrap";
import { toast } from "react-toastify";
import Swal from "sweetalert2";
import Link from "@/navigation/Link";
import { usePermissions } from "@/hooks/usePermissions";
import {
  deleteTestimonial,
  getTestimonialErrorMessage,
  listTestimonials,
  updateTestimonialStatus,
} from "@/services/testimonials";
import type { CmsTestimonial, TestimonialStatus } from "@/types/testimonial";

const statusLabels: Record<TestimonialStatus, string> = {
  active: "Active",
  inactive: "Inactive",
};

const plainText = (html: string) =>
  html
    .replace(/<br\s*\/?\s*>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;|&#160;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/\s+/g, " ")
    .trim();

const descriptionPreview = (html: string) => {
  const text = plainText(html);
  return text.length > 80 ? `${text.slice(0, 80).trimEnd()}…` : text;
};

const formatDate = (value?: string | null) => {
  if (!value) return "—";
  const dateOnly = value.slice(0, 10);
  const date = new Date(`${dateOnly}T00:00:00`);
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleDateString();
};

export default function TestimonialList() {
  const { can } = usePermissions();
  const [testimonials, setTestimonials] = useState<CmsTestimonial[]>([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [rating, setRating] = useState("");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [sortBy, setSortBy] = useState("createdAt");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const result = await listTestimonials({
        page,
        limit,
        search: search.trim(),
        status,
        rating,
        sortBy,
        sortOrder,
      });
      setTestimonials(result.testimonials);
      setTotal(result.total);
      setTotalPages(Math.max(1, result.totalPages));
    } catch (requestError) {
      const message = getTestimonialErrorMessage(requestError, "Failed to load testimonials");
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  }, [limit, page, rating, search, sortBy, sortOrder, status]);

  useEffect(() => {
    const timeout = window.setTimeout(() => void load(), 300);
    return () => window.clearTimeout(timeout);
  }, [load]);

  const toggleSort = (field: string) => {
    setSortOrder((current) => (sortBy === field && current === "asc" ? "desc" : "asc"));
    setSortBy(field);
    setPage(1);
  };

  const sortMark = (field: string) =>
    sortBy === field ? (sortOrder === "asc" ? "↑" : "↓") : "";

  const changeStatus = async (item: CmsTestimonial, nextStatus: TestimonialStatus) => {
    try {
      await updateTestimonialStatus(item.id, nextStatus);
      toast.success(`Testimonial marked as ${statusLabels[nextStatus].toLowerCase()}`);
      await load();
    } catch (requestError) {
      toast.error(getTestimonialErrorMessage(requestError, "Failed to update testimonial status"));
    }
  };

  const remove = async (item: CmsTestimonial) => {
    const result = await Swal.fire({
      title: "Delete testimonial?",
      text: `${item.name}'s testimonial will be removed.`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Yes, delete",
      cancelButtonText: "Cancel",
      reverseButtons: true,
      customClass: {
        confirmButton: "btn btn-danger px-4",
        cancelButton: "btn btn-light px-4 me-2",
      },
      buttonsStyling: false,
    });
    if (!result.isConfirmed) return;

    try {
      await deleteTestimonial(item.id);
      toast.success("Testimonial deleted successfully");
      if (testimonials.length === 1 && page > 1) setPage(page - 1);
      else await load();
    } catch (requestError) {
      toast.error(getTestimonialErrorMessage(requestError, "Failed to delete testimonial"));
    }
  };

  const resetFilters = () => {
    setSearch("");
    setStatus("");
    setRating("");
    setPage(1);
  };

  return (
    <>
      <div className="client-projects-header roles-page-header mb-4">
        <div>
          <span className="client-projects-eyebrow">Testimonial Management / Testimonials</span>
          <h4>Testimonial Management</h4>
          <p>Create, publish, and maintain customer testimonials.</p>
        </div>
        <div className="client-projects-actions">
          {can("add", "testimonials") ? (
            <Button as={Link as any} href="/testimonials/add" className="btn-orange client-projects-add">
              <span className="material-symbols-outlined">add_circle</span> Add New Testimonial
            </Button>
          ) : null}
        </div>
      </div>

      <Card className="bg-white border-0 mb-4 roles-list-card cms-pages-card">
        <Card.Body className="p-4">
          <div className="activity-filter-grid roles-filter cms-pages-filters">
            <Row className="g-3 align-items-end">
              <Col lg={3} md={6}>
                <Form.Label>Filter by Status</Form.Label>
                <Form.Select value={status} onChange={(event) => { setStatus(event.target.value); setPage(1); }}>
                  <option value="">All Statuses</option>
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </Form.Select>
              </Col>
              <Col lg={2} md={6}>
                <Form.Label>Filter by Rating</Form.Label>
                <Form.Select value={rating} onChange={(event) => { setRating(event.target.value); setPage(1); }}>
                  <option value="">All Ratings</option>
                  {[1, 2, 3, 4, 5].map((value) => <option key={value} value={value}>{value}</option>)}
                </Form.Select>
              </Col>
              <Col lg={4} md={8}>
                <Form.Label>Search Testimonials</Form.Label>
                <Form.Control
                  value={search}
                  onChange={(event) => { setSearch(event.target.value); setPage(1); }}
                  placeholder="Search by name or description"
                />
              </Col>
              {(search || status || rating) ? (
                <Col md="auto"><Button variant="light" onClick={resetFilters}>Reset</Button></Col>
              ) : null}
            </Row>
          </div>

          <div className="default-table-area">
            <div className="table-responsive">
              <Table className="align-middle roles-table cms-pages-table cms-testimonials-table">
                <thead>
                  <tr>
                    <th>SN NO.</th>
                    <th><button className="cms-sort-button" type="button" onClick={() => toggleSort("name")}>NAME {sortMark("name")}</button></th>
                    <th><button className="cms-sort-button" type="button" onClick={() => toggleSort("date")}>DATE {sortMark("date")}</button></th>
                    <th>SHORT DESCRIPTION</th>
                    <th><button className="cms-sort-button" type="button" onClick={() => toggleSort("rating")}>RATING {sortMark("rating")}</button></th>
                    <th><button className="cms-sort-button" type="button" onClick={() => toggleSort("status")}>STATUS {sortMark("status")}</button></th>
                    <th><button className="cms-sort-button" type="button" onClick={() => toggleSort("createdAt")}>CREATED {sortMark("createdAt")}</button></th>
                    <th><button className="cms-sort-button" type="button" onClick={() => toggleSort("updatedAt")}>UPDATED {sortMark("updatedAt")}</button></th>
                    <th className="cms-actions-heading">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr><td colSpan={9} className="text-center py-5"><Spinner size="sm" className="me-2" />Loading testimonials...</td></tr>
                  ) : null}
                  {!loading && error ? (
                    <tr><td colSpan={9} className="text-center py-5"><p className="text-danger mb-2">{error}</p><Button size="sm" variant="outline-primary" onClick={() => void load()}>Try again</Button></td></tr>
                  ) : null}
                  {!loading && !error && !testimonials.length ? (
                    <tr><td colSpan={9} className="text-center py-5">No testimonials found.</td></tr>
                  ) : null}
                  {!loading && !error && testimonials.map((item, index) => (
                    <tr key={item.id}>
                      <td>{(page - 1) * limit + index + 1}</td>
                      <td><strong>{item.name}</strong></td>
                      <td>{formatDate(item.date)}</td>
                      <td title={plainText(item.shortDescription)}>{descriptionPreview(item.shortDescription) || "—"}</td>
                      <td>{item.rating == null ? "—" : `${item.rating} / 5`}</td>
                      <td><span className={`cms-status cms-status-${item.status}`}>{statusLabels[item.status] ?? item.status}</span></td>
                      <td>{new Date(item.createdAt).toLocaleDateString()}</td>
                      <td>{item.updatedAt ? new Date(item.updatedAt).toLocaleDateString() : "—"}</td>
                      <td>
                        {can("edit", "testimonials") || can("delete", "testimonials") ? (
                          <RowActions label={item.name}>
                              {can("edit", "testimonials") ? (
                                <>
                                  <Dropdown.Item as={Link as any} href={`/testimonials/edit/${item.id}`}>Edit</Dropdown.Item>
                                  <Dropdown.Item onClick={() => void changeStatus(item, item.status === "active" ? "inactive" : "active")}>
                                    {item.status === "active" ? "Deactivate" : "Activate"}
                                  </Dropdown.Item>
                                </>
                              ) : null}
                              {can("delete", "testimonials") ? (
                                <>
                                  <Dropdown.Divider />
                                  <Dropdown.Item className="text-danger" onClick={() => void remove(item)}>Delete</Dropdown.Item>
                                </>
                              ) : null}
                            </RowActions>
                        ) : <span className="text-secondary">—</span>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </div>
          </div>

          {!loading && !error && total > 0 ? (
            <div className="cms-pagination">
              <span>Showing {Math.min((page - 1) * limit + 1, total)}–{Math.min(page * limit, total)} of {total}</span>
              <div className="cms-pagination-controls">
                <Form.Select aria-label="Rows per page" value={limit} onChange={(event) => { setLimit(Number(event.target.value)); setPage(1); }}>
                  <option value={10}>10</option><option value={25}>25</option><option value={50}>50</option>
                </Form.Select>
                <Button variant="outline-primary" disabled={page === 1} onClick={() => setPage(page - 1)}>Previous</Button>
                <span>{page} / {totalPages}</span>
                <Button variant="outline-primary" disabled={page >= totalPages} onClick={() => setPage(page + 1)}>Next</Button>
              </div>
            </div>
          ) : null}
        </Card.Body>
      </Card>
    </>
  );
}
