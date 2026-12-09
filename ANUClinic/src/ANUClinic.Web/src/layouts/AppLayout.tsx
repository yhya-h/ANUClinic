import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "@/features/auth/useAuth";
import { Roles, STAFF_ROLES, type Role } from "@/lib/roles";
import "@/styles/app.css";

type NavItem = { to: string; label: string; roles: Role[] };

const NAV: NavItem[] = [
  { to: "/patient/book", label: "Book", roles: [Roles.Patient] },
  { to: "/patient/appointments", label: "My appointments", roles: [Roles.Patient] },
  { to: "/patient/history", label: "My history", roles: [Roles.Patient] },
  { to: "/doctor/appointments", label: "Appointments", roles: [Roles.Doctor] },
  { to: "/doctor/schedule", label: "Working hours", roles: [Roles.Doctor] },
  { to: "/admin/appointments", label: "Appointments", roles: STAFF_ROLES },
  { to: "/admin/users", label: "Users", roles: STAFF_ROLES },
];

export default function AppLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const items = NAV.filter((n) => n.roles.some((r) => user?.roles.includes(r)));

  async function handleLogout() {
    await logout();
    navigate("/login", { replace: true });
  }

  return (
    <div className="app-shell">
      <header className="app-header">
        <strong>ANU Clinic</strong>
        <nav>
          {items.map((n) => (
            <NavLink key={n.to} to={n.to}>
              {n.label}
            </NavLink>
          ))}
        </nav>
        <span className="app-user">
          {user?.fullName}
          <NavLink to="/change-password">Password</NavLink>
          <button type="button" onClick={handleLogout}>
            Sign out
          </button>
        </span>
      </header>
      <main className="app-main">
        <Outlet />
      </main>
    </div>
  );
}
