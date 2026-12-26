"use client";

import RowActions from "@/components/backend/Tables/RowActions";
import { useCallback, useEffect, useState } from "react";
import { Button, Card, Col, Dropdown, Form, Row, Spinner, Table } from "react-bootstrap";
import { toast } from "react-toastify";
import Swal from "sweetalert2";
import Link from "@/navigation/Link";
import { usePermissions } from "@/hooks/usePermissions";
import {
  deleteCustomField,
  getCustomFieldErrorMessage,
  listCustomFields,
  updateCustomFieldStatus,
} from "@/services/custom-fields";
import {
  customFieldTypeLabels,
  customFieldTypes,
  type CustomFieldDefinition,
  type CustomFieldStatus,
} from "@/types/custom-field";

export default function CustomFieldList() {
  const { can } = usePermissions();
  const [items, setItems] = useState<CustomFieldDefinition[]>([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [type, setType] = useState("");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [sortBy, setSortBy] = useState("sortOrder");
  const [sortOrderDirection, setSortOrderDirection] = useState<"asc" | "desc">("asc");
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      setLoading(true); setError("");
      const result = await listCustomFields({ page, limit, search: search.trim(), status, type, sortBy, sortOrderDirection });
      setItems(result.customFields); setTotal(result.total); setTotalPages(Math.max(1, result.totalPages));
    } catch (requestError) {
      const message = getCustomFieldErrorMessage(requestError, "Failed to load custom fields");
      setError(message); toast.error(message);
    } finally { setLoading(false); }
  }, [limit, page, search, sortBy, sortOrderDirection, status, type]);

  useEffect(() => { const timer = window.setTimeout(() => void load(), 300); return () => window.clearTimeout(timer); }, [load]);
  const toggleSort = (field: string) => { setSortOrderDirection((current) => sortBy === field && current === "asc" ? "desc" : "asc"); setSortBy(field); setPage(1); };
  const sortMark = (field: string) => sortBy === field ? (sortOrderDirection === "asc" ? "↑" : "↓") : "";

  const changeStatus = async (item: CustomFieldDefinition, next: CustomFieldStatus) => {
    try { await updateCustomFieldStatus(item.id, next); toast.success(`Custom field marked as ${next}`); await load(); }
    catch (requestError) { toast.error(getCustomFieldErrorMessage(requestError, "Failed to update status")); }
  };

  const remove = async (item: CustomFieldDefinition) => {
    const usage = item._count ? ` It is assigned to ${item._count.pages} page(s) and has ${item._count.values} saved value(s).` : "";
    const result = await Swal.fire({
      title: "Delete custom field?", text: `${item.label} will be removed.${usage}`,
      icon: "warning", showCancelButton: true, confirmButtonText: "Yes, delete", cancelButtonText: "Cancel",
      reverseButtons: true, buttonsStyling: false,
      customClass: { confirmButton: "btn btn-danger px-4", cancelButton: "btn btn-light px-4 me-2" },
    });
    if (!result.isConfirmed) return;
    try { await deleteCustomField(item.id); toast.success("Custom field deleted successfully"); await load(); }
    catch (requestError) { toast.error(getCustomFieldErrorMessage(requestError, "Failed to delete custom field")); }
  };

  return <>
    <div className="client-projects-header roles-page-header mb-4"><div><span className="client-projects-eyebrow">Custom Field Management / Custom Fields</span><h4>Custom Field Management</h4><p>Define reusable fields and assign them to website pages.</p></div><div className="client-projects-actions">{can("add", "custom-fields") ? <Button as={Link as any} href="/custom-fields/add" className="btn-orange client-projects-add"><span className="material-symbols-outlined">add_circle</span> Add New Field</Button> : null}</div></div>
    <Card className="bg-white border-0 mb-4 roles-list-card cms-pages-card"><Card.Body className="p-4">
      <div className="activity-filter-grid roles-filter cms-pages-filters"><Row className="g-3 align-items-end">
        <Col lg={3} md={6}><Form.Label>Field Type</Form.Label><Form.Select value={type} onChange={(event) => { setType(event.target.value); setPage(1); }}><option value="">All Types</option>{customFieldTypes.map((value) => <option key={value} value={value}>{customFieldTypeLabels[value]}</option>)}</Form.Select></Col>
        <Col lg={2} md={6}><Form.Label>Status</Form.Label><Form.Select value={status} onChange={(event) => { setStatus(event.target.value); setPage(1); }}><option value="">All Statuses</option><option value="active">Active</option><option value="inactive">Inactive</option></Form.Select></Col>
        <Col lg={4} md={8}><Form.Label>Search Fields</Form.Label><Form.Control value={search} onChange={(event) => { setSearch(event.target.value); setPage(1); }} placeholder="Search by label or name" /></Col>
        {(search || status || type) ? <Col md="auto"><Button variant="light" onClick={() => { setSearch(""); setStatus(""); setType(""); setPage(1); }}>Reset</Button></Col> : null}
      </Row></div>
      <div className="default-table-area"><div className="table-responsive"><Table className="align-middle roles-table cms-pages-table cms-custom-fields-table"><thead><tr>
        <th>SN NO.</th><th><button className="cms-sort-button" onClick={() => toggleSort("label")}>FIELD LABEL {sortMark("label")}</button></th><th><button className="cms-sort-button" onClick={() => toggleSort("name")}>FIELD NAME {sortMark("name")}</button></th><th>TYPE</th><th>REQUIRED</th><th>STATUS</th><th><button className="cms-sort-button" onClick={() => toggleSort("sortOrder")}>SORT ORDER {sortMark("sortOrder")}</button></th><th>CREATED</th><th>UPDATED</th><th className="cms-actions-heading">Actions</th>
      </tr></thead><tbody>
        {loading ? <tr><td colSpan={10} className="text-center py-5"><Spinner size="sm" className="me-2" />Loading custom fields...</td></tr> : null}
        {!loading && error ? <tr><td colSpan={10} className="text-center py-5"><p className="text-danger">{error}</p><Button size="sm" onClick={() => void load()}>Try again</Button></td></tr> : null}
        {!loading && !error && !items.length ? <tr><td colSpan={10} className="text-center py-5">No custom fields found.</td></tr> : null}
        {!loading && !error && items.map((item, index) => <tr key={item.id}>
          <td>{(page - 1) * limit + index + 1}</td><td><strong>{item.label}</strong></td><td><code>{item.name}</code></td><td>{customFieldTypeLabels[item.type]}</td><td>{item.isRequired ? "Yes" : "No"}</td><td><span className={`cms-status cms-status-${item.status}`}>{item.status === "active" ? "Active" : "Inactive"}</span></td><td>{item.sortOrder}</td><td>{new Date(item.createdAt).toLocaleDateString()}</td><td>{item.updatedAt ? new Date(item.updatedAt).toLocaleDateString() : "—"}</td>
          <td>{can("edit", "custom-fields") || can("delete", "custom-fields") ? <RowActions label={item.label}>{can("edit", "custom-fields") ? <><Dropdown.Item as={Link as any} href={`/custom-fields/edit/${item.id}`}>Edit</Dropdown.Item><Dropdown.Item onClick={() => void changeStatus(item, item.status === "active" ? "inactive" : "active")}>{item.status === "active" ? "Deactivate" : "Activate"}</Dropdown.Item></> : null}{can("delete", "custom-fields") ? <><Dropdown.Divider /><Dropdown.Item className="text-danger" onClick={() => void remove(item)}>Delete</Dropdown.Item></> : null}</RowActions> : "—"}</td>
        </tr>)}
      </tbody></Table></div></div>
      {!loading && !error && total > 0 ? <div className="cms-pagination"><span>Showing {Math.min((page - 1) * limit + 1, total)}–{Math.min(page * limit, total)} of {total}</span><div className="cms-pagination-controls"><Form.Select value={limit} onChange={(event) => { setLimit(Number(event.target.value)); setPage(1); }}><option value={10}>10</option><option value={25}>25</option><option value={50}>50</option></Form.Select><Button variant="outline-primary" disabled={page === 1} onClick={() => setPage(page - 1)}>Previous</Button><span>{page} / {totalPages}</span><Button variant="outline-primary" disabled={page >= totalPages} onClick={() => setPage(page + 1)}>Next</Button></div></div> : null}
    </Card.Body></Card>
  </>;
}
