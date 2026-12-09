namespace ANUClinic.Api.Infrastructure.Email;

/// <summary>Development stand-in: writes the email to the log instead of sending it.</summary>
public class LogEmailSender(ILogger<LogEmailSender> logger) : IEmailSender
{
    public Task SendEmailAsync(string email, string subject, string htmlMessage)
    {
        logger.LogInformation("Email to {Email} - {Subject}{NewLine}{Message}", email, subject, Environment.NewLine, htmlMessage);
        return Task.CompletedTask;
    }
}
