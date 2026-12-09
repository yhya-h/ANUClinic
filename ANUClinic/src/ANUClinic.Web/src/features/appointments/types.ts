// Mirrors src/ANUClinic.Api/Features/Appointments/AppointmentDtos.cs
export type AppointmentStatus = "Booked" | "Cancelled" | "Completed";

export type DoctorSummary = { id: string; fullName: string; specialty: string };
export type Slot = { start: string; end: string };

export type Appointment = {
  id: number;
  doctorId: string;
  doctorName: string;
  patientId: string;
  patientName: string;
  start: string;
  end: string;
  status: AppointmentStatus;
  reason: string | null;
};

export type BookAppointmentRequest = {
  doctorId: string;
  start: string;
  reason?: string;
  /** Staff only: book on behalf of a patient. */
  patientId?: string;
};
