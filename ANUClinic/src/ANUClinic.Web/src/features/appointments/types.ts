// Mirrors src/ANUClinic.Api/Features/Appointments/AppointmentDtos.cs
export type AppointmentStatus = "Booked" | "Cancelled" | "Completed" | "NoShow";

export type Slot = { start: string; end: string };

export type SlotDay = { date: string; slots: Slot[] };

/** Free times for the current clinic week, merged across doctors. */
export type BookingSlots = {
  /** Whether booking, cancelling and rescheduling are allowed right now. */
  isOpen: boolean;
  opensAt: string; // "HH:mm"
  closesAt: string;
  from: string; // "yyyy-mm-dd"
  to: string;
  days: SlotDay[];
};

export type Appointment = {
  id: number;
  doctorId: string;
  doctorName: string;
  patientId: string;
  patientName: string;
  start: string;
  end: string;
  status: AppointmentStatus;
  /** The student's description of their situation. */
  reason: string;
};

export type BookAppointmentRequest = {
  start: string;
  reason: string;
};
