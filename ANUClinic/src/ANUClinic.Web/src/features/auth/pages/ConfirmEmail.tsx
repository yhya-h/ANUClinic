import { useState, type FormEvent } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { api } from "@/lib/api";
import { useSubmit } from "@/hooks/useSubmit";
import AccountCard from "@/features/auth/components/AccountCard";
import { ClinicSidebar } from "@/features/auth/components/ClinicSidebar";
import ErrorAlert from "@/components/ErrorAlert";
import SubmitButton from "@/components/SubmitButton";

export default function ConfirmEmail() {
  const [params] = useSearchParams();
  const email = params.get("email");
  const token = params.get("token");

  const [confirmed, setConfirmed] = useState(false);
  const { errors, loading, submit } = useSubmit();

  // Confirming on a button click (instead of on page load) means link scanners and
  // React StrictMode's double effects can't use up the token before the person does.
  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    await submit(async () => {
      await api("/auth/confirm-email", { method: "POST", body: { email, token } });
      setConfirmed(true);
    });
  }

  function renderCardContent() {
    if (!email || !token) {
      return (
        <AccountCard title="Link not valid" subtitle="This confirmation link is invalid or has expired">
          <Link to="/login" className="ac-button">
            Back to sign in
          </Link>
        </AccountCard>
      );
    }

    if (confirmed) {
      return (
        <AccountCard title="Email confirmed" subtitle="Your account is ready to use">
          <Link to="/login" className="ac-button">
            Sign in
          </Link>
        </AccountCard>
      );
    }

    return (
      <AccountCard
        title="Confirm your email"
        subtitle={`Confirm ${email} to finish setting up your account`}
      >
        <ErrorAlert errors={errors} />
        <form onSubmit={handleSubmit}>
          <SubmitButton loading={loading} idle="Confirm email" busy="Confirming..." />
        </form>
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