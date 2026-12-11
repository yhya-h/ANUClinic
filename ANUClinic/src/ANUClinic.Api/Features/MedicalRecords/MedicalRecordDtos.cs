using System.ComponentModel.DataAnnotations;
using ANUClinic.Api.Domain;
using ANUClinic.Api.Features.Appointments;
using ANUClinic.Api.Features.Profile;

namespace ANUClinic.Api.Features.MedicalRecords;

// Mirrors src/ANUClinic.Web/src/features/records/types.ts
public record MedicalEntryDto(
    int Id,
    int AppointmentId,
    string PatientId,
    string DoctorId,
    string DoctorName,
    DateTime VisitDate,
    string Diagnosis,
    string Notes,
    string Treatment)
{
    /// <summary>The entry must have Appointment and Doctor loaded (Include).</summary>
    public static MedicalEntryDto From(MedicalEntry e) => new(
        e.Id, e.AppointmentId, e.PatientId, e.DoctorId, e.Doctor.FullName,
        e.Appointment.Start, e.Diagnosis, e.Notes, e.Treatment);
}

/// <summary>Everything the doctor's patient page shows: who, their health profile, their visits and their records.</summary>
public record PatientChartDto(
    string PatientId,
    string PatientName,
    string Email,
    StudentProfileDto? Profile,
    IEnumerable<AppointmentDto> Appointments,
    IEnumerable<MedicalEntryDto> Entries,
    int NoShowAfterMinutes);

/// <summary>
/// One visit and its record, for the "Visit record" page that doctors and admins open from any appointment list.
/// ReadOnlyReason says why CanEdit is false (cancelled, no-show, another doctor's visit, or a doctor outside the slot).
/// </summary>
public record VisitRecordDto(
    AppointmentDto Appointment,
    MedicalEntryDto? Entry,
    bool CanEdit,
    string? ReadOnlyReason);

public class MedicalEntryRequest
{
    [Required]
    public int AppointmentId { get; set; }

    [Required, StringLength(500)]
    public string Diagnosis { get; set; } = string.Empty;

    [StringLength(4000)]
    public string Notes { get; set; } = string.Empty;

    /// <summary>Treatment and prescription.</summary>
    [StringLength(2000)]
    public string Treatment { get; set; } = string.Empty;
}
