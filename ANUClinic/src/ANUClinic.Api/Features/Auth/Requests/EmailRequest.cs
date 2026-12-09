using System.ComponentModel.DataAnnotations;

namespace ANUClinic.Api.Features.Auth.Requests;

public class EmailRequest
{
    [Required(ErrorMessage = "Email is required.")]
    [EmailAddress]
    public string Email { get; set; } = string.Empty;
}
