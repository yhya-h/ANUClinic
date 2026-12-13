import { useState, type FormEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { api } from "@/lib/api";
import { useAuth } from "@/features/auth/useAuth";
import { homeFor } from "@/lib/roles";
import { useSubmit } from "@/hooks/useSubmit";
import AccountCard from "@/features/auth/components/AccountCard";
import { ClinicSidebar } from "@/features/auth/components/ClinicSidebar";
import DevLink from "@/features/auth/components/DevLink";
import ErrorAlert from "@/components/ErrorAlert";
import PasswordField from "@/features/auth/components/PasswordField";
import SubmitButton from "@/components/SubmitButton";
import TextField from "@/components/TextField";
import { MailIcon } from "@/components/Icons";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [unconfirmed, setUnconfirmed] = useState(false);
  const [resent, setResent] = useState<{ devLink: string | null } | null>(null);
  const { errors, loading, submit } = useSubmit();

  const { refresh } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const message = location.state?.message as string | undefined;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setUnconfirmed(false);
    setResent(null);
    await submit(
      async () => {
        await api("/auth/login", { method: "POST", body: { email, password, rememberMe } });
        const me = await refresh();
        navigate(location.state?.from?.pathname ?? homeFor(me?.roles ?? []), { replace: true });
      },
      (err) => {
        setUnconfirmed(err.status === 403);
      }
    );
  }

  async function resendConfirmation() {
    await submit(async () => {
      const res = await api<{ confirmLink: string | null }>("/auth/resend-confirmation", {
        method: "POST",
        body: { email },
      });
      setResent({ devLink: res?.confirmLink ?? null });
    });
  }

  return (
    <div className="ac-auth-wrapper">
      <div className="ac-split-card">
        <ClinicSidebar />

        <div className="ac-form-pane">
          <AccountCard title="Sign In" subtitle="Sign in to your account">
            {message && (
              <div className="ac-alert ac-alert-ok" role="status">
                {message}
              </div>
            )}
            <ErrorAlert errors={errors} />

            {unconfirmed && !resent && (
              <button type="button" className="ac-linkbtn" onClick={resendConfirmation} disabled={loading}>
                Resend confirmation email
              </button>
            )}
            {resent && (
              <>
                <div className="ac-alert ac-alert-ok" role="status">
                  If this account is waiting for confirmation, a new link is on its way.
                </div>
                <DevLink href={resent.devLink} label="open the confirmation link" />
              </>
            )}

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

              <PasswordField
                id="password"
                label="Password"
                labelExtra={
                  <Link to="/forgot-password" className="ac-forgot">
                    Forgot password?
                  </Link>
                }
                value={password}
                onChange={setPassword}
                autoComplete="current-password"
                placeholder="Enter your password"
              />

              <label className="ac-check">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                />
                Remember me
              </label>

              <SubmitButton loading={loading} idle="Sign In" busy="Signing in..." />
            </form>

            <p className="ac-footer">
              New to the clinic?<Link to="/register">Create account</Link>
            </p>
          </AccountCard>
        </div>
      </div>
    </div>
  );
}