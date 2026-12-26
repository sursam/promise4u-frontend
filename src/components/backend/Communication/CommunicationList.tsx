"use client";

import RowActions from "@/components/backend/Tables/RowActions";
import { useCallback, useEffect, useState } from "react";
import { Button, Card, Col, Dropdown, Form, Modal, Row, Spinner, Table } from "react-bootstrap";
import { toast } from "react-toastify";
import Swal from "sweetalert2";
import { usePermissions } from "@/hooks/usePermissions";
import { communicationErrorMessage, deleteCommunication, getCommunication, listCommunications, updateCommunicationStatus } from "@/services/contact-communications";

type Status = "new" | "read" | "replied" | "closed";
type Communication = { id: string; uuid: string; name: string; email: string; phone?: string | null; subject: string; message: string; status: Status; createdAt: string; updatedAt: string };
const labels: Record<Status, string> = { new: "New", read: "Read", replied: "Replied", closed: "Closed" };

export default function CommunicationList({ showHeader = true }: { showHeader?: boolean }) {
  const { can } = usePermissions(); const [items, setItems] = useState<Communication[]>([]); const [selected, setSelected] = useState<Communication | null>(null);
  const [search, setSearch] = useState(""); const [status, setStatus] = useState(""); const [page, setPage] = useState(1); const [limit, setLimit] = useState(10); const [total, setTotal] = useState(0); const [pages, setPages] = useState(1); const [loading, setLoading] = useState(true); const [error, setError] = useState("");
  const load = useCallback(async () => { try { setLoading(true); setError(""); const result = await listCommunications({ page, limit, search: search.trim(), status, sortBy: "createdAt", sortOrder: "desc" }); setItems(result.communications); setTotal(result.total); setPages(Math.max(1, result.totalPages)); } catch (err) { const message = communicationErrorMessage(err, "Failed to load communications"); setError(message); toast.error(message); } finally { setLoading(false); } }, [page, limit, search, status]);
  useEffect(() => { const timer = window.setTimeout(() => void load(), 300); return () => window.clearTimeout(timer); }, [load]);
  const view = async (item: Communication) => { try { const detail = await getCommunication(item.id); setSelected(detail); if (item.status === "new") await load(); } catch (err) { toast.error(communicationErrorMessage(err, "Failed to load communication")); } };
  const changeStatus = async (item: Communication, next: Status) => { try { await updateCommunicationStatus(item.id, next); toast.success(`Communication marked as ${labels[next].toLowerCase()}`); if (selected?.id === item.id) setSelected({ ...selected, status: next }); await load(); } catch (err) { toast.error(communicationErrorMessage(err, "Failed to update status")); } };
  const remove = async (item: Communication) => { const result = await Swal.fire({ title: "Delete communication?", text: "This contact submission will be removed.", icon: "warning", showCancelButton: true, confirmButtonText: "Yes, delete", customClass: { confirmButton: "btn btn-danger px-4", cancelButton: "btn btn-light px-4 me-2" }, buttonsStyling: false, reverseButtons: true }); if (!result.isConfirmed) return; try { await deleteCommunication(item.id); setSelected(null); toast.success("Communication deleted successfully"); if (items.length === 1 && page > 1) setPage(page - 1); else await load(); } catch (err) { toast.error(communicationErrorMessage(err, "Failed to delete communication")); } };
  return <>
    {showHeader ? <div className="client-projects-header roles-page-header mb-4"><div><span className="client-projects-eyebrow">Contact / Communication</span><h4>Contact Messages</h4><p>Review and manage messages submitted through the public contact form.</p></div></div> : null}
    <Card className="bg-white border-0 mb-4 roles-list-card cms-pages-card"><Card.Body className="p-4">
      <Row className="g-3 align-items-end mb-4"><Col lg={3}><Form.Label>Status</Form.Label><Form.Select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}><option value="">All Statuses</option>{Object.entries(labels).map(([value, label]) => <option value={value} key={value}>{label}</option>)}</Form.Select></Col><Col lg={5}><Form.Label>Search Communications</Form.Label><Form.Control value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} placeholder="Search name, email, phone or subject" /></Col>{search || status ? <Col><Button variant="light" onClick={() => { setSearch(""); setStatus(""); setPage(1); }}>Reset</Button></Col> : null}</Row>
      <div className="table-responsive"><Table className="align-middle roles-table cms-pages-table"><thead><tr><th>SN NO.</th><th>NAME</th><th>EMAIL</th><th>PHONE</th><th>SUBJECT</th><th>STATUS</th><th>SUBMITTED</th><th className="cms-actions-heading">Actions</th></tr></thead><tbody>
        {loading ? <tr><td colSpan={8} className="text-center py-5"><Spinner size="sm" className="me-2" />Loading communications...</td></tr> : null}
        {!loading && error ? <tr><td colSpan={8} className="text-center py-5 text-danger">{error}</td></tr> : null}
        {!loading && !error && !items.length ? <tr><td colSpan={8} className="text-center py-5">No communications found.</td></tr> : null}
        {!loading && !error && items.map((item, index) => <tr key={item.id}><td>{(page - 1) * limit + index + 1}</td><td><strong>{item.name}</strong></td><td><a href={`mailto:${item.email}`}>{item.email}</a></td><td>{item.phone || "—"}</td><td>{item.subject}</td><td><span className={`cms-status cms-status-${item.status}`}>{labels[item.status]}</span></td><td>{new Date(item.createdAt).toLocaleString()}</td><td><RowActions label={item.name}>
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
      {!loading && total > 0 ? <div className="cms-pagination"><span>Showing {Math.min((page - 1) * limit + 1, total)}–{Math.min(page * limit, total)} of {total}</span><div className="cms-pagination-controls"><Form.Select value={limit} onChange={(e) => { setLimit(Number(e.target.value)); setPage(1); }}><option value={10}>10</option><option value={25}>25</option><option value={50}>50</option></Form.Select><Button variant="outline-primary" disabled={page === 1} onClick={() => setPage(page - 1)}>Previous</Button><span>{page} / {pages}</span><Button variant="outline-primary" disabled={page >= pages} onClick={() => setPage(page + 1)}>Next</Button></div></div> : null}
    </Card.Body></Card>
    <Modal show={Boolean(selected)} onHide={() => setSelected(null)} size="lg" centered><Modal.Header closeButton><Modal.Title>Communication Details</Modal.Title></Modal.Header>{selected ? <Modal.Body><dl className="rjh-communication-detail"><div><dt>Name</dt><dd>{selected.name}</dd></div><div><dt>Email</dt><dd><a href={`mailto:${selected.email}`}>{selected.email}</a></dd></div><div><dt>Phone</dt><dd>{selected.phone || "—"}</dd></div><div><dt>Subject</dt><dd>{selected.subject}</dd></div><div><dt>Status</dt><dd>{labels[selected.status]}</dd></div><div><dt>Submitted</dt><dd>{new Date(selected.createdAt).toLocaleString()}</dd></div><div><dt>Updated</dt><dd>{new Date(selected.updatedAt).toLocaleString()}</dd></div><div className="full"><dt>Message</dt><dd className="communication-message">{selected.message}</dd></div></dl></Modal.Body> : null}<Modal.Footer><Button variant="secondary" onClick={() => setSelected(null)}>Close</Button></Modal.Footer></Modal>
  </>;
}
