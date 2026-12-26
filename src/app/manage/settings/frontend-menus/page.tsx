"use client";

import Form from "@/components/backend/Forms/ValidatedForm";
import RowActions from "@/components/backend/Tables/RowActions";
import { usePermissions } from "@/hooks/usePermissions";
import {
  clearPublicFrontendMenuCache,
  createFrontendMenu,
  deleteFrontendMenu,
  frontendMenuError,
  listFrontendMenuPages,
  listFrontendMenus,
  reorderFrontendMenus,
  updateFrontendMenu,
  updateFrontendMenuStatus,
} from "@/services/frontend-menus";
import type { FrontendMenuInput, FrontendMenuItem, FrontendMenuPage } from "@/types/frontend-menu";
import { useSession } from "next-auth/react";
import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import { Alert, Badge, Button, Dropdown, Modal, Spinner, Table } from "react-bootstrap";
import { ArrowDown, ArrowUp, Eye, GripVertical, Pencil, Plus, RefreshCw, Save, Trash2 } from "lucide-react";
import Select from "react-select";
import Swal from "sweetalert2";
import "sweetalert2/dist/sweetalert2.min.css";
import { toast } from "react-toastify";

type MenuForm = FrontendMenuInput & { id?: string };
type FlatMenu = FrontendMenuItem & { depth: number };

const emptyForm = (menus: FrontendMenuItem[]): MenuForm => ({
  title: "", type: "page", pageId: null, url: null, parentId: null, target: "self",
  sortOrder: menus.filter((menu) => !menu.parentId).length, status: "active",
});

const toForm = (menu: FrontendMenuItem): MenuForm => ({
  id: menu.id, title: menu.title, type: menu.type, pageId: menu.pageId, url: menu.url,
  parentId: menu.parentId, target: menu.target, sortOrder: menu.sortOrder, status: menu.status,
});

const sorted = (menus: FrontendMenuItem[]) => [...menus].sort((a, b) => a.sortOrder - b.sortOrder || a.title.localeCompare(b.title));

function flattenTree(menus: FrontendMenuItem[]): FlatMenu[] {
  const children = new Map<string | null, FrontendMenuItem[]>();
  for (const menu of menus) children.set(menu.parentId, [...(children.get(menu.parentId) || []), menu]);
  children.forEach((items, key) => children.set(key, sorted(items)));
  const result: FlatMenu[] = [];
  const visited = new Set<string>();
  const visit = (parentId: string | null, depth: number) => {
    for (const menu of children.get(parentId) || []) {
      if (visited.has(menu.id)) continue;
      visited.add(menu.id);
      result.push({ ...menu, depth });
      visit(menu.id, depth + 1);
    }
  };
  visit(null, 0);
  for (const menu of sorted(menus)) if (!visited.has(menu.id)) result.push({ ...menu, depth: 0 });
  return result;
}

export default function FrontendMenuManagement() {
  const { status: sessionStatus } = useSession();
  const { can } = usePermissions();
  const canView = can("view", "frontend-menu-management");
  const [menus, setMenus] = useState<FrontendMenuItem[]>([]);
  const [pages, setPages] = useState<FrontendMenuPage[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [formError, setFormError] = useState("");
  const [search, setSearch] = useState("");
  const [form, setForm] = useState<MenuForm | null>(null);
  const [preview, setPreview] = useState(false);
  const [orderDirty, setOrderDirty] = useState(false);
  const [draggedId, setDraggedId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [menuItems, pageItems] = await Promise.all([listFrontendMenus(), listFrontendMenuPages()]);
      setMenus(menuItems);
      setPages(pageItems);
      setOrderDirty(false);
    } catch (requestError) {
      setError(frontendMenuError(requestError, "Unable to load frontend menus"));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (sessionStatus === "authenticated" && canView) void load();
  }, [sessionStatus, canView, load]);

  const flatMenus = useMemo(() => flattenTree(menus), [menus]);
  const filteredMenus = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return flatMenus;
    return flatMenus.filter((menu) =>
      [menu.title, menu.type, menu.parent?.title, menu.resolvedUrl].some((value) => value?.toLowerCase().includes(query)),
    );
  }, [flatMenus, search]);

  const pageOptions = pages.map((page) => ({
    value: page.id,
    label: `${page.title} (${page.url})${page.status !== "published" ? ` — ${page.status}` : ""}`,
  }));
  const selectedPage = form?.pageId ? pageOptions.find((option) => option.value === form.pageId) || null : null;
  const editedMenuHasChildren = form?.id ? menus.some((menu) => menu.parentId === form.id) : false;
  const parentOptions = sorted(menus.filter((menu) => !menu.parentId && menu.id !== form?.id && !editedMenuHasChildren)).map((menu) => ({ value: menu.id, label: menu.title }));

  const openForm = (menu?: FrontendMenuItem) => {
    setForm(menu ? toForm(menu) : emptyForm(menus));
    setFormError("");
  };

  const validateForm = (value: MenuForm) => {
    if (!value.title.trim()) return "Title is required.";
    if (value.type === "page" && !value.pageId) return "Please select a page.";
    if (value.type === "custom_url" && !/^(?:https?:\/\/\S+|\/(?!\/)\S*|#\S*)$/i.test(value.url?.trim() || "")) {
      return "Enter an http(s) URL, an internal path beginning with /, or an anchor beginning with #.";
    }
    return "";
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!form || saving) return;
    const validationError = validateForm(form);
    if (validationError) return setFormError(validationError);
    setSaving(true);
    setFormError("");
    const payload: FrontendMenuInput = {
      ...form,
      title: form.title.trim(),
      pageId: form.type === "page" ? form.pageId : null,
      url: form.type === "custom_url" ? form.url?.trim() || null : null,
    };
    try {
      if (form.id) await updateFrontendMenu(form.id, payload);
      else await createFrontendMenu(payload);
      clearPublicFrontendMenuCache();
      const wasEditing = Boolean(form.id);
      setForm(null);
      toast.success(`Menu item ${wasEditing ? "updated" : "created"} successfully`);
      await load();
    } catch (requestError) {
      setFormError(frontendMenuError(requestError));
    } finally {
      setSaving(false);
    }
  };

  const toggleStatus = async (menu: FrontendMenuItem) => {
    if (saving) return;
    setSaving(true);
    setError("");
    const nextStatus = menu.status === "active" ? "inactive" : "active";
    try {
      await updateFrontendMenuStatus(menu.id, nextStatus);
      setMenus((current) => current.map((item) => item.id === menu.id ? { ...item, status: nextStatus } : item));
      clearPublicFrontendMenuCache();
      toast.success(`Menu item ${nextStatus === "active" ? "enabled" : "disabled"}`);
    } catch (requestError) {
      setError(frontendMenuError(requestError));
    } finally {
      setSaving(false);
    }
  };

  const remove = async (menu: FrontendMenuItem) => {
    const childWarning = menu.childCount > 0
      ? "This menu item contains child menu items. Please move or delete the child items before deleting this menu item."
      : `${menu.title} will be removed from the website navigation.`;
    const result = await Swal.fire({
      title: menu.childCount > 0 ? "Cannot delete parent menu" : "Delete menu item?",
      text: childWarning,
      icon: menu.childCount > 0 ? "info" : "warning",
      showCancelButton: menu.childCount === 0,
      confirmButtonText: menu.childCount > 0 ? "OK" : "Yes, delete",
      cancelButtonText: "Cancel",
      reverseButtons: true,
      customClass: { confirmButton: `btn ${menu.childCount > 0 ? "btn-primary" : "btn-danger"} px-4`, cancelButton: "btn btn-light px-4 me-2" },
      buttonsStyling: false,
    });
    if (!result.isConfirmed || menu.childCount > 0) return;
    setSaving(true);
    try {
      await deleteFrontendMenu(menu.id);
      clearPublicFrontendMenuCache();
      toast.success("Menu item deleted successfully");
      await load();
    } catch (requestError) {
      setError(frontendMenuError(requestError));
    } finally {
      setSaving(false);
    }
  };

  const moveRelative = (sourceId: string, targetId: string) => {
    if (sourceId === targetId) return;
    const source = menus.find((menu) => menu.id === sourceId);
    const target = menus.find((menu) => menu.id === targetId);
    if (!source || !target || source.parentId !== target.parentId) {
      toast.info("Drag items within the same menu level. Use Edit to change the parent menu.");
      return;
    }
    const siblings = sorted(menus.filter((menu) => menu.parentId === source.parentId));
    const from = siblings.findIndex((menu) => menu.id === sourceId);
    const to = siblings.findIndex((menu) => menu.id === targetId);
    const reordered = [...siblings];
    const [moved] = reordered.splice(from, 1);
    reordered.splice(to, 0, moved);
    const order = new Map(reordered.map((menu, index) => [menu.id, index]));
    setMenus((current) => current.map((menu) => order.has(menu.id) ? { ...menu, sortOrder: order.get(menu.id)! } : menu));
    setOrderDirty(true);
  };

  const moveBy = (menu: FrontendMenuItem, direction: -1 | 1) => {
    const siblings = sorted(menus.filter((item) => item.parentId === menu.parentId));
    const index = siblings.findIndex((item) => item.id === menu.id);
    const target = siblings[index + direction];
    if (target) moveRelative(menu.id, target.id);
  };

  const saveOrder = async () => {
    if (!orderDirty || saving) return;
    setSaving(true);
    setError("");
    try {
      await reorderFrontendMenus(menus.map(({ id, parentId, sortOrder }) => ({ id, parentId, sortOrder })));
      clearPublicFrontendMenuCache();
      setOrderDirty(false);
      toast.success("Menu order saved successfully");
    } catch (requestError) {
      setError(frontendMenuError(requestError));
    } finally {
      setSaving(false);
    }
  };

  if (sessionStatus === "loading") return <div role="status" className="p-4"><Spinner size="sm" /> Loading...</div>;
  if (!canView) return <Alert variant="warning">You do not have permission to view menu management.</Alert>;

  return <>
    <div className="client-projects-header roles-page-header mb-4">
      <div><span className="client-projects-eyebrow">Settings</span><h4>Frontend Menu Management</h4></div>
      <div className="client-projects-actions d-flex flex-wrap gap-2">
        <Button variant="outline-secondary" onClick={() => setPreview(true)} disabled={loading}><Eye size={17} className="me-1" />Preview</Button>
        {can("edit", "frontend-menu-management") && <Button variant="outline-primary" onClick={() => void saveOrder()} disabled={!orderDirty || saving}><Save size={17} className="me-1" />Save Order</Button>}
        <Button variant="outline-secondary" onClick={() => void load()} disabled={loading || saving} aria-label="Refresh menus"><RefreshCw size={17} /></Button>
        {can("add", "frontend-menu-management") && <Button className="btn-orange d-inline-flex align-items-center gap-2" onClick={() => openForm()}><Plus size={17} />Add Menu Item</Button>}
      </div>
    </div>

    <section className="bg-white p-3 p-md-4 mb-4" aria-label="Frontend menu list">
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 mb-3">
        <Form.Control type="search" placeholder="Search menu items" aria-label="Search menu items" value={search} onChange={(event) => setSearch(event.target.value)} style={{ maxWidth: 360 }} />
        <small className="text-secondary"><GripVertical size={15} /> Drag within the same level, then save the order.</small>
      </div>
      {orderDirty && <Alert variant="warning" className="py-2">The menu order has unsaved changes. Preview it, then select Save Order.</Alert>}
      {error && <Alert variant="danger">{error}</Alert>}
      {loading ? <div role="status" className="py-5 text-center"><Spinner size="sm" className="me-2" />Loading menu items...</div> : (
        <div className="default-table-area"><div className="table-responsive">
          <Table className="align-middle users-table frontend-menu-table">
            <thead><tr><th>MENU ITEM</th><th>TYPE</th><th>PARENT</th><th>URL / PAGE</th><th>ORDER</th><th>STATUS</th><th className="cms-actions-heading">Actions</th></tr></thead>
            <tbody>
              {filteredMenus.map((menu) => {
                const siblings = sorted(menus.filter((item) => item.parentId === menu.parentId));
                const position = siblings.findIndex((item) => item.id === menu.id);
                return <tr key={menu.id} draggable={can("edit", "frontend-menu-management") && !search}
                  onDragStart={() => setDraggedId(menu.id)} onDragEnd={() => setDraggedId(null)}
                  onDragOver={(event) => event.preventDefault()}
                  onDrop={() => { if (draggedId) moveRelative(draggedId, menu.id); setDraggedId(null); }}
                  className={draggedId === menu.id ? "opacity-50" : ""}>
                  <td><div className="d-flex align-items-center" style={{ paddingLeft: menu.depth * 28 }}><GripVertical size={17} className="text-secondary me-2 flex-shrink-0" /><span>{menu.depth > 0 ? "↳ " : ""}<strong>{menu.title}</strong>{menu.childCount > 0 && <Badge bg="light" text="dark" className="ms-2">{menu.childCount} child{menu.childCount === 1 ? "" : "ren"}</Badge>}</span></div></td>
                  <td>{menu.type === "page" ? "Page" : "Custom URL"}</td>
                  <td>{menu.parent?.title || "—"}</td>
                  <td className="text-break"><span>{menu.page?.title || menu.resolvedUrl || "—"}</span><small className="d-block text-secondary">{menu.resolvedUrl}</small></td>
                  <td><div className="d-flex align-items-center gap-1"><span className="me-1">{menu.sortOrder + 1}</span>{can("edit", "frontend-menu-management") && <><Button size="sm" variant="link" className="p-0" disabled={position <= 0 || !!search} onClick={() => moveBy(menu, -1)} aria-label={`Move ${menu.title} up`}><ArrowUp size={15} /></Button><Button size="sm" variant="link" className="p-0" disabled={position === siblings.length - 1 || !!search} onClick={() => moveBy(menu, 1)} aria-label={`Move ${menu.title} down`}><ArrowDown size={15} /></Button></>}</div></td>
                  <td><Button variant="link" className="p-0 text-decoration-none" disabled={!can("edit", "frontend-menu-management") || saving} onClick={() => void toggleStatus(menu)}><Badge bg={menu.status === "active" ? "success" : "secondary"}>{menu.status === "active" ? "Active" : "Inactive"}</Badge></Button></td>
                  <td className="text-end"><RowActions label={menu.title}>
                    {can("edit", "frontend-menu-management") && <Dropdown.Item onClick={() => openForm(menu)}><Pencil size={15} className="me-2" />EDIT</Dropdown.Item>}
                    {can("delete", "frontend-menu-management") && <Dropdown.Item onClick={() => void remove(menu)} className="text-danger"><Trash2 size={15} className="me-2" />DELETE</Dropdown.Item>}
                  </RowActions></td>
                </tr>;
              })}
              {!filteredMenus.length && <tr><td colSpan={7} className="text-center py-5">No menu items found.</td></tr>}
            </tbody>
          </Table>
        </div></div>
      )}
    </section>

    <Modal show={!!form} onHide={() => !saving && setForm(null)} size="lg" centered className="addUserModal menu-management-modal" backdrop="static">
      <Modal.Header closeButton={!saving} className="border-0 pb-0"><div className="add-user-title-wrap"><div className="add-user-icon"><span className="material-symbols-outlined">menu</span></div><div><Modal.Title>{form?.id ? "Edit Menu Item" : "Add Menu Item"}</Modal.Title><p className="text-secondary mb-0">Configure a link in the public website header.</p></div></div></Modal.Header>
      {form && <Form onSubmit={submit} noValidate><Modal.Body className="pt-4">
        {formError && <Alert variant="danger">{formError}</Alert>}
        <fieldset disabled={saving}><div className="row g-3">
          <Form.Group className="col-md-6" controlId="frontend-menu-title"><Form.Label>Title <span className="text-danger">*</span></Form.Label><Form.Control required maxLength={191} value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} /></Form.Group>
          <Form.Group className="col-md-6" controlId="frontend-menu-type"><Form.Label>Menu Type <span className="text-danger">*</span></Form.Label><Form.Select value={form.type} onChange={(event) => setForm({ ...form, type: event.target.value as MenuForm["type"], pageId: null, url: null })}><option value="page">Page</option><option value="custom_url">Custom URL</option></Form.Select></Form.Group>
          {form.type === "page" ? <Form.Group className="col-12" controlId="frontend-menu-page"><Form.Label>Page <span className="text-danger">*</span></Form.Label><Select inputId="frontend-menu-page" classNamePrefix="cms-react-select" className="cms-page-select" options={pageOptions} value={selectedPage} isClearable isSearchable placeholder="Search and select a page" onChange={(option) => setForm({ ...form, pageId: option?.value || null })} /></Form.Group> : <Form.Group className="col-12" controlId="frontend-menu-url"><Form.Label>URL <span className="text-danger">*</span></Form.Label><Form.Control required maxLength={2048} placeholder="https://example.com or /custom-path" value={form.url || ""} onChange={(event) => setForm({ ...form, url: event.target.value })} /></Form.Group>}
          <Form.Group className="col-md-6" controlId="frontend-menu-parent"><Form.Label>Parent Menu</Form.Label><Form.Select value={form.parentId || ""} disabled={editedMenuHasChildren} onChange={(event) => setForm({ ...form, parentId: event.target.value || null })}><option value="">No Parent</option>{parentOptions.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}</Form.Select>{editedMenuHasChildren && <Form.Text>This item has children and must remain top level.</Form.Text>}</Form.Group>
          <Form.Group className="col-md-6" controlId="frontend-menu-target"><Form.Label>Open Link In</Form.Label><Form.Select value={form.target} onChange={(event) => setForm({ ...form, target: event.target.value as MenuForm["target"] })}><option value="self">Same Tab</option><option value="blank">New Tab</option></Form.Select></Form.Group>
          <Form.Group className="col-md-6" controlId="frontend-menu-order"><Form.Label>Sort Order</Form.Label><Form.Control type="number" min={0} max={2147483647} step={1} value={form.sortOrder} onChange={(event) => setForm({ ...form, sortOrder: Math.max(0, Number(event.target.value) || 0) })} /></Form.Group>
          <Form.Group className="col-md-6" controlId="frontend-menu-status"><Form.Label>Status</Form.Label><Form.Select value={form.status} onChange={(event) => setForm({ ...form, status: event.target.value as MenuForm["status"] })}><option value="active">Active</option><option value="inactive">Inactive</option></Form.Select></Form.Group>
        </div></fieldset>
      </Modal.Body><Modal.Footer className="border-0 pt-0"><Button variant="light" disabled={saving} onClick={() => setForm(null)}>Cancel</Button><Button type="submit" className="btn-orange" disabled={saving}>{saving && <Spinner as="span" size="sm" className="me-2" />}{form.id ? "Update Menu Item" : "Create Menu Item"}</Button></Modal.Footer></Form>}
    </Modal>

    <Modal show={preview} onHide={() => setPreview(false)} centered size="lg">
      <Modal.Header closeButton><Modal.Title>Frontend Menu Preview</Modal.Title></Modal.Header>
      <Modal.Body><p className="text-secondary">This preview includes the current unsaved ordering. Inactive items are shown muted and will not appear on the website.</p><div className="frontend-menu-preview">{flattenTree(menus).map((menu) => <div key={menu.id} className={`frontend-menu-preview-item ${menu.status === "inactive" ? "is-inactive" : ""}`} style={{ marginLeft: menu.depth * 30 }}><span>{menu.depth ? "↳" : "☰"}</span><strong>{menu.title}</strong><small>{menu.resolvedUrl}</small>{menu.target === "blank" && <Badge bg="light" text="dark">New tab</Badge>}</div>)}</div></Modal.Body>
      <Modal.Footer><Button variant="secondary" onClick={() => setPreview(false)}>Close</Button>{can("edit", "frontend-menu-management") && <Button className="btn-orange" disabled={!orderDirty || saving} onClick={() => void saveOrder()}><Save size={16} className="me-1" />Save Order</Button>}</Modal.Footer>
    </Modal>
  </>;
}
