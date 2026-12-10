import { api } from "@/lib/api";
import type { MedicalEntry, MedicalEntryInput, PatientChart } from "./types";

export const myHistory = () => api<MedicalEntry[]>("/records/mine");

export const patientChart = (patientId: string) => api<PatientChart>(`/records/patients/${patientId}`);

export const saveEntry = (body: MedicalEntryInput) => api<MedicalEntry>("/records", { method: "PUT", body });
