"use client";

import { Card, Breadcrumb, Button } from "react-bootstrap";
import RoleListTable from "@/components/backend/Settings/role/RoleListTable";
import Link from "@/navigation/Link";
import { usePermissions } from "@/hooks/usePermissions";
// import { useAuth } from '@/context/AuthContext';
// import { useEffect } from 'react';

export default function Page() {
  const { can } = usePermissions();
  // const { setPermissions } = useAuth();
  // useEffect(() => {
  //   setPermissions(['view-roles-permissions']);
  // }, []);
  return (
    <>
      <div className="client-projects-header roles-page-header mb-4">
        <div>
          <span className="client-projects-eyebrow">Settings</span>
          <h4>Manage Roles</h4>
          <p>List all user roles with permissions.</p>
        </div>
        {can("add", "roles-permissions") ? (
          <div className="client-projects-actions">
            <Button as={Link as any} href={`/settings/role/add`} className="btn-orange client-projects-add">
              <span className="material-symbols-outlined">add_circle</span>
              Add Role
            </Button>
          </div>
        ) : null}
      </div>
      
      <Card className="bg-white border-0 rounded-3 mb-4 roles-list-card">
        <Card.Body className="p-4">
          <RoleListTable />
        </Card.Body>
      </Card>
    </>
  );
}
