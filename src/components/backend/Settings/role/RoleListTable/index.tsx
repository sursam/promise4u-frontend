"use client";

import Form from '@/components/backend/Forms/ValidatedForm';
import RowActions from "@/components/backend/Tables/RowActions";
import { useEffect, useState } from "react";
import Link from "@/navigation/Link";
import { Button, Dropdown, Spinner, Table, Row, Col } from "react-bootstrap";
import { toast } from "react-toastify";
import Swal from "sweetalert2";
import { deleteRoleData, fetchRoleData, updateRoleStatus } from "@/redux/features/dataSlice";
import { useAppDispatch } from "@/redux/hooks";
import { usePermissions } from "@/hooks/usePermissions";

const RoleListTable = () => {
  const dispatch = useAppDispatch();
  const { can } = usePermissions();
  const [roles, setRoles] = useState<any[]>([]);
  const [searchText, setSearchText] = useState("");
  const [status, setStatus] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const hasActiveFilters = Boolean(searchText.trim() || status);

  const loadRoles = async (nextSearch = searchText, nextStatus = status) => {
    try {
      setIsLoading(true);
      const response = await dispatch(fetchRoleData({ searchText: nextSearch, status: nextStatus })).unwrap();
      const filteredRoles = (response?.data || []).filter((role: any) => role.roleName?.toLowerCase() !== "super admin");
      setRoles(filteredRoles);
    } catch (error: any) {
      toast.error(error?.message || "Failed to load roles");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      loadRoles(searchText, status);
    }, 300);

    return () => window.clearTimeout(timeout);
  }, [searchText, status]);

  const changeStatus = async (role: any, value: string) => {
    const nextStatusLabel = value === "active" ? "Active" : "Inactive";
    const result = await Swal.fire({
      title: "Update role status?",
      text: `${role.roleName} status will be changed to ${nextStatusLabel}.`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Yes, update",
      cancelButtonText: "Cancel",
      reverseButtons: true,
      customClass: { confirmButton: "btn btn-primary btn-orange px-4", cancelButton: "btn btn-light px-4 me-2", popup: "delete-user-alert" },
      buttonsStyling: false,
    });
    if (!result.isConfirmed) return;

    try {
      await dispatch(updateRoleStatus({ slug: role.roleSlug, isActive: value === "active" })).unwrap();
      toast.success("Role status updated successfully");
      await loadRoles();
    } catch (error: any) {
      toast.error(error?.message || "Failed to update role status");
    }
  };

  const renderStatusDropdown = (role: any) => {
    const currentStatus = role.isActive ? "active" : "inactive";
    const statusOptions = [
      { value: "active", label: "Active", className: "bg-success" },
      { value: "inactive", label: "Inactive", className: "bg-danger" },
    ];
    const selectedStatus = statusOptions.find((option) => option.value === currentStatus) || statusOptions[0];

    return (
      <Dropdown>
        <Dropdown.Toggle
          variant="light"
          className="role-status-toggle"
          id={`role-status-toggle-${role.id}`}
        >
          <span className={`role-status-dot ${selectedStatus.className}`}></span>
          {selectedStatus.label}
        </Dropdown.Toggle>
        <Dropdown.Menu className="role-status-menu">
          {statusOptions.map((option) => (
            <Dropdown.Item
              key={option.value}
              onClick={() => option.value !== currentStatus && changeStatus(role, option.value)}
            >
              <span className={`role-status-dot ${option.className}`}></span>
              {option.label}
            </Dropdown.Item>
          ))}
        </Dropdown.Menu>
      </Dropdown>
    );
  };

  const deleteRole = async (role: any) => {
    const result = await Swal.fire({
      title: "Delete role?",
      text: `${role.roleName} will be removed.`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Yes, delete",
      cancelButtonText: "Cancel",
      reverseButtons: true,
      customClass: { confirmButton: "btn btn-danger px-4", cancelButton: "btn btn-light px-4 me-2", popup: "delete-user-alert" },
      buttonsStyling: false,
    });
    if (!result.isConfirmed) return;

    try {
      await dispatch(deleteRoleData({ roleSlug: role.roleSlug })).unwrap();
      toast.success("Role deleted successfully");
      await loadRoles();
    } catch (error: any) {
      toast.error(error?.message || "Failed to delete role");
    }
  };

  return (
    <>
      <div className="activity-filter-grid roles-filter mb-4">
        <Row className="g-3">
          <Col md={2}>
            <Form.Group>
              <Form.Label>Filter by Status</Form.Label>
              <Form.Select value={status} onChange={(event) => setStatus(event.target.value)}>
                <option value="">All Status</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </Form.Select>
            </Form.Group>
          </Col>
          <Col md={3}>
            <Form.Group>
              <Form.Label>Search By</Form.Label>
              <Form.Control value={searchText} onChange={(event) => setSearchText(event.target.value)} placeholder="Search by title" />
            </Form.Group>
          </Col>
          {hasActiveFilters ? (
            <Col md={1} className="role-filter-reset">
              <Button
                type="button"
                className="activity-reset-btn"
                onClick={() => {
                  setSearchText("");
                  setStatus("");
                }}
              >
                <span className="material-symbols-outlined">restart_alt</span>
                Reset
              </Button>
            </Col>
          ) : null}

        </Row>
      </div>

      <div className="default-table-area">
        <div className="table-responsive">
          <Table className="align-middle users-table roles-table">
            <thead>
              <tr>
                <th scope="col">SL</th>
                <th scope="col">TITLE</th>
                {/* <th scope="col">SLUG</th> */}
                <th scope="col">STATUS</th>
                <th scope="col" className="cms-actions-heading">Actions</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr><td colSpan={4} className="text-center py-4"><Spinner animation="border" size="sm" className="me-2" />Loading roles...</td></tr>
              ) : roles.length ? roles.map((role, index) => (
                <tr key={role.id}>
                  <td>{index + 1}</td>
                  <td>{role.roleName}</td>
                  {/* <td>{role.roleSlug}</td> */}
                  <td>{can("edit", "roles-permissions") ? renderStatusDropdown(role) : (role.isActive ? "Active" : "Inactive")}</td>
                  <td>
                    {can("edit", "roles-permissions") || can("delete", "roles-permissions") ? (
                      <RowActions label={role.name}>
                          {can("edit", "roles-permissions") ? (
                            <>
                              <Dropdown.Item as={Link as any} href={`/settings/role/edit/${role.roleSlug}`}>
                                <div className="d-flex align-items-center gap-1 fw-semibold">
                                  <span className="material-symbols-outlined fs-16">edit</span>
                                  <span className="fs-12">EDIT</span>
                                </div>
                              </Dropdown.Item>
                              <Dropdown.Item as={Link as any} href={`/settings/role/permissions/${role.roleSlug}`}>
                                <div className="d-flex align-items-center gap-1 fw-semibold">
                                  <span className="material-symbols-outlined fs-16">key</span>
                                  <span className="fs-12">PERMISSIONS</span>
                                </div>
                              </Dropdown.Item>
                            </>
                          ) : null}
                          {can("delete", "roles-permissions") ? (
                            <Dropdown.Item href="#" onClick={(event) => { event.preventDefault(); deleteRole(role); }}>
                              <div className="d-flex align-items-center gap-1 fw-semibold">
                                <span className="material-symbols-outlined fs-16 text-danger">delete</span>
                                <span className="fs-12 text-danger">DELETE</span>
                              </div>
                            </Dropdown.Item>
                          ) : null}
                        </RowActions>
                    ) : "N/A"}
                  </td>
                </tr>
              )) : (
                <tr><td colSpan={4} className="text-center py-4">No roles found</td></tr>
              )}
            </tbody>
          </Table>
        </div>
      </div>
    </>
  );
};

export default RoleListTable;
