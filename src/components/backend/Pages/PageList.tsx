"use client";

import RowActions from "@/components/backend/Tables/RowActions";
import { adminMediaUrl as mediaUrl } from "@/utils/adminMediaUrl";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import { Button, Card, Col, Dropdown, Form, Row, Spinner, Table } from "react-bootstrap";
import { toast } from "react-toastify";
import Swal from "sweetalert2";
import Link from "@/navigation/Link";
import { usePermissions } from "@/hooks/usePermissions";
import { deletePage, getErrorMessage, listPages, updatePageStatus } from "@/services/pages";
import type { CmsPage, PageStatus } from "@/types/page";

const statusLabels: Record<PageStatus, string> = {
  draft: "Draft",
  published: "Published",
  unpublished: "Unpublished",
};



export default function PageList() {
  const { can } = usePermissions();
  const [pages, setPages] = useState<CmsPage[]>([]);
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
      const result = await listPages({ page, limit, search: search.trim(), status, sortBy, sortOrder });
      setPages(result.pages);
      setTotal(result.total);
      setTotalPages(Math.max(1, result.totalPages));
    } catch (requestError) {
      const message = getErrorMessage(requestError, "Failed to load pages");
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  }, [limit, page, search, sortBy, sortOrder, status]);

  const toggleSort = (field: string) => {
    setSortOrder((current) => sortBy === field && current === "asc" ? "desc" : "asc");
    setSortBy(field);
    setPage(1);
  };

  useEffect(() => {
    const timeout = window.setTimeout(() => void load(), 300);
    return () => window.clearTimeout(timeout);
  }, [load]);

  const changeStatus = async (item: CmsPage, nextStatus: PageStatus) => {
    try {
      await updatePageStatus(item.id, nextStatus);
      toast.success(`Page marked as ${statusLabels[nextStatus].toLowerCase()}`);
      await load();
    } catch (requestError) {
      toast.error(getErrorMessage(requestError, "Failed to update page status"));
    }
  };

  const remove = async (item: CmsPage) => {
    const result = await Swal.fire({
      title: "Delete page?",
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
      await deletePage(item.id);
      toast.success("Page deleted successfully");
      if (pages.length === 1 && page > 1) setPage(page - 1);
      else await load();
    } catch (requestError) {
      toast.error(getErrorMessage(requestError, "Failed to delete page"));
    }
  };

  return (
    <>
      <div className="client-projects-header roles-page-header mb-4">
        <div>
          <span className="client-projects-eyebrow">CMS / Content</span>
          <h4>Page Management</h4>
          <p>Create, publish, and maintain website pages.</p>
        </div>
        <div className="client-projects-actions">
          {can("add", "page-management") ? <Button as={Link as any} href="/cms/pages/add" className="btn-orange client-projects-add">
            <span className="material-symbols-outlined">add_circle</span> Add New Page
          </Button> : null}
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
                  <option value="published">Published</option>
                  <option value="draft">Draft</option>
                  <option value="unpublished">Unpublished</option>
                </Form.Select>
              </Col>
              <Col md={5}>
                <Form.Label>Search Pages</Form.Label>
                <Form.Control value={search} onChange={(event) => { setSearch(event.target.value); setPage(1); }} placeholder="Search by title or slug" />
              </Col>
              {(search || status) && (
                <Col md="auto"><Button variant="light" onClick={() => { setSearch(""); setStatus(""); setPage(1); }}>Reset</Button></Col>
              )}
            </Row>
          </div>

          <div className="default-table-area">
            <div className="table-responsive">
              <Table className="align-middle roles-table cms-pages-table">
                <thead><tr><th>S.NO.</th><th><button className="cms-sort-button" type="button" onClick={() => toggleSort("title")}>TITLE {sortBy === "title" ? (sortOrder === "asc" ? "↑" : "↓") : ""}</button></th><th><button className="cms-sort-button" type="button" onClick={() => toggleSort("slug")}>SLUG {sortBy === "slug" ? (sortOrder === "asc" ? "↑" : "↓") : ""}</button></th><th>FEATURE IMAGE</th><th><button className="cms-sort-button" type="button" onClick={() => toggleSort("status")}>STATUS {sortBy === "status" ? (sortOrder === "asc" ? "↑" : "↓") : ""}</button></th><th><button className="cms-sort-button" type="button" onClick={() => toggleSort("createdAt")}>CREATED {sortBy === "createdAt" ? (sortOrder === "asc" ? "↑" : "↓") : ""}</button></th><th><button className="cms-sort-button" type="button" onClick={() => toggleSort("updatedAt")}>UPDATED {sortBy === "updatedAt" ? (sortOrder === "asc" ? "↑" : "↓") : ""}</button></th><th className="cms-actions-heading">Actions</th></tr></thead>
                <tbody>
                  {loading ? <tr><td colSpan={8} className="text-center py-5"><Spinner size="sm" className="me-2" />Loading pages...</td></tr> : null}
                  {!loading && error ? <tr><td colSpan={8} className="text-center py-5"><p className="text-danger mb-2">{error}</p><Button size="sm" variant="outline-primary" onClick={() => void load()}>Try again</Button></td></tr> : null}
                  {!loading && !error && !pages.length ? <tr><td colSpan={8} className="text-center py-5">No pages found.</td></tr> : null}
                  {!loading && !error && pages.map((item, index) => (
                    <tr key={item.id}>
                      <td>{(page - 1) * limit + index + 1}</td><td><strong>{item.title}</strong></td><td><code>{item.slug === "/" ? "/" : `/${item.slug.replace(/^\/+/, "")}`}</code></td>
                      <td>{item.featureImage ? <Image src={mediaUrl(item.featureImage)} width={72} height={42} className="cms-page-thumbnail" alt={item.title} unoptimized /> : <span className="text-secondary">No image</span>}</td>
                      <td><span className={`cms-status cms-status-${item.status}`}>{statusLabels[item.status] ?? item.status}</span></td>
                      <td>{new Date(item.createdAt).toLocaleDateString()}</td><td>{item.updatedAt ? new Date(item.updatedAt).toLocaleDateString() : "—"}</td>
                      <td>{can("edit", "page-management") || can("delete", "page-management") ? <RowActions label={item.title}>
                        {can("edit", "page-management") ? <><Dropdown.Item as={Link as any} href={`/cms/pages/edit/${item.id}`}>Edit</Dropdown.Item>{item.status !== "published" ? <Dropdown.Item onClick={() => void changeStatus(item, "published")}>Publish</Dropdown.Item> : <Dropdown.Item onClick={() => void changeStatus(item, "unpublished")}>Unpublish</Dropdown.Item>}</> : null}
                        {can("delete", "page-management") ? <><Dropdown.Divider /><Dropdown.Item className="text-danger" onClick={() => void remove(item)}>Delete</Dropdown.Item></> : null}
                      </RowActions> : <span className="text-secondary">—</span>}</td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </div>
          </div>

          {!loading && !error && total > 0 ? <div className="cms-pagination"><span>Showing {Math.min((page - 1) * limit + 1, total)}–{Math.min(page * limit, total)} of {total}</span><div className="cms-pagination-controls"><Form.Select aria-label="Rows per page" value={limit} onChange={(event) => { setLimit(Number(event.target.value)); setPage(1); }}><option value={10}>10</option><option value={25}>25</option><option value={50}>50</option></Form.Select><Button variant="outline-primary" disabled={page === 1} onClick={() => setPage(page - 1)}>Previous</Button><span>{page} / {totalPages}</span><Button variant="outline-primary" disabled={page >= totalPages} onClick={() => setPage(page + 1)}>Next</Button></div></div> : null}
        </Card.Body>
      </Card>
    </>
  );
}
