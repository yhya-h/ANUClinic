import { useState, type FormEvent } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { api } from "@/lib/api";
import { useSubmit } from "@/hooks/useSubmit";
import { PASSWORD_HINT, validateNewPassword } from "@/lib/validation";
import AccountCard from "@/features/auth/components/AccountCard";
import { ClinicSidebar } from "@/features/auth/components/ClinicSidebar";
import ErrorAlert from "@/components/ErrorAlert";
import PasswordField from "@/features/auth/components/PasswordField";
import SubmitButton from "@/components/SubmitButton";

export default function ResetPassword() {
  const [params] = useSearchParams();
  const email = params.get("email");
  const token = params.get("token");

  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const { errors, setErrors, loading, submit } = useSubmit();
  const navigate = useNavigate();

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();

    const problem = validateNewPassword(newPassword, confirmNewPassword);
    if (problem) {
      setErrors([problem]);
      return;
    }

    await submit(async () => {
      await api("/auth/reset-password", { method: "POST", body: { email, token, newPassword } });
      navigate("/login", {
        replace: true,
        state: { message: "Your password has been reset. You can now sign in." },
      });
    });
  }

  function renderCardContent() {
    if (!email || !token) {
      return (
        <AccountCard
          title="Link not valid"
          subtitle="This password reset link is invalid or has expired"
        >
          <Link to="/forgot-password" className="ac-button">
            Request a new link
          </Link>
        </AccountCard>
      );
    }

    return (
      <AccountCard title="Reset Password" subtitle={`Choose a new password for ${email}`}>
        <ErrorAlert errors={errors} />

        <form onSubmit={handleSubmit}>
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

          <SubmitButton loading={loading} idle="Reset password" busy="Saving..." />
        </form>

        <p className="ac-footer">
          Back to<Link to="/login">Sign in</Link>
        </p>
      </AccountCard>
    );
  }

  return (
    <div className="ac-auth-wrapper">
      <div className="ac-split-card">
        <ClinicSidebar />
        <div className="ac-form-pane">{renderCardContent()}</div>
      </div>
    </div>
  );
}