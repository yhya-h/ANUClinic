import { useCallback, useEffect, useState, type SubmitEvent } from "react";
import { useAuth } from "@/features/auth/useAuth";
import { useSubmit } from "@/hooks/useSubmit";
import ErrorAlert from "@/components/ErrorAlert";
import { Roles, type Role } from "@/lib/roles";
import { PASSWORD_HINT } from "@/lib/validation";
import { createUser, deactivateUser, listUsers } from "../api";
import type { ManagedUser } from "../types";

const ALL_ROLES: Role[] = [Roles.Patient, Roles.Doctor, Roles.Receptionist, Roles.Admin];

export default function Users() {
  const { user: me } = useAuth();
  const isAdmin = me?.roles.includes(Roles.Admin) ?? false;
  // Only admins can create staff accounts (mirrors UsersController.Create).
  const roleOptions = isAdmin ? ALL_ROLES : [Roles.Patient, Roles.Doctor];

  const [users, setUsers] = useState<ManagedUser[]>([]);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<Role>(Roles.Doctor);
  const [specialty, setSpecialty] = useState("");
  const { errors, loading, submit } = useSubmit();
  const { errors: listErrors, submit: submitList } = useSubmit();

  const load = useCallback(
    () =>
      submitList(async () => {
        setUsers(await listUsers());
      }),
    // submitList is recreated each render; load once on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  useEffect(() => {
    load();
  }, [load]);

  async function handleCreate(e: SubmitEvent) {
    e.preventDefault();
    await submit(async () => {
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
      await load();
    });
  }

  async function handleDeactivate(id: string) {
    if (!confirm("Deactivate this account? They will no longer be able to sign in.")) return;
    await submitList(async () => {
      await deactivateUser(id);
      await load();
    });
  }

  return (
    <section>
      <h1>Users</h1>

      <form className="admin-form" onSubmit={handleCreate}>
        <h2>Add user</h2>
        <ErrorAlert errors={errors} />
        <input placeholder="Full name" value={fullName} onChange={(e) => setFullName(e.target.value)} required />
        <input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        <input
          type="password"
          placeholder={`Password (${PASSWORD_HINT.toLowerCase()})`}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          autoComplete="new-password"
          required
        />
        <select value={role} onChange={(e) => setRole(e.target.value as Role)}>
          {roleOptions.map((r) => (
            <option key={r} value={r}>
              {r}
            </option>
          ))}
        </select>
        {role === Roles.Doctor && (
          <input placeholder="Specialty" value={specialty} onChange={(e) => setSpecialty(e.target.value)} required />
        )}
        <button type="submit" disabled={loading}>
          {loading ? "Creating..." : "Create"}
        </button>
      </form>

      <ErrorAlert errors={listErrors} />
      <table className="admin-table">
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
          {users.map((u) => (
            <tr key={u.id}>
              <td>{u.fullName}</td>
              <td>{u.email}</td>
              <td>{u.roles.join(", ")}</td>
              <td>{u.isActive ? "Active" : "Deactivated"}</td>
              <td>
                {u.isActive && u.email !== me?.email && (
                  <button type="button" onClick={() => handleDeactivate(u.id)}>
                    Deactivate
                  </button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}