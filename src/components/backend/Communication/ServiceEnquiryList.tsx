"use client";

import RowActions from "@/components/backend/Tables/RowActions";
import { useCallback, useEffect, useState } from "react";
import { Button, Card, Col, Dropdown, Form, Modal, Row, Spinner, Table } from "react-bootstrap";
import { toast } from "react-toastify";
import Swal from "sweetalert2";
import { usePermissions } from "@/hooks/usePermissions";
import { communicationErrorMessage, deleteServiceEnquiry, getServiceEnquiry, listServiceEnquiries, updateServiceEnquiryStatus } from "@/services/contact-communications";

type Status = "new" | "read" | "replied" | "closed";
type ServiceEnquiry = { id: string; uuid: string; name: string; email: string; phone: string; serviceTitle: string; serviceSlug: string; message: string; status: Status; createdAt: string; updatedAt: string };
const labels: Record<Status, string> = { new: "New", read: "Read", replied: "Replied", closed: "Closed" };
const decodeHtmlEntities = (value: string) => {
  const named: Record<string, string> = { amp: "&", apos: "'", gt: ">", lt: "<", nbsp: " ", quot: '"' };
  return value.replace(/&(#(?:x[\da-f]+|\d+)|amp|apos|gt|lt|nbsp|quot);/gi, (match, entity: string) => {
    if (!entity.startsWith("#")) return named[entity.toLowerCase()] ?? match;
    const hexadecimal = entity[1]?.toLowerCase() === "x";
    const codePoint = Number.parseInt(entity.slice(hexadecimal ? 2 : 1), hexadecimal ? 16 : 10);
    return Number.isFinite(codePoint) && codePoint >= 0 && codePoint <= 0x10ffff ? String.fromCodePoint(codePoint) : match;
  });
};

export default function ServiceEnquiryList() {
  const { can } = usePermissions();
  const [items, setItems] = useState<ServiceEnquiry[]>([]); const [selected, setSelected] = useState<ServiceEnquiry | null>(null);
  const [search, setSearch] = useState(""); const [status, setStatus] = useState(""); const [page, setPage] = useState(1); const [limit, setLimit] = useState(10); const [total, setTotal] = useState(0); const [pages, setPages] = useState(1); const [loading, setLoading] = useState(true); const [error, setError] = useState("");
  const load = useCallback(async () => { try { setLoading(true); setError(""); const result = await listServiceEnquiries({ page, limit, search: search.trim(), status, sortBy: "createdAt", sortOrder: "desc" }); setItems(result.enquiries); setTotal(result.total); setPages(Math.max(1, result.totalPages)); } catch (err) { const message = communicationErrorMessage(err, "Failed to load service enquiries"); setError(message); toast.error(message); } finally { setLoading(false); } }, [page, limit, search, status]);
  useEffect(() => { const timer = window.setTimeout(() => void load(), 300); return () => window.clearTimeout(timer); }, [load]);
  const view = async (item: ServiceEnquiry) => { try { const detail = await getServiceEnquiry(item.id); setSelected(detail); if (item.status === "new") await load(); } catch (err) { toast.error(communicationErrorMessage(err, "Failed to load service enquiry")); } };
  const changeStatus = async (item: ServiceEnquiry, next: Status) => { try { await updateServiceEnquiryStatus(item.id, next); toast.success(`Service enquiry marked as ${labels[next].toLowerCase()}`); if (selected?.id === item.id) setSelected({ ...selected, status: next }); await load(); } catch (err) { toast.error(communicationErrorMessage(err, "Failed to update service enquiry")); } };
  const remove = async (item: ServiceEnquiry) => { const result = await Swal.fire({ title: "Delete service enquiry?", text: "This service enquiry will be removed.", icon: "warning", showCancelButton: true, confirmButtonText: "Yes, delete", customClass: { confirmButton: "btn btn-danger px-4", cancelButton: "btn btn-light px-4 me-2" }, buttonsStyling: false, reverseButtons: true }); if (!result.isConfirmed) return; try { await deleteServiceEnquiry(item.id); setSelected(null); toast.success("Service enquiry deleted successfully"); if (items.length === 1 && page > 1) setPage(page - 1); else await load(); } catch (err) { toast.error(communicationErrorMessage(err, "Failed to delete service enquiry")); } };

  return <>
    <Card className="bg-white border-0 mb-4 roles-list-card cms-pages-card"><Card.Body className="p-4">
      <Row className="g-3 align-items-end mb-4"><Col lg={3}><Form.Label>Status</Form.Label><Form.Select value={status} onChange={(event) => { setStatus(event.target.value); setPage(1); }}><option value="">All Statuses</option>{Object.entries(labels).map(([value, label]) => <option value={value} key={value}>{label}</option>)}</Form.Select></Col><Col lg={5}><Form.Label>Search Service Enquiries</Form.Label><Form.Control value={search} onChange={(event) => { setSearch(event.target.value); setPage(1); }} placeholder="Search name, email, phone or service" /></Col>{search || status ? <Col><Button variant="light" onClick={() => { setSearch(""); setStatus(""); setPage(1); }}>Reset</Button></Col> : null}</Row>
      <div className="table-responsive"><Table className="align-middle roles-table cms-pages-table"><thead><tr><th>SN NO.</th><th>NAME</th><th>EMAIL</th><th>PHONE</th><th>SERVICE</th><th>STATUS</th><th>SUBMITTED</th><th className="cms-actions-heading">Actions</th></tr></thead><tbody>
        {loading ? <tr><td colSpan={8} className="text-center py-5"><Spinner size="sm" className="me-2" />Loading service enquiries...</td></tr> : null}
        {!loading && error ? <tr><td colSpan={8} className="text-center py-5 text-danger">{error}</td></tr> : null}
        {!loading && !error && !items.length ? <tr><td colSpan={8} className="text-center py-5">No service enquiries found.</td></tr> : null}
        {!loading && !error && items.map((item, index) => <tr key={item.id}><td>{(page - 1) * limit + index + 1}</td><td><strong>{item.name}</strong></td><td><a href={`mailto:${item.email}`}>{item.email}</a></td><td>{item.phone}</td><td><strong>{decodeHtmlEntities(item.serviceTitle)}</strong><div className="sub-text">{item.serviceSlug}</div></td><td><span className={`cms-status cms-status-${item.status}`}>{labels[item.status]}</span></td><td>{new Date(item.createdAt).toLocaleString()}</td><td><RowActions label={item.name}>
          <Dropdown.Item as="button" onClick={() => void view(item)}>View</Dropdown.Item>
          {can("edit", "communication") && <>
            <Dropdown.Divider />
            <Dropdown.Header>Change status</Dropdown.Header>
            {(Object.keys(labels) as Status[]).map(next => (
              <Dropdown.Item as="button" key={next} disabled={item.status === next} onClick={() => void changeStatus(item, next)}>{labels[next]}</Dropdown.Item>
            ))}
          </>}
          {can("delete", "communication") && <>
            <Dropdown.Divider />
            <Dropdown.Item as="button" className="text-danger" onClick={() => void remove(item)}>Delete</Dropdown.Item>
          </>}
        </RowActions></td></tr>)}
      </tbody></Table></div>
      {!loading && total > 0 ? <div className="cms-pagination"><span>Showing {Math.min((page - 1) * limit + 1, total)}–{Math.min(page * limit, total)} of {total}</span><div className="cms-pagination-controls"><Form.Select value={limit} onChange={(event) => { setLimit(Number(event.target.value)); setPage(1); }}><option value={10}>10</option><option value={25}>25</option><option value={50}>50</option></Form.Select><Button variant="outline-primary" disabled={page === 1} onClick={() => setPage(page - 1)}>Previous</Button><span>{page} / {pages}</span><Button variant="outline-primary" disabled={page >= pages} onClick={() => setPage(page + 1)}>Next</Button></div></div> : null}
    </Card.Body></Card>
    <Modal show={Boolean(selected)} onHide={() => setSelected(null)} size="lg" centered><Modal.Header closeButton><Modal.Title>Service Enquiry Details</Modal.Title></Modal.Header>{selected ? <Modal.Body><dl className="rjh-communication-detail"><div><dt>Name</dt><dd>{selected.name}</dd></div><div><dt>Email</dt><dd><a href={`mailto:${selected.email}`}>{selected.email}</a></dd></div><div><dt>Phone</dt><dd>{selected.phone}</dd></div><div><dt>Service</dt><dd>{decodeHtmlEntities(selected.serviceTitle)}</dd></div><div><dt>Service Slug</dt><dd>{selected.serviceSlug}</dd></div><div><dt>Status</dt><dd>{labels[selected.status]}</dd></div><div><dt>Submitted</dt><dd>{new Date(selected.createdAt).toLocaleString()}</dd></div><div><dt>Updated</dt><dd>{new Date(selected.updatedAt).toLocaleString()}</dd></div><div className="full"><dt>Message</dt><dd className="communication-message">{selected.message}</dd></div></dl></Modal.Body> : null}<Modal.Footer><Button variant="secondary" onClick={() => setSelected(null)}>Close</Button></Modal.Footer></Modal>
  </>;
}
