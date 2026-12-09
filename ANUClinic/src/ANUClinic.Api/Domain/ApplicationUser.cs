using Microsoft.AspNetCore.Identity;

namespace ANUClinic.Api.Domain;

/// <summary>Every person in the system (patient, doctor, receptionist, admin). The role decides what they can do.</summary>
public class ApplicationUser : IdentityUser
{
    public string FullName { get; set; } = string.Empty;

    /// <summary>Deactivated accounts cannot sign in (FR12). Never delete users: appointments and records point at them.</summary>
    public bool IsActive { get; set; } = true;
}
