using System.Security.Claims;

namespace ANUClinic.Api.Infrastructure.Extensions;

public static class ClaimsPrincipalExtensions
{
    /// <summary>The signed-in user's id. Only call on endpoints marked [Authorize].</summary>
    public static string GetUserId(this ClaimsPrincipal user) =>
        user.FindFirstValue(ClaimTypes.NameIdentifier)
        ?? throw new InvalidOperationException("No signed-in user.");
}
