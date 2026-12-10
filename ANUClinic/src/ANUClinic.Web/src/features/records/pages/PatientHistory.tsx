import { useState, type SubmitEvent } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import ErrorAlert from "@/components/ErrorAlert";
import PageHeader from "@/components/PageHeader";
import { useFetch } from "@/hooks/useFetch";
import { useSubmit } from "@/hooks/useSubmit";
import EntryList from "../components/EntryList";
import { patientHistory, saveEntry } from "../api";
import type { MedicalEntry } from "../types";

export default function PatientHistory() {
  const { patientId = "" } = useParams();
  const [params] = useSearchParams();
  const appointmentId = Number(params.get("appointment")) || null;

  const history = useFetch(() => patientHistory(patientId), patientId);
  const existing = history.data?.entries.find((e) => e.appointmentId === appointmentId);

  return (
    <>
      <PageHeader title={history.data?.patientName ?? "Patient"} subtitle="Visit history">
        <Link to="/doctor/appointments" className="btn btn-secondary">
          ← Back to appointments
        </Link>
      </PageHeader>

      <ErrorAlert errors={history.error} />

      {appointmentId && history.data && (
        <EntryForm key={appointmentId} appointmentId={appointmentId} existing={existing} onSaved={history.reload} />
      )}

      <section className="panel">
        <h2 className="panel-title">Previous visits</h2>
        {history.loading && !history.data ? <p className="empty">Loading…</p> : <EntryList entries={history.data?.entries ?? []} />}
      </section>
    </>
  );
}

type FormProps = { appointmentId: number; existing?: MedicalEntry; onSaved: () => void };

function EntryForm({ appointmentId, existing, onSaved }: FormProps) {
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
      setSaved(true);
      onSaved();
    });
  }

  return (
    <form className="panel" onSubmit={handleSubmit}>
      <h2 className="panel-title">{existing ? "Edit this visit's record" : "Record this visit"}</h2>
      <div className="field">
        <label htmlFor="diagnosis">Diagnosis</label>
        <input id="diagnosis" value={diagnosis} maxLength={500} onChange={(e) => setDiagnosis(e.target.value)} required />
      </div>
      <div className="field" style={{ marginTop: 14 }}>
        <label htmlFor="notes">Notes</label>
        <textarea id="notes" rows={4} maxLength={4000} value={notes} onChange={(e) => setNotes(e.target.value)} />
      </div>
      <div className="field" style={{ marginTop: 14 }}>
        <label htmlFor="treatment">Treatment / prescription</label>
        <textarea id="treatment" rows={3} maxLength={2000} value={treatment} onChange={(e) => setTreatment(e.target.value)} />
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
