import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { api } from "@/lib/api";
import { useSubmit } from "@/hooks/useSubmit";
import { PASSWORD_HINT, validateNewPassword } from "@/lib/validation";
import AccountCard from "@/features/auth/components/AccountCard";
import { ClinicSidebar } from "@/features/auth/components/ClinicSidebar";
import DevLink from "@/features/auth/components/DevLink";
import ErrorAlert from "@/components/ErrorAlert";
import PasswordField from "@/features/auth/components/PasswordField";
import SubmitButton from "@/components/SubmitButton";
import TextField from "@/components/TextField";
import { MailIcon, UserIcon } from "@/components/Icons";

export default function Register() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [done, setDone] = useState<{ devLink: string | null } | null>(null);
  const { errors, setErrors, loading, submit } = useSubmit();

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();

    const problem = validateNewPassword(password, confirmPassword);
    if (problem) {
      setErrors([problem]);
      return;
    }

    await submit(async () => {
      const res = await api<{ confirmLink: string | null }>("/auth/register", {
        method: "POST",
        body: { name, email, password },
      });
      setDone({ devLink: res?.confirmLink ?? null });
    });
  }

  return (
    <div className="ac-auth-wrapper">
      <div className="ac-split-card">
        <ClinicSidebar />

        <div className="ac-form-pane">
          {done ? (
            <AccountCard title="Check your email" subtitle={`We sent a confirmation link to ${email}`}>
              <div className="ac-alert ac-alert-ok" role="status">
                Confirm your email address to finish creating your account, then sign in.
              </div>
              <DevLink href={done.devLink} label="open the confirmation link" />
              <p className="ac-footer">
                Back to<Link to="/login">Sign in</Link>
              </p>
            </AccountCard>
          ) : (
            <AccountCard title="Create Account" subtitle="Create your account to get started">
              <ErrorAlert errors={errors} />

              <form onSubmit={handleSubmit}>
                <TextField
                  id="name"
                  label="Full name"
                  icon={<UserIcon />}
                  value={name}
                  onChange={setName}
                  placeholder="Your full name"
                  autoComplete="name"
                />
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
                  value={password}
                  onChange={setPassword}
                  autoComplete="new-password"
                  placeholder="Create a password"
                  hint={PASSWORD_HINT}
                />
                <PasswordField
                  id="confirm"
                  label="Confirm password"
                  value={confirmPassword}
                  onChange={setConfirmPassword}
                  autoComplete="new-password"
                  placeholder="Repeat your password"
                />

                <SubmitButton loading={loading} idle="Create Account" busy="Creating account..." />
              </form>

              <p className="ac-footer">
                Already have an account?<Link to="/login">Sign in</Link>
              </p>
            </AccountCard>
          )}
        </div>
      </div>
    </div>
  );
}