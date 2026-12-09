namespace ANUClinic.Api.Domain;

public class Appointment
{
    public int Id { get; set; }

    public string DoctorId { get; set; } = string.Empty;
    public ApplicationUser Doctor { get; set; } = null!;

    public string PatientId { get; set; } = string.Empty;
    public ApplicationUser Patient { get; set; } = null!;

    /// <summary>Clinic wall-clock time (no time zone; the clinic is in one place).</summary>
    public DateTime Start { get; set; }
    public DateTime End { get; set; }

    public AppointmentStatus Status { get; set; } = AppointmentStatus.Booked;
    public string? Reason { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public MedicalEntry? MedicalEntry { get; set; }
}
