namespace ANUClinic.Api.Domain;

/// <summary>Extra data for users in the Doctor role. One row per doctor, keyed by the user id.</summary>
public class DoctorProfile
{
    public string UserId { get; set; } = string.Empty;
    public ApplicationUser User { get; set; } = null!;

    public string Specialty { get; set; } = string.Empty;
    public string? Bio { get; set; }
}
