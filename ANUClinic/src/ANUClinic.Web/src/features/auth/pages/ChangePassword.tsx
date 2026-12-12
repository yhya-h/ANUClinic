import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { api } from "@/lib/api";
import { useAuth } from "@/features/auth/useAuth";
import { useSubmit } from "@/hooks/useSubmit";
import { PASSWORD_HINT, validateNewPassword } from "@/lib/validation";
import AccountCard from "@/features/auth/components/AccountCard";
import { ClinicSidebar } from "@/features/auth/components/ClinicSidebar";
import ErrorAlert from "@/components/ErrorAlert";
import PasswordField from "@/features/auth/components/PasswordField";
import SubmitButton from "@/components/SubmitButton";

export default function ChangePassword() {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const [success, setSuccess] = useState(false);
  const { errors, setErrors, loading, submit } = useSubmit();
  const { refresh } = useAuth();

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSuccess(false);

    const problem = validateNewPassword(newPassword, confirmNewPassword);
    if (problem) {
      setErrors([problem]);
      return;
    }

    await submit(
      async () => {
        await api("/auth/change-password", { method: "POST", body: { currentPassword, newPassword } });
        setCurrentPassword("");
        setNewPassword("");
        setConfirmNewPassword("");
        setSuccess(true);
      },
      (err) => {
        // Session expired: re-check who is signed in; RequireAuth then sends them to /login.
        if (err.status !== 401) return false;
        void refresh();
        return true;
      }
    );
  }

  return (
    <div className="ac-auth-wrapper">
      <div className="ac-split-card">
        <ClinicSidebar />

        <div className="ac-form-pane">
          <AccountCard title="Change Password" subtitle="Update the password for your account">
            {success && (
              <div className="ac-alert ac-alert-ok" role="status">
                Your password has been changed.
              </div>
            )}
            <ErrorAlert errors={errors} />

            <form onSubmit={handleSubmit}>
              <PasswordField
                id="current-password"
                label="Current password"
                value={currentPassword}
                onChange={setCurrentPassword}
                autoComplete="current-password"
                placeholder="Enter your current password"
              />
              <PasswordField
                id="new-password"
                label="New password"
                value={newPassword}
                onChange={setNewPassword}
                autoComplete="new-password"
                placeholder="Create a new password"
                hint={PASSWORD_HINT}
              />
              <PasswordField
                id="confirm-password"
                label="Confirm new password"
                value={confirmNewPassword}
                onChange={setConfirmNewPassword}
                autoComplete="new-password"
                placeholder="Repeat the new password"
              />

              <SubmitButton loading={loading} idle="Change password" busy="Saving..." />
            </form>

            <p className="ac-footer">
              <Link to="/">Back to home</Link>
            </p>
          </AccountCard>
        </div>
      </div>
    </div>
  );
}