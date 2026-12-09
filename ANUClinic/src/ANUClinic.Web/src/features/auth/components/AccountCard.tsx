import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { PlusSquareIcon } from "@/components/Icons";

type Props = {
  title: string;
  subtitle?: string;
  children: ReactNode;
};

export default function AccountCard({ title, subtitle, children }: Props) {
  return (
    <section className="ac-card">
      <header className="ac-header">
        <Link to="/" className="ac-logo">
          <PlusSquareIcon size={20} />
        </Link>
        <span className="ac-pill">ANU Clinic</span>
      </header>

      <h1 className="ac-title">{title}</h1>
      {subtitle && <p className="ac-subtitle">{subtitle}</p>}

      {children}
    </section>
  );
}
