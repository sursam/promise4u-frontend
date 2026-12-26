"use client";

import RowActions from "@/components/backend/Tables/RowActions";
import { useCallback, useEffect, useState } from "react";
import { Button, Card, Col, Dropdown, Form, Row, Spinner, Table } from "react-bootstrap";
import { toast } from "react-toastify";
import Swal from "sweetalert2";
import Link from "@/navigation/Link";
import { usePermissions } from "@/hooks/usePermissions";
import { getCustomFieldErrorMessage } from "@/services/custom-fields";
import {
  deleteCustomFieldGroup,
  listCustomFieldGroups,
  updateCustomFieldGroupStatus,
} from "@/services/custom-field-groups";
import type { CustomFieldGroup, CustomFieldStatus } from "@/types/custom-field";

export default function CustomFieldGroupList() {
  const { can } = usePermissions();
  const [items, setItems] = useState<CustomFieldGroup[]>([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      setLoading(true); setError("");
      const result = await listCustomFieldGroups({ page, limit, search: search.trim(), status });
      setItems(result.groups); setTotal(result.total); setTotalPages(Math.max(1, result.totalPages));
    } catch (requestError) {
      const message = getCustomFieldErrorMessage(requestError, "Failed to load custom field groups");
      setError(message); toast.error(message);
    } finally { setLoading(false); }
  }, [limit, page, search, status]);

  useEffect(() => { const timer = window.setTimeout(() => void load(), 300); return () => window.clearTimeout(timer); }, [load]);

  const changeStatus = async (item: CustomFieldGroup, next: CustomFieldStatus) => {
    try { await updateCustomFieldGroupStatus(item.id, next); toast.success(`Group marked as ${next}`); await load(); }
    catch (requestError) { toast.error(getCustomFieldErrorMessage(requestError, "Failed to update group status")); }
  };

  const remove = async (item: CustomFieldGroup) => {
    const result = await Swal.fire({
      title: "Delete custom field group?",
      text: `${item.name} will be removed.${item._count?.fields ? ` It contains ${item._count.fields} assigned field(s).` : ""}`,
      icon: "warning", showCancelButton: true, confirmButtonText: "Yes, delete", cancelButtonText: "Cancel",
      reverseButtons: true, buttonsStyling: false,
      customClass: { confirmButton: "btn btn-danger px-4", cancelButton: "btn btn-light px-4 me-2" },
    });
    if (!result.isConfirmed) return;
    try { await deleteCustomFieldGroup(item.id); toast.success("Custom field group deleted successfully"); await load(); }
    catch (requestError) { toast.error(getCustomFieldErrorMessage(requestError, "Failed to delete custom field group")); }
  };

  return <>
    <div className="client-projects-header roles-page-header mb-4"><div><span className="client-projects-eyebrow">Custom Field Management / Groups</span><h4>Custom Field Groups</h4><p>Create named field sections for each website page.</p></div><div className="client-projects-actions">{can("add", "custom-fields") ? <Button as={Link as any} href="/custom-field-groups/add" className="btn-orange client-projects-add"><span className="material-symbols-outlined">add_circle</span> Add New Group</Button> : null}</div></div>
    <Card className="bg-white border-0 mb-4 roles-list-card cms-pages-card"><Card.Body className="p-4">
      <div className="activity-filter-grid roles-filter cms-pages-filters"><Row className="g-3 align-items-end"><Col lg={3} md={5}><Form.Label>Status</Form.Label><Form.Select value={status} onChange={(event) => { setStatus(event.target.value); setPage(1); }}><option value="">All Statuses</option><option value="active">Active</option><option value="inactive">Inactive</option></Form.Select></Col><Col lg={5} md={7}><Form.Label>Search Groups</Form.Label><Form.Control value={search} onChange={(event) => { setSearch(event.target.value); setPage(1); }} placeholder="Search by group or page name" /></Col>{(search || status) ? <Col md="auto"><Button variant="light" onClick={() => { setSearch(""); setStatus(""); setPage(1); }}>Reset</Button></Col> : null}</Row></div>
      <div className="default-table-area"><div className="table-responsive"><Table className="align-middle roles-table cms-pages-table cms-field-groups-table"><thead><tr><th>SN NO.</th><th>PAGE</th><th>GROUP NAME</th><th>FIELDS</th><th>STATUS</th><th>SORT ORDER</th><th>UPDATED</th><th className="cms-actions-heading">Actions</th></tr></thead><tbody>
        {loading ? <tr><td colSpan={8} className="text-center py-5"><Spinner size="sm" className="me-2" />Loading custom field groups...</td></tr> : null}
        {!loading && error ? <tr><td colSpan={8} className="text-center py-5"><p className="text-danger">{error}</p><Button size="sm" onClick={() => void load()}>Try again</Button></td></tr> : null}
        {!loading && !error && !items.length ? <tr><td colSpan={8} className="text-center py-5">No custom field groups found.</td></tr> : null}
        {!loading && !error && items.map((item, index) => <tr key={item.id}><td>{(page - 1) * limit + index + 1}</td><td><strong>{item.page?.title || "Page unavailable"}</strong></td><td><strong>{item.name}</strong></td><td>{item._count?.fields || 0}</td><td><span className={`cms-status cms-status-${item.status}`}>{item.status === "active" ? "Active" : "Inactive"}</span></td><td>{item.sortOrder}</td><td>{item.updatedAt ? new Date(item.updatedAt).toLocaleDateString() : "—"}</td><td>{can("edit", "custom-fields") || can("delete", "custom-fields") ? <RowActions label={item.name}>{can("edit", "custom-fields") ? <><Dropdown.Item as={Link as any} href={`/custom-field-groups/edit/${item.id}`}>Edit</Dropdown.Item><Dropdown.Item onClick={() => void changeStatus(item, item.status === "active" ? "inactive" : "active")}>{item.status === "active" ? "Deactivate" : "Activate"}</Dropdown.Item></> : null}{can("delete", "custom-fields") ? <><Dropdown.Divider /><Dropdown.Item className="text-danger" onClick={() => void remove(item)}>Delete</Dropdown.Item></> : null}</RowActions> : "—"}</td></tr>)}
      </tbody></Table></div></div>
      {!loading && !error && total > 0 ? <div className="cms-pagination"><span>Showing {Math.min((page - 1) * limit + 1, total)}–{Math.min(page * limit, total)} of {total}</span><div className="cms-pagination-controls"><Form.Select value={limit} onChange={(event) => { setLimit(Number(event.target.value)); setPage(1); }}><option value={10}>10</option><option value={25}>25</option><option value={50}>50</option></Form.Select><Button variant="outline-primary" disabled={page === 1} onClick={() => setPage(page - 1)}>Previous</Button><span>{page} / {totalPages}</span><Button variant="outline-primary" disabled={page >= totalPages} onClick={() => setPage(page + 1)}>Next</Button></div></div> : null}
    </Card.Body></Card>
  </>;
}
