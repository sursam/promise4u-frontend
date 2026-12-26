"use client";

import Form from '@/components/backend/Forms/ValidatedForm';
import RowActions from "@/components/backend/Tables/RowActions";
import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import { useSession } from "next-auth/react";
import { Alert, Badge, Button, Dropdown, Modal, Spinner, Table } from "react-bootstrap";
import { Plus, RefreshCw } from "lucide-react";
import { toast } from "react-toastify";
import Api from "@/utils/Api";
import { API_URL } from "@/constants/ApplicationUrl";
import { usePermissions } from "@/hooks/usePermissions";
import Swal from "sweetalert2";
import "sweetalert2/dist/sweetalert2.min.css";

type Menu = { id: string; name: string; slug: string; link: string; icon: string; parentId: string | null; order: number; isActive: boolean; display: boolean; actions: string[] };
type MenuForm = Omit<Menu, "id" | "parentId"> & { id?: string; parentId: string };
const emptyForm = (): MenuForm => ({ name: "", slug: "", link: "", icon: "menu", parentId: "", order: 0, isActive: true, display: true, actions: ["view", "add", "edit", "delete"] });
const standardActions = ["view", "add", "edit", "delete"];
const label = (value: string) => value.charAt(0).toUpperCase() + value.slice(1).replace(/-/g, " ");
const errorMessage = (error: any) => {
  const message = error?.response?.data?.message || error?.message || "The request could not be completed";
  return Array.isArray(message) ? message.join(". ") : String(message);
};

export default function MenuManagement() {
  const { status } = useSession();
  const { can } = usePermissions();
  const canView = can("view", "menu-management");
  const [menus, setMenus] = useState<Menu[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [form, setForm] = useState<MenuForm | null>(null);
  const [customAction, setCustomAction] = useState("");
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);

  const loadMenus = useCallback(async () => {
    setLoading(true);
    setError("");
    try { const response = await Api.GET(`${API_URL}menu`); setMenus(response.data || []); }
    catch (requestError) { setError(errorMessage(requestError)); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { if (status === "authenticated" && canView) void loadMenus(); }, [status, canView, loadMenus]);

  const actionOptions = useMemo(() => Array.from(new Set([...standardActions, ...menus.flatMap((menu) => menu.actions), ...(form?.actions || [])])), [menus, form?.actions]);
  const visibleMenus = menus.filter((menu) => `${menu.name} ${menu.slug} ${menu.link}`.toLowerCase().includes(search.toLowerCase()));
  const forbiddenParents = useMemo(() => {
    const ids = new Set<string>(form?.id ? [form.id] : []);
    let changed = true;
    while (changed) {
      changed = false;
      menus.forEach((menu) => { if (menu.parentId && ids.has(menu.parentId) && !ids.has(menu.id)) { ids.add(menu.id); changed = true; } });
    }
    return ids;
  }, [menus, form?.id]);

  const openForm = (menu?: Menu) => {
    setForm(menu ? { ...menu, link: menu.link || "", icon: menu.icon || "", parentId: menu.parentId || "" } : emptyForm());
    setFormError("");
    setCustomAction("");
  };
  const changed = () => window.dispatchEvent(new Event("menus-updated"));
  const save = async (event: FormEvent) => {
    event.preventDefault();
    if (!form || saving) return;
    setSaving(true);
    setFormError("");
    try {
      const { id, name, slug, link, icon, order, isActive, display, actions, parentId } = form;
      await Api.POST(`${API_URL}menu/save`, { ...(id ? { id } : {}), name, slug, link, icon, order, isActive, display, actions, ...(parentId ? { parentId } : {}) });
      setForm(null);
      toast.success("Menu saved successfully");
      changed();
      await loadMenus();
    } catch (requestError) { setFormError(errorMessage(requestError)); }
    finally { setSaving(false); }
  };
  const confirmRemove = async (menu: Menu) => {
    const result = await Swal.fire({
      title: "Delete menu?",
      text: `${menu.name} will be removed from the backend navigation.`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Yes, delete",
      cancelButtonText: "Cancel",
      reverseButtons: true,
      customClass: { confirmButton: "btn btn-danger px-4", cancelButton: "btn btn-light px-4 me-2", popup: "delete-user-alert" },
      buttonsStyling: false,
    });
    if (!result.isConfirmed) return;
    setSaving(true);
    try {
      await Api.DELETE(`${API_URL}menu/${menu.id}`);
      toast.success("Menu deleted successfully");
      changed();
      await loadMenus();
    } catch (requestError) { setError(errorMessage(requestError)); }
    finally { setSaving(false); }
  };
  const addAction = () => {
    const action = customAction.trim().toLowerCase();
    if (!/^[a-z][a-z0-9-]{0,49}$/.test(action)) { setFormError("Use a letter followed by letters, numbers or hyphens for an action."); return; }
    if (form && form.actions.length >= 30 && !form.actions.includes(action)) { setFormError("A menu can have up to 30 actions."); return; }
    setForm((current) => current ? { ...current, actions: Array.from(new Set([...current.actions, action])) } : current);
    setCustomAction("");
    setFormError("");
  };

  if (status === "loading") return <div role="status" className="p-4"><Spinner size="sm" /> Loading...</div>;
  if (!canView) return <Alert variant="warning">You do not have permission to view menu management.</Alert>;

  return <>
    <div className="client-projects-header roles-page-header mb-4">
      <div><span className="client-projects-eyebrow">Settings</span><h4>Menu Management</h4></div>
      <div className="client-projects-actions d-flex gap-2">
        <Button variant="outline-secondary" onClick={() => void loadMenus()} disabled={loading || saving} aria-label="Refresh menus"><RefreshCw size={17} /></Button>
        {can("add", "menu-management") && <Button onClick={() => openForm()} className="btn-orange d-inline-flex align-items-center gap-2"><Plus size={17} />Add Menu</Button>}
      </div>
    </div>
    <section className="bg-white p-3 p-md-4 mb-4" aria-label="Backend menu list">
      <Form.Control type="search" placeholder="Search backend menus" aria-label="Search backend menus" value={search} onChange={(event) => setSearch(event.target.value)} className="mb-3" style={{ maxWidth: 360 }} />
      {error && <Alert variant="danger">{error}</Alert>}
      {loading ? <div role="status" className="py-5 text-center"><Spinner size="sm" className="me-2" />Loading menus...</div> : !error && <div className="default-table-area"><div className="table-responsive">
        <Table className="align-middle users-table menu-table">
          <thead><tr><th>SL</th><th>MENU</th><th>PARENT</th><th>LINK</th><th>PERMISSIONS</th><th>STATUS</th><th>VISIBILITY</th><th className="cms-actions-heading">Actions</th></tr></thead>
          <tbody>{visibleMenus.map((menu) => <tr key={menu.id}>
            <td>{menus.indexOf(menu) + 1}</td><td><strong>{menu.name}</strong><small className="d-block text-secondary">{menu.slug}</small></td>
            <td>{menus.find((item) => item.id === menu.parentId)?.name || "Top level"}</td><td className="text-break">{menu.link || "-"}</td>
            <td><div className="d-flex flex-wrap gap-1">{menu.actions.length ? menu.actions.map((action) => <Badge key={action} bg="light" text="dark">{label(action)}</Badge>) : <span className="text-secondary">None</span>}</div></td>
            <td><Badge bg={menu.isActive ? "success" : "danger"}>{menu.isActive ? "Active" : "Inactive"}</Badge></td><td>{menu.display ? "Visible" : "Hidden"}</td>
            <td className="text-end"><RowActions label={menu.name}>
              {can("edit", "menu-management") && <Dropdown.Item onClick={() => openForm(menu)}>EDIT</Dropdown.Item>}
              {can("delete", "menu-management") && <Dropdown.Item disabled={["menu-management", "frontend-menu-management"].includes(menu.slug)} onClick={() => void confirmRemove(menu)} className="text-danger">DELETE</Dropdown.Item>}
            </RowActions></td>
          </tr>)}{!visibleMenus.length && <tr><td colSpan={8} className="text-center py-5">No menus found.</td></tr>}</tbody>
        </Table>
      </div></div>}
    </section>
    <Modal show={!!form} onHide={() => !saving && setForm(null)} size="lg" centered className="addUserModal menu-management-modal" backdrop="static">
      <Modal.Header closeButton={!saving} className="border-0 pb-0"><div className="add-user-title-wrap"><div className="add-user-icon"><span className="material-symbols-outlined">{form?.id ? "edit" : "menu"}</span></div><div><Modal.Title>{form?.id ? "Edit Backend Menu" : "Add Backend Menu"}</Modal.Title><p className="text-secondary mb-0">Configure the CMS sidebar and its permission actions.</p></div></div></Modal.Header>
      {form && <Form onSubmit={save}><Modal.Body className="pt-4">{formError && <Alert variant="danger">{formError}</Alert>}<fieldset disabled={saving}><div className="row g-3">
        <Form.Group className="col-md-6" controlId="menu-name"><Form.Label>Name</Form.Label><Form.Control required maxLength={99} value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} /></Form.Group>
        <Form.Group className="col-md-6" controlId="menu-slug"><Form.Label>Permission Slug</Form.Label><Form.Control required maxLength={100} pattern="[a-z0-9]+(-[a-z0-9]+)*" readOnly={!!form.id} value={form.slug} onChange={(event) => setForm({ ...form, slug: event.target.value })} /></Form.Group>
        <Form.Group className="col-md-6" controlId="menu-link"><Form.Label>Link</Form.Label><Form.Control maxLength={150} value={form.link} onChange={(event) => setForm({ ...form, link: event.target.value })} /></Form.Group>
        <Form.Group className="col-md-6" controlId="menu-parent"><Form.Label>Parent Menu</Form.Label><Form.Select value={form.parentId} onChange={(event) => setForm({ ...form, parentId: event.target.value })}><option value="">Top level</option>{menus.filter((menu) => !forbiddenParents.has(menu.id)).map((menu) => <option key={menu.id} value={menu.id}>{menu.name}</option>)}</Form.Select></Form.Group>
        <Form.Group className="col-md-6" controlId="menu-icon"><Form.Label>Icon</Form.Label><Form.Control maxLength={100} value={form.icon} onChange={(event) => setForm({ ...form, icon: event.target.value })} /></Form.Group>
        <Form.Group className="col-md-6" controlId="menu-order"><Form.Label>Display Order</Form.Label><Form.Control type="number" required min={0} value={form.order} onChange={(event) => setForm({ ...form, order: Number(event.target.value) })} /></Form.Group>
        <div className="col-12 d-flex gap-4"><Form.Check id="menu-active" type="switch" label="Active" checked={form.isActive} onChange={(event) => setForm({ ...form, isActive: event.target.checked })} /><Form.Check id="menu-visible" type="switch" label="Show in sidebar" checked={form.display} onChange={(event) => setForm({ ...form, display: event.target.checked })} /></div>
        <fieldset className="col-12"><legend className="fs-6">Available Actions</legend><div className="d-flex flex-wrap gap-3">{actionOptions.map((action) => <Form.Check key={action} id={`menu-action-${action}`} label={label(action)} checked={form.actions.includes(action)} onChange={(event) => setForm({ ...form, actions: event.target.checked ? [...form.actions, action] : form.actions.filter((item) => item !== action) })} />)}</div></fieldset>
        <Form.Group className="col-12" controlId="custom-menu-action"><Form.Label>Custom Action</Form.Label><div className="d-flex gap-2"><Form.Control value={customAction} maxLength={50} placeholder="export" onChange={(event) => setCustomAction(event.target.value)} /><Button type="button" variant="outline-primary" onClick={addAction}><Plus size={18} /></Button></div></Form.Group>
      </div></fieldset></Modal.Body><Modal.Footer className="border-0 pt-0"><Button variant="light" disabled={saving} onClick={() => setForm(null)}>Cancel</Button><Button type="submit" className="btn-orange" disabled={saving}>{saving && <Spinner as="span" size="sm" className="me-2" />}{form.id ? "Update Menu" : "Create Menu"}</Button></Modal.Footer></Form>}
    </Modal>
  </>;
}
