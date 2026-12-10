// Keep in sync with src/ANUClinic.Api/Domain/Roles.cs
export const Roles = {
  Patient: "Patient",
  Doctor: "Doctor",
  Admin: "Admin",
} as const;

export type Role = (typeof Roles)[keyof typeof Roles];

/** Where each role lands after signing in. */
export function homeFor(roles: Role[]): string {
  if (roles.includes(Roles.Admin)) return "/admin/appointments";
  if (roles.includes(Roles.Doctor)) return "/doctor/appointments";
  return "/patient/appointments";
}
