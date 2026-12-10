// Mirrors ClinicInfoDto in src/ANUClinic.Api/Features/Clinic/ClinicController.cs
export type ClinicInfo = {
  /** Clinic wall-clock time when the server answered. */
  now: string;
  today: string;
  weekStart: string;
  isBookingOpen: boolean;
  bookingOpensAt: string; // "HH:mm"
  bookingClosesAt: string;
  bookableFrom: string;
  bookableTo: string;
  noShowAfterMinutes: number;
};
