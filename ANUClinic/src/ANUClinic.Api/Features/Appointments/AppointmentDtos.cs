using System.ComponentModel.DataAnnotations;
using ANUClinic.Api.Domain;

namespace ANUClinic.Api.Features.Appointments;

// Mirrors src/ANUClinic.Web/src/features/appointments/types.ts
public record DoctorSummaryDto(string Id, string FullName, string Specialty);

public record SlotDto(DateTime Start, DateTime End);

public record AppointmentDto(
    int Id,
    string DoctorId,
    string DoctorName,
    string PatientId,
    string PatientName,
    DateTime Start,
    DateTime End,
    AppointmentStatus Status,
    string? Reason)
{
    /// <summary>The appointment must have Doctor and Patient loaded (Include).</summary>
    public static AppointmentDto From(Appointment a) => new(
        a.Id, a.DoctorId, a.Doctor.FullName, a.PatientId, a.Patient.FullName,
        a.Start, a.End, a.Status, a.Reason);
}

public class BookAppointmentRequest
{
    [Required]
    public string DoctorId { get; set; } = string.Empty;

    [Required]
    public DateTime Start { get; set; }

    [StringLength(500)]
    public string? Reason { get; set; }

    /// <summary>Staff only: book on behalf of this patient. Ignored (the caller is the patient) for patients.</summary>
    public string? PatientId { get; set; }
}

public class RescheduleRequest
{
    [Required]
    public DateTime NewStart { get; set; }
}
