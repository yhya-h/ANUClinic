using System.ComponentModel.DataAnnotations;
using ANUClinic.Api.Domain;

namespace ANUClinic.Api.Features.Profile;

// Mirrors src/ANUClinic.Web/src/features/profile/types.ts
public record StudentProfileDto(
    DateOnly DateOfBirth,
    int Age,
    string Allergies,
    string Medications,
    string ChronicConditions,
    DateTime UpdatedAt)
{
    public static StudentProfileDto From(StudentProfile p, DateOnly today) => new(
        p.DateOfBirth, AgeOn(p.DateOfBirth, today), p.Allergies, p.Medications, p.ChronicConditions, p.UpdatedAt);

    public static int AgeOn(DateOnly birth, DateOnly today)
    {
        var age = today.Year - birth.Year;
        return birth > today.AddYears(-age) ? age - 1 : age;
    }
}

/// <summary>The medical part of the profile: what a doctor may update during a visit. Empty means "none".</summary>
public class MedicalDetailsRequest
{
    [StringLength(1000)]
    public string? Allergies { get; set; }

    [StringLength(1000)]
    public string? Medications { get; set; }

    [StringLength(1000)]
    [Display(Name = "Chronic conditions")]
    public string? ChronicConditions { get; set; }

    public void ApplyTo(StudentProfile p)
    {
        p.Allergies = Allergies?.Trim() ?? string.Empty;
        p.Medications = Medications?.Trim() ?? string.Empty;
        p.ChronicConditions = ChronicConditions?.Trim() ?? string.Empty;
        p.UpdatedAt = DateTime.UtcNow;
    }
}

/// <summary>What the student fills in before their first booking.</summary>
public class StudentProfileRequest : MedicalDetailsRequest
{
    [Required]
    [Display(Name = "Date of birth")]
    public DateOnly? DateOfBirth { get; set; }
}
