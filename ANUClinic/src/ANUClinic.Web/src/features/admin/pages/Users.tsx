import { useState, type SubmitEvent } from "react";
import ErrorAlert from "@/components/ErrorAlert";
import PageHeader from "@/components/PageHeader";
import { useAuth } from "@/features/auth/useAuth";
import { useFetch } from "@/hooks/useFetch";
import { useSubmit } from "@/hooks/useSubmit";
import { Roles, type Role } from "@/lib/roles";
import { PASSWORD_HINT } from "@/lib/validation";
import { createUser, deactivateUser, listUsers } from "../api";

const ALL_ROLES: Role[] = [Roles.Patient, Roles.Doctor, Roles.Receptionist, Roles.Admin];

export default function Users() {
  const { user: me } = useAuth();
  const users = useFetch(listUsers, "users");
  const create = useSubmit();
  const action = useSubmit();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<Role>(Roles.Doctor);
  const [specialty, setSpecialty] = useState("");

  async function handleCreate(e: SubmitEvent) {
    e.preventDefault();
    await create.submit(async () => {
      await createUser({
        fullName,
        email,
        password,
        role,
        specialty: role === Roles.Doctor ? specialty : undefined,
      });
      setFullName("");
      setEmail("");
      setPassword("");
      setSpecialty("");
      users.reload();
    });
  }

  async function handleDeactivate(id: string) {
    if (!confirm("Deactivate this account? They will no longer be able to sign in.")) return;
    await action.submit(async () => {
      await deactivateUser(id);
      users.reload();
    });
  }

  return (
    <>
      <PageHeader title="Users" subtitle="Admin only. Create and deactivate accounts." />

      <form className="panel" onSubmit={handleCreate}>
        <h2 className="panel-title">Add a user</h2>
        <div className="form-grid">
          <div className="field">
            <label htmlFor="u-name">Full name</label>
            <input id="u-name" value={fullName} onChange={(e) => setFullName(e.target.value)} required />
          </div>
          <div className="field">
            <label htmlFor="u-email">Email</label>
            <input id="u-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </div>
          <div className="field">
            <label htmlFor="u-password">Password</label>
            <input
              id="u-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="new-password"
              placeholder={PASSWORD_HINT}
              required
            />
          </div>
          <div className="field">
            <label htmlFor="u-role">Role</label>
            <select id="u-role" value={role} onChange={(e) => setRole(e.target.value as Role)}>
              {ALL_ROLES.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>
          {role === Roles.Doctor && (
            <div className="field">
              <label htmlFor="u-specialty">Specialty</label>
              <input id="u-specialty" value={specialty} onChange={(e) => setSpecialty(e.target.value)} required />
            </div>
          )}
        </div>
        <ErrorAlert errors={create.errors} />
        <div className="form-actions">
          <button type="submit" className="btn" disabled={create.loading}>
            {create.loading ? "Creating…" : "Create user"}
          </button>
        </div>
      </form>

      <section className="panel">
        <h2 className="panel-title">All users</h2>
        <ErrorAlert errors={[...users.error, ...action.errors]} />
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Status</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {users.data?.map((u) => (
                <tr key={u.id}>
                  <td>{u.fullName}</td>
                  <td>{u.email}</td>
                  <td>{u.roles.join(", ")}</td>
                  <td>
                    <span className={`badge ${u.isActive ? "badge-booked" : "badge-cancelled"}`}>
                      {u.isActive ? "Active" : "Deactivated"}
                    </span>
                  </td>
                  <td>
                    <div className="row-actions">
                      {u.isActive && u.email !== me?.email && (
                        <button type="button" className="btn btn-danger btn-sm" onClick={() => handleDeactivate(u.id)}>
                          Deactivate
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
