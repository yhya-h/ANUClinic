import type { ReactNode } from "react";

type Props = {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  icon: ReactNode;
  type?: "text" | "email";
  autoComplete?: string;
  placeholder?: string;
};

export default function TextField({ id, label, value, onChange, icon, type = "text", autoComplete, placeholder }: Props) {
  return (
    <div className="ac-field">
      <label htmlFor={id} className="ac-label">
        {label}
      </label>
      <div className="ac-input">
        <span className="ac-input-icon">{icon}</span>
        <input
          id={id}
          type={type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          autoComplete={autoComplete}
          placeholder={placeholder}
          required
        />
      </div>
    </div>
  );
}
