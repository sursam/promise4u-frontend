"use client";

import { useSession } from "next-auth/react";

export const usePermissions = () => {
  const { data: session } = useSession();
  const permissions = session?.user?.permissions || [];
  const roleSlug = session?.user?.roleSlug || "";

  const can = (action: string, subject: string) => (
    roleSlug === "super-admin" || permissions.includes(`${action}:${subject}`)
  );

  return { can, permissions, roleSlug };
};
