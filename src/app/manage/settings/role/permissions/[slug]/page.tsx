"use client";

import { Breadcrumb } from "react-bootstrap";
import RolePermissions from "@/components/backend/Settings/role/rolePermission";
import { useParams } from '@/navigation';
// import { useAuth } from '@/context/AuthContext';
// import { useEffect } from 'react';

export default function Page() {
  const { slug } = useParams();
  // const { setPermissions } = useAuth();
  // useEffect(() => {
  //   setPermissions(['edit-roles-permissions']);
    
  // }, []);
  return (
    <>
      <RolePermissions slug={Array.isArray(slug) ? slug[0] : slug} />
    </>
  );
}
