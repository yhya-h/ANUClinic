using System.ComponentModel.DataAnnotations;

namespace ANUClinic.Api.Features.Auth.Requests;

public class ResetPasswordRequest
{
    [Required]
    [EmailAddress]
    public string Email { get; set; } = string.Empty;

    [Required]
    public string Token { get; set; } = string.Empty;

    [Required(ErrorMessage = "Password is required.")]
    [StringLength(PasswordRules.MaxLength, MinimumLength = PasswordRules.MinLength, ErrorMessage = PasswordRules.LengthMessage)]
    [Display(Name = "New Password")]
    public string NewPassword { get; set; } = string.Empty;
}
