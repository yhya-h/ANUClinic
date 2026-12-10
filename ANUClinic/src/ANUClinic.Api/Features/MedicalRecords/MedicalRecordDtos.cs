using System.ComponentModel.DataAnnotations;
using ANUClinic.Api.Domain;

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

public record PatientHistoryDto(string PatientName, IEnumerable<MedicalEntryDto> Entries);

public class MedicalEntryRequest
{
    [Required]
    public int AppointmentId { get; set; }

    [Required, StringLength(500)]
    public string Diagnosis { get; set; } = string.Empty;

    [StringLength(4000)]
    public string Notes { get; set; } = string.Empty;

    [StringLength(2000)]
    public string Treatment { get; set; } = string.Empty;
}
