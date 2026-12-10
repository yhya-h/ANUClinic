// Mirrors src/ANUClinic.Api/Features/Profile/ProfileDtos.cs
export type StudentProfile = {
  dateOfBirth: string; // "yyyy-mm-dd"
  age: number;
  allergies: string;
  medications: string;
  chronicConditions: string;
  updatedAt: string;
};

/** The part a doctor can edit during a visit. Empty means "none". */
export type MedicalDetails = Pick<StudentProfile, "allergies" | "medications" | "chronicConditions">;

export type StudentProfileInput = MedicalDetails & { dateOfBirth: string };
