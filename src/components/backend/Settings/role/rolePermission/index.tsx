"use client";

import Form from '@/components/backend/Forms/ValidatedForm';
import { useEffect, useState } from "react";
import Link from "@/navigation/Link";
import { useRouter } from "@/navigation";
import { Button, Card, Col, Row, Spinner } from "react-bootstrap";
import { toast } from "react-toastify";
import { deatilsRoleData, fetchMenuPermissions, fetchRolePermissions, updateRolePermissions } from "@/redux/features/dataSlice";
import { useAppDispatch } from "@/redux/hooks";
import { ArrowLeft } from "lucide-react";

const RolePermissions = ({ slug }: { slug?: string }) => {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const [role, setRole] = useState<any>(null);
  const [menus, setMenus] = useState<any[]>([]);
  const [selectedPermissions, setSelectedPermissions] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    const loadData = async () => {
      try {
        setIsLoading(true);
        const [roleResponse, menuResponse] = await Promise.all([
          dispatch(deatilsRoleData(slug)).unwrap(),
          dispatch(fetchMenuPermissions()).unwrap(),
        ]);
        const roleData = roleResponse?.data;
        setRole(roleData);
        setMenus(menuResponse?.data || []);
        if (roleData?.id) {
          const permissionResponse = await dispatch(fetchRolePermissions(roleData.id)).unwrap();
          setSelectedPermissions(permissionResponse?.data || []);
        }
      } catch (error: any) {
        toast.error(error?.message || "Failed to load permissions");
      } finally {
        setIsLoading(false);
      }
    };

    loadData();
  }, [dispatch, slug]);

  const getPermissionKeys = (menu: any): string[] => [
    ...(menu.permissions || []).map((permission: any) => permission.key),
    ...(menu.menus || []).flatMap((child: any) => getPermissionKeys(child)),
  ];

  const togglePermission = (key: string, checked: boolean) => {
    setSelectedPermissions((current) => checked ? Array.from(new Set([...current, key])) : current.filter((item) => item !== key));
  };

  const toggleAll = (keys: string[], checked: boolean) => {
    setSelectedPermissions((current) => checked
      ? Array.from(new Set([...current, ...keys]))
      : current.filter((item) => !keys.includes(item)));
  };

  const savePermissions = async () => {
    if (!role?.id) return;
    try {
      setIsSaving(true);
      const response = await dispatch(updateRolePermissions({ roleId: String(role.id), permissionKeys: selectedPermissions })).unwrap();
      toast.success(response?.message || "Permissions saved successfully");
      router.push("/settings/role/list");
    } catch (error: any) {
      toast.error(error?.message || "Failed to save permissions");
    } finally {
      setIsSaving(false);
    }
  };

  const getPermissionInputId = (key: string) => `permission-${key.replace(/[^a-zA-Z0-9_-]/g, "-")}`;

  const renderMenu = (menu: any) => {
    const keys = getPermissionKeys(menu);
    const allChecked = keys.length > 0 && keys.every((key) => selectedPermissions.includes(key));

    return (
      <div className={`permission-node ${menu.menus?.length ? 'permission-group' : ''}`} key={menu.slug}>
        <Card className="bg-white border rounded-3 h-100">
          <Card.Header className="permission-card-header d-flex justify-content-between align-items-center">
            <strong>{menu.name}</strong>
            <Form.Check
              id={`permission-all-${menu.slug}`}
              type="checkbox"
              label="All"
              checked={allChecked}
              onChange={(event) => toggleAll(keys, event.target.checked)}
            />
          </Card.Header>
          <Card.Body>
            {menu.permissions?.length ? (
              <div className="d-flex flex-wrap gap-2">
                {menu.permissions.map((permission: any) => {
                  const inputId = getPermissionInputId(permission.key);

                  return (
                  <div className="permission-chip" key={permission.key}>
                    <Form.Check.Input
                      id={inputId}
                      type="checkbox"
                      checked={selectedPermissions.includes(permission.key)}
                      onChange={(event) => togglePermission(permission.key, event.target.checked)}
                    />
                    <label htmlFor={inputId}>{permission.name}</label>
                  </div>
                )})}
              </div>
            ) : null}
            {menu.menus?.length ? (
              <div className="permission-grid permission-children">
                {menu.menus.map((child: any) => renderMenu(child))}
              </div>
            ) : null}
          </Card.Body>
        </Card>
      </div>
    );
  };

  if (isLoading) {
    return <Card className="bg-white border-0 rounded-3"><Card.Body className="p-4 text-center"><Spinner animation="border" size="sm" className="me-2" />Loading permissions...</Card.Body></Card>;
  }

  return (
    <>
      <div className="client-projects-header mb-4">
        <div>
          <span className="client-projects-eyebrow">Settings</span>
          <h4>Role Permissions</h4>
          <p>{role?.roleName}</p>
        </div>
        <div className="client-projects-actions">
          <Button as={Link as any} href="/settings/role/list" variant="light" className="d-inline-flex align-items-center gap-2">
            <ArrowLeft size={16} />
            Back to Roles
          </Button>
        </div>
      </div>
      <Card className="bg-white border-0 rounded-3 mb-4">
        <Card.Body className="p-4">
          <Form onSubmit={(event) => { event.preventDefault(); void savePermissions(); }}>
          <div className="permission-grid pb-3">
            {menus.length ? menus.map((menu) => renderMenu(menu)) : <Col xs={12}>Menus are not available.</Col>}
          </div>
          <div className="d-flex justify-content-end w-100">
            <Button type="submit" className="btn-orange" disabled={isSaving}>
              {isSaving ? <><Spinner as="span" animation="border" size="sm" className="me-2" />Saving...</> : "Save Permissions"}
            </Button>
          </div>
          </Form>
        </Card.Body>
      </Card>
    </>
  );
};

export default RolePermissions;
