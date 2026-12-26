"use client";

import RowActions from "@/components/backend/Tables/RowActions";
import { useCallback, useEffect, useState } from "react";
import { Button, Card, Col, Dropdown, Form, Row, Spinner, Table } from "react-bootstrap";
import { toast } from "react-toastify";
import Swal from "sweetalert2";
import Link from "@/navigation/Link";
import { usePermissions } from "@/hooks/usePermissions";
import {
  deleteService,
  getServiceErrorMessage,
  listServices,
  updateServiceStatus,
} from "@/services/services";
import type { CmsService, ServiceStatus } from "@/types/service";

const statusLabels: Record<ServiceStatus, string> = {
  active: "Active",
  inactive: "Inactive",
};

export default function ServiceList() {
  const { can } = usePermissions();
  const [services, setServices] = useState<CmsService[]>([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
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
      const result = await listServices({ page, limit, search: search.trim(), status, sortBy, sortOrder });
      setServices(result.services);
      setTotal(result.total);
      setTotalPages(Math.max(1, result.totalPages));
    } catch (requestError) {
      const message = getServiceErrorMessage(requestError, "Failed to load services");
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  }, [limit, page, search, sortBy, sortOrder, status]);

  useEffect(() => {
    const timeout = window.setTimeout(() => void load(), 300);
    return () => window.clearTimeout(timeout);
  }, [load]);

  const toggleSort = (field: string) => {
    setSortOrder((current) => sortBy === field && current === "asc" ? "desc" : "asc");
    setSortBy(field);
    setPage(1);
  };

  const sortMark = (field: string) => sortBy === field ? (sortOrder === "asc" ? "↑" : "↓") : "";

  const changeStatus = async (item: CmsService, nextStatus: ServiceStatus) => {
    try {
      await updateServiceStatus(item.id, nextStatus);
      toast.success(`Service marked as ${statusLabels[nextStatus].toLowerCase()}`);
      await load();
    } catch (requestError) {
      toast.error(getServiceErrorMessage(requestError, "Failed to update service status"));
    }
  };

  const remove = async (item: CmsService) => {
    const result = await Swal.fire({
      title: "Delete service?",
      text: `${item.title} will be removed.`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Yes, delete",
      cancelButtonText: "Cancel",
      reverseButtons: true,
      customClass: { confirmButton: "btn btn-danger px-4", cancelButton: "btn btn-light px-4 me-2" },
      buttonsStyling: false,
    });
    if (!result.isConfirmed) return;

    try {
      await deleteService(item.id);
      toast.success("Service deleted successfully");
      if (services.length === 1 && page > 1) setPage(page - 1);
      else await load();
    } catch (requestError) {
      toast.error(getServiceErrorMessage(requestError, "Failed to delete service"));
    }
  };

  return (
    <>
      <div className="client-projects-header roles-page-header mb-4">
        <div>
          <span className="client-projects-eyebrow">Service Management / Services</span>
          <h4>Service Management</h4>
          <p>Create, publish, and maintain website services.</p>
        </div>
        <div className="client-projects-actions">
          {can("add", "services") ? (
            <Button as={Link as any} href="/services/add" className="btn-orange client-projects-add">
              <span className="material-symbols-outlined">add_circle</span> Add New Service
            </Button>
          ) : null}
        </div>
      </div>

      <Card className="bg-white border-0 mb-4 roles-list-card cms-pages-card">
        <Card.Body className="p-4">
          <div className="activity-filter-grid roles-filter cms-pages-filters">
            <Row className="g-3 align-items-end">
              <Col md={3}>
                <Form.Label>Filter by Status</Form.Label>
                <Form.Select value={status} onChange={(event) => { setStatus(event.target.value); setPage(1); }}>
                  <option value="">All Statuses</option>
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </Form.Select>
              </Col>
              <Col md={5}>
                <Form.Label>Search Services</Form.Label>
                <Form.Control value={search} onChange={(event) => { setSearch(event.target.value); setPage(1); }} placeholder="Search by title or slug" />
              </Col>
              {(search || status) ? (
                <Col md="auto"><Button variant="light" onClick={() => { setSearch(""); setStatus(""); setPage(1); }}>Reset</Button></Col>
              ) : null}
            </Row>
          </div>

          <div className="default-table-area">
            <div className="table-responsive">
              <Table className="align-middle roles-table cms-pages-table cms-services-table">
                <thead>
                  <tr>
                    <th>SN NO.</th>
                    <th><button className="cms-sort-button" type="button" onClick={() => toggleSort("title")}>TITLE {sortMark("title")}</button></th>
                    <th><button className="cms-sort-button" type="button" onClick={() => toggleSort("slug")}>SLUG {sortMark("slug")}</button></th>
                    <th><button className="cms-sort-button" type="button" onClick={() => toggleSort("showHome")}>SHOW ON HOME {sortMark("showHome")}</button></th>
                    <th><button className="cms-sort-button" type="button" onClick={() => toggleSort("status")}>STATUS {sortMark("status")}</button></th>
                    <th><button className="cms-sort-button" type="button" onClick={() => toggleSort("createdAt")}>CREATED {sortMark("createdAt")}</button></th>
                    <th><button className="cms-sort-button" type="button" onClick={() => toggleSort("updatedAt")}>UPDATED {sortMark("updatedAt")}</button></th>
                    <th className="cms-actions-heading">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr><td colSpan={8} className="text-center py-5"><Spinner size="sm" className="me-2" />Loading services...</td></tr>
                  ) : null}
                  {!loading && error ? (
                    <tr><td colSpan={8} className="text-center py-5"><p className="text-danger mb-2">{error}</p><Button size="sm" variant="outline-primary" onClick={() => void load()}>Try again</Button></td></tr>
                  ) : null}
                  {!loading && !error && !services.length ? (
                    <tr><td colSpan={8} className="text-center py-5">No services found.</td></tr>
                  ) : null}
                  {!loading && !error && services.map((item, index) => (
                    <tr key={item.id}>
                      <td>{(page - 1) * limit + index + 1}</td>
                      <td><strong>{item.title}</strong></td>
                      <td><code>/{item.slug.replace(/^\/+/, "")}</code></td>
                      <td>
                        <span className={`cms-status ${item.showHome ? "cms-status-active" : "cms-status-inactive"}`}>
                          {item.showHome ? "Yes" : "No"}
                        </span>
                      </td>
                      <td>
                        <span className={`cms-status cms-status-${item.status}`}>
                          {statusLabels[item.status] ?? item.status}
                        </span>
                      </td>
                      <td>{new Date(item.createdAt).toLocaleDateString()}</td>
                      <td>{item.updatedAt ? new Date(item.updatedAt).toLocaleDateString() : "—"}</td>
                      <td>
                        {can("edit", "services") || can("delete", "services") ? (
                          <RowActions label={item.title}>
                              {can("edit", "services") ? (
                                <>
                                  <Dropdown.Item as={Link as any} href={`/services/edit/${item.id}`}>Edit</Dropdown.Item>
                                  <Dropdown.Item onClick={() => void changeStatus(item, item.status === "active" ? "inactive" : "active")}>
                                    {item.status === "active" ? "Deactivate" : "Activate"}
                                  </Dropdown.Item>
                                </>
                              ) : null}
                              {can("delete", "services") ? (
                                <>
                                  <Dropdown.Divider />
                                  <Dropdown.Item className="text-danger" onClick={() => void remove(item)}>Delete</Dropdown.Item>
                                </>
                              ) : null}
                            </RowActions>
                        ) : (
                          <span className="text-secondary">—</span>
                        )}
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
                  <option value={10}>10</option>
                  <option value={25}>25</option>
                  <option value={50}>50</option>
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
