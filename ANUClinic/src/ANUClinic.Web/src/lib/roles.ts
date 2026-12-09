// Keep in sync with src/ANUClinic.Api/Domain/Roles.cs
export const Roles = {
  Patient: "Patient",
  Doctor: "Doctor",
  Receptionist: "Receptionist",
  Admin: "Admin",
} as const;

export type Role = (typeof Roles)[keyof typeof Roles];

export const STAFF_ROLES: Role[] = [Roles.Admin, Roles.Receptionist];

/** Where each role lands after signing in. */
export function homeFor(roles: Role[]): string {
  if (roles.includes(Roles.Admin) || roles.includes(Roles.Receptionist)) return "/admin/appointments";
  if (roles.includes(Roles.Doctor)) return "/doctor/appointments";
  return "/patient/appointments";
}
