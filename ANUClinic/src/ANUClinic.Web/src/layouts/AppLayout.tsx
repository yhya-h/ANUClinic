import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { PlusSquareIcon } from "@/components/Icons";
import { useAuth } from "@/features/auth/useAuth";
import { Roles, type Role } from "@/lib/roles";
import "@/styles/app.css";

type NavItem = { to: string; label: string; roles: Role[] };

const NAV: NavItem[] = [
  { to: "/home", label: "Home", roles: [Roles.Patient, Roles.Doctor, Roles.Admin] },
  { to: "/patient/book", label: "Book", roles: [Roles.Patient] },
  { to: "/patient/appointments", label: "My appointments", roles: [Roles.Patient] },
  { to: "/patient/history", label: "My history", roles: [Roles.Patient] },
  { to: "/patient/profile", label: "Health profile", roles: [Roles.Patient] },
  { to: "/doctor/appointments", label: "Appointments", roles: [Roles.Doctor] },
  { to: "/doctor/schedule", label: "Availability", roles: [Roles.Doctor] },
  { to: "/admin/appointments", label: "Appointments", roles: [Roles.Admin] },
  { to: "/admin/users", label: "Users", roles: [Roles.Admin] },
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
        <div className="app-header-inner">
          <Link to="/home" className="app-brand" title="Home">
            <span className="ac-logo">
              <PlusSquareIcon size={20} />
            </span>
            <span className="ac-pill">ANU Clinic</span>
          </Link>

          <nav className="app-nav">
            {items.map((n) => (
              <NavLink key={n.to} to={n.to}>
                {n.label}
              </NavLink>
            ))}
          </nav>

          <div className="app-user">
            <span className="app-user-name">{user?.fullName}</span>
            <Link to="/change-password" className="app-user-link">
              Password
            </Link>
            <button type="button" className="btn btn-secondary btn-sm" onClick={handleLogout}>
              Sign out
            </button>
          </div>
        </div>
      </header>
      <main className="app-main">
        <Outlet />
      </main>
    </div>
  );
}
