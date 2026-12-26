"use client";

import Form from '@/components/backend/Forms/ValidatedForm';
import { useEffect, useState } from "react";
import Link from "@/navigation/Link";
import { Button, Card, Col, Row, Spinner } from "react-bootstrap";
import { useRouter } from "@/navigation";
import { toast } from "react-toastify";
import { ArrowLeft } from "lucide-react";
import { deatilsRoleData, saveRoleData } from "@/redux/features/dataSlice";
import { useAppDispatch } from "@/redux/hooks";

const defaultRoleForm = { id: "", name: "", rolePrefix: "", description: "", isActive: true };

const AlterRole = ({ slug }: { slug?: string }) => {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const isEdit = Boolean(slug);
  const [form, setForm] = useState(defaultRoleForm);
  const [initialForm, setInitialForm] = useState(defaultRoleForm);
  const [isLoading, setIsLoading] = useState(Boolean(slug));
  const [isSaving, setIsSaving] = useState(false);
  const shouldShowReset = isEdit
    ? JSON.stringify(form) !== JSON.stringify(initialForm)
    : Boolean(form.name.trim() || form.rolePrefix.trim() || form.description.trim() || !form.isActive);

  useEffect(() => {
    if (!slug) return;
    const loadRole = async () => {
      try {
        setIsLoading(true);
        const response = await dispatch(deatilsRoleData(slug)).unwrap();
        const role = response?.data;
        if (role) {
          const nextForm = {
            id: String(role.id),
            name: role.roleName || "",
            rolePrefix: role.rolePrefix || "",
            description: role.description || "",
            isActive: Boolean(role.isActive),
          };
          setForm(nextForm);
          setInitialForm(nextForm);
        }
      } catch (error: any) {
        toast.error(error?.message || "Failed to load role");
      } finally {
        setIsLoading(false);
      }
    };
    loadRole();
  }, [dispatch, slug]);

  const saveRole = async () => {
    if (!form.name.trim()) {
      toast.error("Role name is required");
      return;
    }
    try {
      setIsSaving(true);
      const response = await dispatch(saveRoleData(form)).unwrap();
      toast.success(response?.message || "Role saved successfully");
      router.push("/settings/role/list");
    } catch (error: any) {
      toast.error(error?.message || "Failed to save role");
    } finally {
      setIsSaving(false);
    }
  };

  const resetRoleForm = () => {
    setForm(isEdit ? initialForm : defaultRoleForm);
  };

  if (isLoading) {
    return <Card className="bg-white border-0 rounded-3"><Card.Body className="p-4 text-center"><Spinner animation="border" size="sm" className="me-2" />Loading role...</Card.Body></Card>;
  }

  return (
    <>
      <div className="client-projects-header mb-4">
        <div>
          <span className="client-projects-eyebrow">Settings</span>
          <h4>{isEdit ? "Edit Role" : "Add Role"}</h4>
          <p>{isEdit ? "Update role information." : "Create a role account."}</p>
        </div>
        <div className="client-projects-actions">
          <Button as={Link as any} href="/settings/role/list" variant="light" className="d-inline-flex align-items-center gap-2">
            <ArrowLeft size={16} />
            Back to Roles
          </Button>
        </div>
      </div>
      <Card className="bg-white border-0 rounded-3 client-form-page-card">
        <Card.Body className="p-4">
          <Form onSubmit={(event) => { event.preventDefault(); void saveRole(); }}>
            <Row className="g-3">
              <Col md={5}>
                <Form.Group>
                  <Form.Label>Role Name <span className="required-mark">*</span></Form.Label>
                  <Form.Control required maxLength={191} value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} placeholder="Role name" />
                </Form.Group>
              </Col>
              <Col md={5}>
                <Form.Group>
                  <Form.Label>Role Prefix</Form.Label>
                  <Form.Control maxLength={20} value={form.rolePrefix} onChange={(event) => setForm({ ...form, rolePrefix: event.target.value })} placeholder="Role prefix" />
                </Form.Group>
              </Col>
              <Col md={2}>
                <Form.Group>
                  <Form.Label>Status <span className="required-mark">*</span></Form.Label>
                  <Form.Select required value={form.isActive ? "active" : "inactive"} onChange={(event) => setForm({ ...form, isActive: event.target.value === "active" })}>
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                  </Form.Select>
                </Form.Group>
              </Col>
              <Col xs={12}>
                <Form.Group>
                  <Form.Label>Description</Form.Label>
                  <Form.Control as="textarea" rows={4} maxLength={255} value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} placeholder="Role description" />
                </Form.Group>
              </Col>
            </Row>

            <div className="d-flex justify-content-end gap-2 mt-4">
              {shouldShowReset ? (
                <Button type="button" variant="light" onClick={resetRoleForm} disabled={isSaving}>
                  Reset
                </Button>
              ) : null}
              <Button type="submit" className="btn-orange" disabled={isSaving}>
                {isSaving ? <><Spinner as="span" animation="border" size="sm" className="me-2" />Saving...</> : isEdit ? "Update Role" : "Create Role"}
              </Button>
            </div>
          </Form>
        </Card.Body>
      </Card>
    </>
    
  );
};

export default AlterRole;
