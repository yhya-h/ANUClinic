using System.ComponentModel.DataAnnotations;
using ANUClinic.Api.Features.Auth.Requests;

namespace ANUClinic.Api.Features.Admin;

// Mirrors src/ANUClinic.Web/src/features/admin/types.ts
public record UserDto(string Id, string Email, string FullName, IList<string> Roles, bool IsActive);

public record DoctorSummaryDto(string Id, string FullName, string Specialty);

public class CreateUserRequest
{
    [Required, StringLength(100)]
    public string FullName { get; set; } = string.Empty;

    [Required, EmailAddress]
    public string Email { get; set; } = string.Empty;

    [Required]
    [StringLength(PasswordRules.MaxLength, MinimumLength = PasswordRules.MinLength, ErrorMessage = PasswordRules.LengthMessage)]
    [Display(Name = "Password")]
    public string Password { get; set; } = string.Empty;

    /// <summary>One of ANUClinic.Api.Domain.Roles.All.</summary>
    [Required]
    public string Role { get; set; } = string.Empty;

    /// <summary>Required when Role is Doctor.</summary>
    [StringLength(100)]
    public string? Specialty { get; set; }
}

public class UpdateUserRequest
{
    [Required, StringLength(100)]
    public string FullName { get; set; } = string.Empty;

    public bool IsActive { get; set; } = true;
}
