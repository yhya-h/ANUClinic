namespace ANUClinic.Api.Domain;

/// <summary>
/// Health details for a student (patient). The student fills it before the first booking;
/// doctors can update the medical fields during a visit. One row per student, keyed by the user id.
/// </summary>
public class StudentProfile
{
    public string UserId { get; set; } = string.Empty;
    public ApplicationUser User { get; set; } = null!;

    /// <summary>Age is computed from this, so it never goes stale.</summary>
    public DateOnly DateOfBirth { get; set; }

    public string Allergies { get; set; } = string.Empty;
    public string Medications { get; set; } = string.Empty;
    public string ChronicConditions { get; set; } = string.Empty;

    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
}
