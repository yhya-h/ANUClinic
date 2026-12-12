import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { api } from "@/lib/api";
import { useSubmit } from "@/hooks/useSubmit";
import AccountCard from "@/features/auth/components/AccountCard";
import { ClinicSidebar } from "@/features/auth/components/ClinicSidebar";
import DevLink from "@/features/auth/components/DevLink";
import ErrorAlert from "@/components/ErrorAlert";
import SubmitButton from "@/components/SubmitButton";
import TextField from "@/components/TextField";
import { MailIcon } from "@/components/Icons";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [devLink, setDevLink] = useState<string | null>(null);
  const { errors, loading, submit } = useSubmit();

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    await submit(async () => {
      const res = await api<{ resetLink: string | null }>("/auth/forgot-password", {
        method: "POST",
        body: { email },
      });
      setDevLink(res?.resetLink ?? null);
      setSent(true);
    });
  }

  return (
    <div className="ac-auth-wrapper">
      <div className="ac-split-card">
        <ClinicSidebar />

        <div className="ac-form-pane">
          <AccountCard
            title="Forgot Password"
            subtitle="Enter your account email and we'll send you a link to reset your password"
          >
            {sent ? (
              <>
                <div className="ac-alert ac-alert-ok" role="status">
                  If an account exists for {email}, a reset link is on its way. Check your inbox.
                </div>
                <DevLink href={devLink} label="open the reset link" />
              </>
            ) : (
              <>
                <ErrorAlert errors={errors} />
                <form onSubmit={handleSubmit}>
                  <TextField
                    id="email"
                    label="Email"
                    type="email"
                    icon={<MailIcon />}
                    value={email}
                    onChange={setEmail}
                    placeholder="name@example.com"
                    autoComplete="email"
                  />
                  <SubmitButton loading={loading} idle="Send reset link" busy="Sending..." />
                </form>
              </>
            )}

            <p className="ac-footer">
              Remember your password?<Link to="/login">Sign in</Link>
            </p>
          </AccountCard>
        </div>
      </div>
    </div>
  );
}