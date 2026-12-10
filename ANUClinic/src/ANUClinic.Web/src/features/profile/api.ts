import { api } from "@/lib/api";
import type { MedicalDetails, StudentProfile, StudentProfileInput } from "./types";

/** The student's own profile, or null before they fill it in (the API answers 204). */
export const getMyProfile = () => api<StudentProfile | undefined>("/profile").then((p) => p ?? null);

export const saveMyProfile = (body: StudentProfileInput) => api<StudentProfile>("/profile", { method: "PUT", body });

/** Doctor: update a student's allergies, medications and chronic conditions. */
export const updatePatientDetails = (patientId: string, body: MedicalDetails) =>
  api<StudentProfile>(`/records/patients/${patientId}/profile`, { method: "PUT", body });
