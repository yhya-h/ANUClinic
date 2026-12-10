// Mirrors src/ANUClinic.Api/Features/MedicalRecords/MedicalRecordDtos.cs
export type MedicalEntry = {
  id: number;
  appointmentId: number;
  patientId: string;
  doctorId: string;
  doctorName: string;
  visitDate: string;
  diagnosis: string;
  notes: string;
  treatment: string;
};

export type MedicalEntryInput = {
  appointmentId: number;
  diagnosis: string;
  notes: string;
  treatment: string;
};

export type PatientHistory = { patientName: string; entries: MedicalEntry[] };
