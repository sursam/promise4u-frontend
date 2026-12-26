"use client";

import { Breadcrumb } from "react-bootstrap";
import AlterRole from "@/components/backend/Settings/role/AlterRole";
// import { useAuth } from '@/context/AuthContext';
// import { useEffect } from 'react';

export default function Page() {
  // const { setPermissions } = useAuth();
  // useEffect(() => {
  //   setPermissions(['add-roles-permissions']);
  // }, []);
  return (
    <>
      <AlterRole slug="" />
    </>
  );
}
