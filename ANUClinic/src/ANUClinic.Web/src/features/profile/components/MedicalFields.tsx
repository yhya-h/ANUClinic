import type { MedicalDetails } from "../types";

type Props = {
  value: MedicalDetails;
  onChange: (value: MedicalDetails) => void;
  idPrefix: string;
};

const FIELDS: { key: keyof MedicalDetails; label: string; placeholder: string }[] = [
  { key: "allergies", label: "Allergies", placeholder: "e.g. penicillin, peanuts. Leave empty if none." },
  { key: "medications", label: "Current medications", placeholder: "Name and dose. Leave empty if none." },
  { key: "chronicConditions", label: "Chronic conditions", placeholder: "e.g. asthma, diabetes. Leave empty if none." },
];

/** The three medical text fields, shared by the student's profile page and the doctor's patient page. */
export default function MedicalFields({ value, onChange, idPrefix }: Props) {
  return (
    <div className="stack">
      {FIELDS.map((f) => (
        <div className="field" key={f.key}>
          <label htmlFor={`${idPrefix}-${f.key}`}>{f.label}</label>
          <textarea
            id={`${idPrefix}-${f.key}`}
            rows={2}
            maxLength={1000}
            value={value[f.key]}
            placeholder={f.placeholder}
            onChange={(e) => onChange({ ...value, [f.key]: e.target.value })}
          />
        </div>
      ))}
    </div>
  );
}
