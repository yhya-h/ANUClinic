using System.Net;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using ANUClinic.Api.Domain;
using ANUClinic.Api.Features.Auth.Requests;
using ANUClinic.Api.Infrastructure.Email;

namespace ANUClinic.Api.Features.Auth;

[ApiController]
[Route("api/auth")]
public class AuthController(
    SignInManager<ApplicationUser> signInManager,
    UserManager<ApplicationUser> userManager,
    IEmailSender emailSender,
    IHostEnvironment environment,
    IConfiguration configuration) : ControllerBase
{
    private string ClientUrl => configuration["ClientUrl"]!.TrimEnd('/');

    [HttpGet("me")]
    public async Task<IActionResult> Me()
    {
        var user = await userManager.GetUserAsync(User);
        if (user is null || !user.IsActive) return Unauthorized();
        var roles = await userManager.GetRolesAsync(user);
        return Ok(new { email = user.Email, fullName = user.FullName, roles });
    }

    [HttpPost("login")]
    public async Task<IActionResult> Login(LoginRequest model)
    {
        var user = await userManager.FindByEmailAsync(model.Email);
        if (user is null)
            return Problem(detail: "Email or password is incorrect.", statusCode: 401);

        var check = await signInManager.CheckPasswordSignInAsync(user, model.Password, lockoutOnFailure: true);
        if (check.IsLockedOut)
            return Problem(detail: "This account is locked out. Please try again later.", statusCode: 423);
        if (!check.Succeeded)
            return Problem(detail: "Email or password is incorrect.", statusCode: 401);

        // Checked after the password so account state is only revealed to its owner.
        if (!user.IsActive)
            return Problem(detail: "This account has been deactivated. Please contact the clinic.", statusCode: 401);
        if (!user.EmailConfirmed)
            return Problem(detail: "Please confirm your email address before signing in.", statusCode: 403);

        await signInManager.SignInAsync(user, isPersistent: model.RememberMe);
        return Ok();
    }

    [HttpPost("register")]
    public async Task<IActionResult> Register(RegisterRequest model)
    {
        var user = new ApplicationUser { FullName = model.Name.Trim(), Email = model.Email, UserName = model.Email };
        var result = await userManager.CreateAsync(user, model.Password);

        if (result.Succeeded)
        {
            // Public registration only ever creates patients. Staff accounts are created by an admin.
            await userManager.AddToRoleAsync(user, Roles.Patient);
            var link = await SendConfirmationEmailAsync(user);
            return Ok(new { confirmLink = DevOnly(link) });
        }

        // Password problems are reported as usual (Identity validates the password first).
        // "Already registered" gets the same response as success so this endpoint can't be
        // used to find out which emails have accounts; the owner is told by email instead.
        if (result.Errors.All(err => err.Code is nameof(IdentityErrorDescriber.DuplicateEmail)
                                           or nameof(IdentityErrorDescriber.DuplicateUserName)))
        {
            var existing = await userManager.FindByEmailAsync(model.Email);
            if (existing is not null)
            {
                await emailSender.SendEmailAsync(existing.Email!, "You already have an account",
                    "<p>Someone tried to create an account with this email address, but one already exists.</p>" +
                    "<p>If it was you, sign in or use &ldquo;Forgot password&rdquo;. If not, you can ignore this message.</p>");
            }
            return Ok(new { confirmLink = (string?)null });
        }

        foreach (var error in result.Errors)
            ModelState.AddModelError(error.Code, error.Description);
        return ValidationProblem(ModelState);
    }

    [HttpPost("confirm-email")]
    public async Task<IActionResult> ConfirmEmail(ConfirmEmailRequest model)
    {
        var user = await userManager.FindByEmailAsync(model.Email);
        if (user is not null)
        {
            var result = await userManager.ConfirmEmailAsync(user, model.Token);
            if (result.Succeeded) return Ok();
        }
        return Problem(detail: "This confirmation link is invalid or has expired.", statusCode: 400);
    }

    [HttpPost("resend-confirmation")]
    public async Task<IActionResult> ResendConfirmation(EmailRequest model)
    {
        var user = await userManager.FindByEmailAsync(model.Email);
        string? link = null;

        if (user is not null && !user.EmailConfirmed)
            link = await SendConfirmationEmailAsync(user);

        // Same response whether or not the email exists.
        return Ok(new { confirmLink = DevOnly(link) });
    }

    [HttpPost("forgot-password")]
    public async Task<IActionResult> ForgotPassword(EmailRequest model)
    {
        var user = await userManager.FindByEmailAsync(model.Email);
        string? resetLink = null;

        if (user is not null)
        {
            var token = await userManager.GeneratePasswordResetTokenAsync(user);
            resetLink = $"{ClientUrl}/reset-password?email={Uri.EscapeDataString(user.Email!)}&token={Uri.EscapeDataString(token)}";

            await emailSender.SendEmailAsync(user.Email!, "Reset your password",
                $"<p>Use the link below to reset your password:</p><p><a href=\"{WebUtility.HtmlEncode(resetLink)}\">Reset password</a></p>");
        }

        // Same response whether or not the email exists.
        return Ok(new { resetLink = DevOnly(resetLink) });
    }

    [HttpPost("reset-password")]
    public async Task<IActionResult> ResetPassword(ResetPasswordRequest model)
    {
        var user = await userManager.FindByEmailAsync(model.Email);
        if (user is null)
            return Problem(detail: "This password reset link is invalid or has expired.", statusCode: 400);

        var result = await userManager.ResetPasswordAsync(user, model.Token, model.NewPassword);
        if (result.Succeeded) return Ok();

        foreach (var error in result.Errors)
            ModelState.AddModelError(error.Code, error.Description);
        return ValidationProblem(ModelState);
    }

    [Authorize]
    [HttpPost("change-password")]
    public async Task<IActionResult> ChangePassword(ChangePasswordRequest model)
    {
        var user = await userManager.GetUserAsync(User);
        if (user is null) return Unauthorized();

        var result = await userManager.ChangePasswordAsync(user, model.CurrentPassword, model.NewPassword);
        if (result.Succeeded)
        {
            await signInManager.RefreshSignInAsync(user);
            return Ok();
        }

        foreach (var error in result.Errors)
            ModelState.AddModelError(error.Code, error.Description);
        return ValidationProblem(ModelState);
    }

    [HttpPost("logout")]
    public async Task<IActionResult> Logout()
    {
        await signInManager.SignOutAsync();
        return Ok();
    }

    private async Task<string> SendConfirmationEmailAsync(ApplicationUser user)
    {
        var token = await userManager.GenerateEmailConfirmationTokenAsync(user);
        var link = $"{ClientUrl}/confirm-email?email={Uri.EscapeDataString(user.Email!)}&token={Uri.EscapeDataString(token)}";

        await emailSender.SendEmailAsync(user.Email!, "Confirm your email",
            $"<p>Confirm your email address to finish creating your account:</p><p><a href=\"{WebUtility.HtmlEncode(link)}\">Confirm email</a></p>");

        return link;
    }

    // Links are only echoed back to the browser in development, where emails are just logged.
    private string? DevOnly(string? link) => environment.IsDevelopment() ? link : null;
}