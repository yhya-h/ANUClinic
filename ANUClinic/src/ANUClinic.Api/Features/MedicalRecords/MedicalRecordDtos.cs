using System.ComponentModel.DataAnnotations;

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
    string Treatment);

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
