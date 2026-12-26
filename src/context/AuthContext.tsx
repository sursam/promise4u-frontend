'use client';

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useSession } from 'next-auth/react';
import AccessDenied from '@/components/backend/Layout/AccessDenied';
import { usePathname } from '@/navigation';

// Define the shape of the context state
type AuthContextType = {
  permissions: string[];
  setPermissions: (data: string[]) => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const publicRoutes = [
  "/",
  "/sign-in",
  "/sign-up",
  "/forgot-password",
  "/reset-password",
  "/lock-screen",
  "/confirm-email",
  "/logout",
];

const routeSubjects = [
  { prefix: "/dashboard", subject: "dashboard" },
  { prefix: "/users", subject: "users" },
  { prefix: "/clients/projects", subject: "projects" },
  { prefix: "/clients", subject: "clients" },
  { prefix: "/activities", subject: "activities" },
  { prefix: "/leads", subject: "leads" },
  { prefix: "/tasks", subject: "tasks" },
  { prefix: "/reports", subject: "reports" },
  { prefix: "/settings/channels", subject: "channels" },
  { prefix: "/settings/segments", subject: "segments" },
  { prefix: "/settings/role", subject: "roles-permissions" },
  { prefix: "/settings/menus", subject: "menu-management" },
  { prefix: "/settings/frontend-menus", subject: "frontend-menu-management" },
  { prefix: "/cms/pages", subject: "page-management" },
  { prefix: "/plans", subject: "plans-management" },
  { prefix: "/chatbot-knowledge", subject: "chatbot-knowledge" },
  { prefix: "/cms/locations", subject: "locations" },
  { prefix: "/cms/services", subject: "services" },
  { prefix: "/services", subject: "services" },
];

const getRequiredPermissionForPath = (pathname: string) => {
  const normalizedPath = pathname.replace(/\/$/, "") || "/";
  const route = routeSubjects.find((item) => normalizedPath === item.prefix || normalizedPath.startsWith(`${item.prefix}/`));

  if (!route) {
    return "";
  }

  const segments = normalizedPath.split("/").filter(Boolean);
  const action = segments.includes("add")
    ? "add"
    : segments.includes("edit") || segments.includes("permissions")
      ? "edit"
      : "view";

  return `${action}:${route.subject}`;
};

export function AuthProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [permissions, setPermissions] = useState<string[]>([]);
  const [hasAccess, setHasAccess] = useState(false);  
  const [isLoading, setIsLoading] = useState(true);
  const { data: session, status, update } = useSession();
  const accessToken = (session as any)?.accessToken;
  const userPermissions = session?.user?.permissions || [];
  const roleSlug = session?.user?.roleSlug;
  const profileUnavailable = (session?.user as any)?.accessProfileUnavailable;
  useEffect(() => {
    let isMounted = true;
    const checkAccess = () => {
      setIsLoading(true);

      const requiredPermissions = permissions.length ? permissions : [getRequiredPermissionForPath(pathname)].filter(Boolean);

      if (publicRoutes.includes(pathname) || requiredPermissions.length === 0) {
        setHasAccess(true);
        setIsLoading(false);
        return;
      }

      // 2. If permissions are required but no token exists
      if (!accessToken) {
        setHasAccess(false);
        setIsLoading(false);
        return;
      }

      try {
        const isSuperAdmin = roleSlug === "super-admin";
        
        const matchingPermissions = userPermissions.filter((permission: string) => requiredPermissions.includes(permission));
        if (isMounted) {
          setHasAccess(isSuperAdmin || matchingPermissions.length > 0);
          setIsLoading(false);
        }
      } catch (error) {
        console.error("Access check failed");
        setHasAccess(false);
        setIsLoading(false);
      }
    };
    checkAccess();
    return () => { isMounted = false; };
  }, [pathname, permissions, accessToken, session, status, roleSlug]);

  return (
    <AuthContext.Provider value={{ permissions, setPermissions }}>
      {!publicRoutes.includes(pathname) && profileUnavailable ? (
        <div className="p-4" role="alert"><h3>We could not load your access permissions.</h3><p>Please retry. Your permissions have not been changed.</p><button type="button" className="btn btn-primary" onClick={() => update()}>Retry</button></div>
      ) : isLoading || status === 'loading' ? (
        <div className="flex items-center justify-center h-screen">Loading...</div> 
      ) : hasAccess ? (
        children
      ) : (
        <AccessDenied />
      )}
    </AuthContext.Provider>
  );
}

// Custom hook to use the AuthContext
export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
