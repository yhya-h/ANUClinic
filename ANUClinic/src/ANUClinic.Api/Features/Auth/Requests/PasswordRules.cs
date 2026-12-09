namespace ANUClinic.Api.Features.Auth.Requests;

public static class PasswordRules
{
    public const int MinLength = 8;
    public const int MaxLength = 128;
    public const string LengthMessage = "The {0} must be at least {2} and at most {1} characters long.";
}
