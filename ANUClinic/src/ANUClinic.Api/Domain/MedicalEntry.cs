namespace ANUClinic.Api.Domain;

/// <summary>The doctor's record of one visit. At most one per appointment.</summary>
public class MedicalEntry
{
    public int Id { get; set; }

    public int AppointmentId { get; set; }
    public Appointment Appointment { get; set; } = null!;

    // Denormalised from the appointment so a patient's history is a single-table query.
    public string PatientId { get; set; } = string.Empty;
    public ApplicationUser Patient { get; set; } = null!;
    public string DoctorId { get; set; } = string.Empty;
    public ApplicationUser Doctor { get; set; } = null!;

    public string Diagnosis { get; set; } = string.Empty;
    public string Notes { get; set; } = string.Empty;
    /// <summary>Treatment and prescription.</summary>
    public string Treatment { get; set; } = string.Empty;

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime? UpdatedAt { get; set; }
}
