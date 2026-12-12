// Keep in sync with src/ANUClinic.Api/Domain/Roles.cs
export const Roles = {
  Patient: "Patient",
  Doctor: "Doctor",
  Admin: "Admin",
} as const;

export type Role = (typeof Roles)[keyof typeof Roles];

/** Where everyone lands after signing in: Home shows the tips for students and today's dashboard for doctors and admins. */
export function homeFor(roles: Role[]): string {
  return roles.length ? "/home" : "/"; // an account with no role has no app pages
}
