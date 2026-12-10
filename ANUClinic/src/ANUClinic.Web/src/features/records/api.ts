import { api } from "@/lib/api";
import type { MedicalEntry, MedicalEntryInput, PatientHistory } from "./types";

export const myHistory = () => api<MedicalEntry[]>("/records/mine");

export const patientHistory = (patientId: string) => api<PatientHistory>(`/records/patients/${patientId}`);

export const saveEntry = (body: MedicalEntryInput) => api<MedicalEntry>("/records", { method: "PUT", body });
