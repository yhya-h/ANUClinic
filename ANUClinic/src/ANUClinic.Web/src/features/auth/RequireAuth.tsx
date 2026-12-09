import { Navigate, Outlet, useLocation } from "react-router-dom";
import type { Role } from "@/lib/roles";
import { homeFor } from "@/lib/roles";
import { useAuth } from "./useAuth";

type Props = { roles?: Role[] };

/** Requires a signed-in user, and optionally one of `roles`. */
export default function RequireAuth({ roles }: Props) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) return null;
  if (!user) return <Navigate to="/login" state={{ from: location }} replace />;
  if (roles && !roles.some((r) => user.roles.includes(r))) {
    return <Navigate to={homeFor(user.roles)} replace />;
  }
  return <Outlet />;
}
