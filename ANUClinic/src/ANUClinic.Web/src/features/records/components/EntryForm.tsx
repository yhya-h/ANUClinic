import { useState, type SubmitEvent } from "react";
import ErrorAlert from "@/components/ErrorAlert";
import { useSubmit } from "@/hooks/useSubmit";
import { saveEntry } from "../api";
import type { MedicalEntry } from "../types";

type Props = { appointmentId: number; existing?: MedicalEntry | null; onSaved: () => void };

/** Add or edit one visit's diagnosis, notes and prescription. Used on the patient page and the Visit record page. */
export default function EntryForm({ appointmentId, existing, onSaved }: Props) {
  const [diagnosis, setDiagnosis] = useState(existing?.diagnosis ?? "");
  const [notes, setNotes] = useState(existing?.notes ?? "");
  const [treatment, setTreatment] = useState(existing?.treatment ?? "");
  const [saved, setSaved] = useState(false);
  const { errors, loading, submit } = useSubmit();

  async function handleSubmit(e: SubmitEvent) {
    e.preventDefault();
    setSaved(false);
    await submit(async () => {
      await saveEntry({ appointmentId, diagnosis, notes, treatment });
      setDiagnosis("");
      setNotes("");
      setTreatment("");
      setSaved(true);
      onSaved();
    });
  }


  return (
    <form className="panel" onSubmit={handleSubmit}>
      <h2 className="panel-title">{existing ? "Edit this visit's record" : "Record and prescription"}</h2>
      <div className="field">
        <label htmlFor="diagnosis">Diagnosis</label>
        <input id="diagnosis" value={diagnosis} maxLength={500} onChange={(e) => setDiagnosis(e.target.value)} required />
      </div>
      <div className="field" style={{ marginTop: 14 }}>
        <label htmlFor="notes">Notes</label>
        <textarea id="notes" rows={4} maxLength={4000} value={notes} onChange={(e) => setNotes(e.target.value)} />
      </div>
      <div className="field" style={{ marginTop: 14 }}>
        <label htmlFor="treatment">Prescription and treatment</label>
        <textarea
          id="treatment"
          rows={4}
          maxLength={2000}
          value={treatment}
          placeholder="Medicine, dose, how often, for how long"
          onChange={(e) => setTreatment(e.target.value)}
        />
      </div>
      <ErrorAlert errors={errors} />
      {saved && (
        <div className="ac-alert ac-alert-ok" role="status">
          Saved. The visit is marked completed.
        </div>
      )}
      <div className="form-actions">
        <button type="submit" className="btn" disabled={loading}>
          {loading ? "Saving…" : "Save record"}
        </button>
      </div>
    </form>
  );
}
