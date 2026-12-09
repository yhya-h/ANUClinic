import { useState, type ReactNode } from "react";
import { EyeIcon, EyeOffIcon, LockIcon } from "@/components/Icons";

type Props = {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  autoComplete?: string;
  placeholder?: string;
  hint?: string;
  /** Rendered on the right of the label, e.g. a "Forgot password?" link. */
  labelExtra?: ReactNode;
};

export default function PasswordField({ id, label, value, onChange, autoComplete, placeholder, hint, labelExtra }: Props) {
  const [show, setShow] = useState(false);

  return (
    <div className="ac-field">
      {labelExtra ? (
        <div className="ac-label-row">
          <label htmlFor={id}>{label}</label>
          {labelExtra}
        </div>
      ) : (
        <label htmlFor={id} className="ac-label">
          {label}
        </label>
      )}

      <div className="ac-input">
        <span className="ac-input-icon">
          <LockIcon />
        </span>
        <input
          id={id}
          type={show ? "text" : "password"}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          autoComplete={autoComplete}
          placeholder={placeholder}
          required
        />
        <button
          type="button"
          className="ac-eye"
          onClick={() => setShow((s) => !s)}
          aria-label={show ? "Hide password" : "Show password"}
        >
          {show ? <EyeOffIcon /> : <EyeIcon />}
        </button>
      </div>

      {hint && <p className="ac-hint">{hint}</p>}
    </div>
  );
}
