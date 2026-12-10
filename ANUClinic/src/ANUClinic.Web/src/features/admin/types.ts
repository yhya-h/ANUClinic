// Mirrors src/ANUClinic.Api/Features/Admin/AdminDtos.cs
import type { Role } from "@/lib/roles";

export type ManagedUser = {
  id: string;
  email: string;
  fullName: string;
  roles: Role[];
  isActive: boolean;
};

export type DoctorSummary = { id: string; fullName: string; specialty: string };

export type CreateUserInput = {
  fullName: string;
  email: string;
  password: string;
  role: Role;
  /** Doctors only. */
  specialty?: string;
};

export type UpdateUserInput = { fullName: string; isActive: boolean };
