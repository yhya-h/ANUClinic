import { api } from "@/lib/api";
import type { MedicalEntry, MedicalEntryInput } from "./types";

export const myHistory = () => api<MedicalEntry[]>("/records/mine");

export const patientHistory = (patientId: string) => api<MedicalEntry[]>(`/records/patients/${patientId}`);

export const saveEntry = (body: MedicalEntryInput) => api<MedicalEntry>("/records", { method: "PUT", body });
