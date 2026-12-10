import { api } from "@/lib/api";
import type { Appointment } from "@/features/appointments/types";
import type { CreateUserInput, ManagedUser, PatientOption, UpdateUserInput } from "./types";

export const listUsers = () => api<ManagedUser[]>("/admin/users");

/** Staff (admin + receptionist): active patients, for booking on their behalf. */
export const listPatients = () => api<PatientOption[]>("/admin/patients");

export const createUser = (body: CreateUserInput) => api<ManagedUser>("/admin/users", { method: "POST", body });

export const updateUser = (id: string, body: UpdateUserInput) =>
  api<ManagedUser>(`/admin/users/${id}`, { method: "PUT", body });

export const deactivateUser = (id: string) => api(`/admin/users/${id}/deactivate`, { method: "POST" });

export const listAllAppointments = (params: { doctorId?: string; date?: string } = {}) => {
  const qs = new URLSearchParams(Object.entries(params).filter(([, v]) => v) as [string, string][]);
  return api<Appointment[]>(`/admin/appointments${qs.size ? `?${qs}` : ""}`);
};
