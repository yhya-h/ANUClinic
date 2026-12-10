import { useState, type SubmitEvent } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import ErrorAlert from "@/components/ErrorAlert";
import PageHeader from "@/components/PageHeader";
import { useFetch } from "@/hooks/useFetch";
import { useSubmit } from "@/hooks/useSubmit";
import { todayISO } from "@/lib/dates";
import MedicalFields from "../components/MedicalFields";
import { getMyProfile, saveMyProfile } from "../api";
import type { StudentProfile } from "../types";

export default function HealthProfile() {
  const profile = useFetch(getMyProfile, "profile");

  return (
    <>
      <PageHeader
        title="Health profile"
        subtitle="Your doctor reads this before your visit. You need it before your first booking."
      />
      <ErrorAlert errors={profile.error} />
      {profile.loading ? (
        <section className="panel">
          <p className="empty">Loading…</p>
        </section>
      ) : (
        <ProfileForm existing={profile.data} />
      )}
    </>
  );
}

function ProfileForm({ existing }: { existing: StudentProfile | null }) {
  const [params] = useSearchParams();
  const next = params.get("next");
  const navigate = useNavigate();
  const { errors, loading, submit } = useSubmit();

  const [dateOfBirth, setDateOfBirth] = useState(existing?.dateOfBirth ?? "");
  const [details, setDetails] = useState({
    allergies: existing?.allergies ?? "",
    medications: existing?.medications ?? "",
    chronicConditions: existing?.chronicConditions ?? "",
  });
  const [saved, setSaved] = useState<StudentProfile | null>(null);
  const age = (saved ?? existing)?.age;

  async function handleSubmit(e: SubmitEvent) {
    e.preventDefault();
    setSaved(null);
    await submit(async () => {
      const result = await saveMyProfile({ dateOfBirth, ...details });
      // Only follow a link back into the app, never an outside URL.
      if (next?.startsWith("/")) navigate(next);
      else setSaved(result);
    });
  }

  return (
    <form className="panel" onSubmit={handleSubmit}>
      {!existing && (
        <div className="notice" role="status">
          Fill this in once. You can change it any time, and your doctor can update it during a visit.
        </div>
      )}
      <div className="form-grid">
        <div className="field">
          <label htmlFor="p-dob">Date of birth</label>
          <input
            id="p-dob"
            type="date"
            max={todayISO()}
            value={dateOfBirth}
            onChange={(e) => setDateOfBirth(e.target.value)}
            required
          />
        </div>
        {age !== undefined && (
          <div className="field">
            <span className="field-label">Age</span>
            <div className="field-static">{age} years</div>
          </div>
        )}
      </div>

      <div style={{ marginTop: 16 }}>
        <MedicalFields idPrefix="p" value={details} onChange={setDetails} />
      </div>

      <ErrorAlert errors={errors} />
      {saved && (
        <div className="ac-alert ac-alert-ok" role="status">
          Saved.
        </div>
      )}
      <div className="form-actions">
        <button type="submit" className="btn" disabled={loading}>
          {loading ? "Saving…" : next ? "Save and continue" : "Save profile"}
        </button>
      </div>
    </form>
  );
}
