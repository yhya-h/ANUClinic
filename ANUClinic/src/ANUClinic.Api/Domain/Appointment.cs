namespace ANUClinic.Api.Domain;

public class Appointment
{
    public int Id { get; set; }

    /// <summary>Assigned by the server: whichever doctor is free at the chosen time.</summary>
    public string DoctorId { get; set; } = string.Empty;
    public ApplicationUser Doctor { get; set; } = null!;

    public string PatientId { get; set; } = string.Empty;
    public ApplicationUser Patient { get; set; } = null!;

    /// <summary>Clinic wall-clock time (see ClinicClock); no offset is stored.</summary>
    public DateTime Start { get; set; }
    public DateTime End { get; set; }

    public AppointmentStatus Status { get; set; } = AppointmentStatus.Booked;

    /// <summary>The student's description of their situation. Required when booking.</summary>
    public string Reason { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public MedicalEntry? MedicalEntry { get; set; }
}
