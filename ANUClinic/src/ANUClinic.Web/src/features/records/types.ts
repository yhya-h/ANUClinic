// Mirrors src/ANUClinic.Api/Features/MedicalRecords/MedicalRecordDtos.cs
import type { Appointment } from "@/features/appointments/types";
import type { StudentProfile } from "@/features/profile/types";

export type MedicalEntry = {
  id: number;
  appointmentId: number;
  patientId: string;
  doctorId: string;
  doctorName: string;
  visitDate: string;
  diagnosis: string;
  notes: string;
  /** Treatment and prescription. */
  treatment: string;
};

export type MedicalEntryInput = {
  appointmentId: number;
  diagnosis: string;
  notes: string;
  treatment: string;
};

/** Everything on the doctor's patient page. */
export type PatientChart = {
  patientId: string;
  patientName: string;
  email: string;
  profile: StudentProfile | null;
  /** Non-cancelled appointments with any doctor, newest first. */
  appointments: Appointment[];
  entries: MedicalEntry[];
  noShowAfterMinutes: number;
};

/** One visit and its record, for the "Visit record" page (doctors and admins). */
export type VisitRecord = {
  appointment: Appointment;
  entry: MedicalEntry | null;
  canEdit: boolean;
  /** Why canEdit is false: cancelled, no-show, another doctor's visit, or a doctor outside the slot. */
  readOnlyReason: string | null;
};
