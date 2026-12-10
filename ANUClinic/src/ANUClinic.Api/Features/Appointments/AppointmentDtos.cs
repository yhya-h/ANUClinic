using System.ComponentModel.DataAnnotations;
using ANUClinic.Api.Domain;

namespace ANUClinic.Api.Features.Appointments;

// Mirrors src/ANUClinic.Web/src/features/appointments/types.ts
public record SlotDto(DateTime Start, DateTime End);

public record SlotDayDto(DateOnly Date, IReadOnlyList<SlotDto> Slots);

/// <summary>What the booking page needs: the free times, plus whether students may act right now.</summary>
public record BookingSlotsDto(
    bool IsOpen,
    string OpensAt,
    string ClosesAt,
    DateOnly From,
    DateOnly To,
    IReadOnlyList<SlotDayDto> Days);

public record AppointmentDto(
    int Id,
    string DoctorId,
    string DoctorName,
    string PatientId,
    string PatientName,
    DateTime Start,
    DateTime End,
    AppointmentStatus Status,
    string Reason)
{
    /// <summary>The appointment must have Doctor and Patient loaded (Include).</summary>
    public static AppointmentDto From(Appointment a) => new(
        a.Id, a.DoctorId, a.Doctor.FullName, a.PatientId, a.Patient.FullName,
        a.Start, a.End, a.Status, a.Reason);
}

public class BookAppointmentRequest
{
    /// <summary>A start time from GET /api/appointments/slots. The server picks the doctor.</summary>
    [Required]
    public DateTime Start { get; set; }

    /// <summary>"Describe your situation". Required so the doctor can prepare.</summary>
    [Required(ErrorMessage = "Please describe your situation.")]
    [StringLength(1000, MinimumLength = 10, ErrorMessage = "Please describe your situation in 10 to 1000 characters.")]
    [Display(Name = "Situation")]
    public string Reason { get; set; } = string.Empty;
}

public class RescheduleRequest
{
    [Required]
    public DateTime NewStart { get; set; }
}
