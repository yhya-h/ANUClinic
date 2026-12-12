import { Navigate, Outlet, useLocation } from "react-router-dom";
import NoAccess from "@/features/errors/pages/NoAccess";
import type { Role } from "@/lib/roles";
import { useAuth } from "./useAuth";

type Props = { roles?: Role[] };

/** Requires a signed-in user, and optionally one of `roles`. A wrong role sees the "no access" page instead of being bounced. */
export default function RequireAuth({ roles }: Props) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) return null;
  if (!user) return <Navigate to="/login" state={{ from: location }} replace />;
  if (roles && !roles.some((r) => user.roles.includes(r))) {
    return <NoAccess />;
  }
  return <Outlet />;
}
