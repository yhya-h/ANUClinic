import { formatDate, formatTime } from "@/lib/dates";
import type { MedicalEntry } from "../types";

/** Read-only list of visit records, newest first (the API already sorts them). */
export default function EntryList({ entries }: { entries: MedicalEntry[] }) {
  if (entries.length === 0) return <p className="empty">No visit records yet.</p>;

  return (
    <div>
      {entries.map((e) => (
        <article className="entry" key={e.id}>
          <div className="entry-head">
            <strong>{formatDate(e.visitDate)}</strong>
            <span className="muted">
              {formatTime(e.visitDate)} · {e.doctorName}
            </span>
          </div>
          <dl className="entry-body">
            <dt>Diagnosis</dt>
            <dd>{e.diagnosis || "—"}</dd>
            <dt>Notes</dt>
            <dd>{e.notes || "—"}</dd>
            <dt>Prescription</dt>
            <dd>{e.treatment || "—"}</dd>
          </dl>
        </article>
      ))}
    </div>
  );
}
