namespace ANUClinic.Api.Domain;

// Keep in sync with src/ANUClinic.Web/src/lib/roles.ts
public static class Roles
{
    public const string Patient = "Patient";
    public const string Doctor = "Doctor";
    public const string Admin = "Admin";

    // [Authorize(Roles = ...)] takes a comma-separated string of allowed roles.
    public const string PatientOrDoctor = Patient + "," + Doctor;
    public const string PatientOrAdmin = Patient + "," + Admin;
    public const string DoctorOrAdmin = Doctor + "," + Admin;

    public static readonly string[] All = [Patient, Doctor, Admin];
}
