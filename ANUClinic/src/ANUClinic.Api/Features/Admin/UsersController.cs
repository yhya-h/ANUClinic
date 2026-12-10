using ANUClinic.Api.Domain;
using ANUClinic.Api.Infrastructure.Persistence;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace ANUClinic.Api.Features.Admin;

/// <summary>Account management. Admin only. Students register themselves; doctors and admins are created here.</summary>
[ApiController]
[Route("api/admin/users")]
[Authorize(Roles = Roles.Admin)]
public class UsersController(UserManager<ApplicationUser> userManager, AppDbContext db) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> List()
    {
        var users = await userManager.Users.OrderBy(u => u.FullName).ToListAsync();

        var result = new List<UserDto>();
        foreach (var u in users)
            result.Add(await ToDto(u));
        return Ok(result);
    }

    [HttpPost]
    public async Task<IActionResult> Create(CreateUserRequest model)
    {
        if (!Roles.All.Contains(model.Role))
            return Problem(detail: "Unknown role.", statusCode: 400);

        if (model.Role == Roles.Doctor && string.IsNullOrWhiteSpace(model.Specialty))
            return Problem(detail: "Specialty is required for doctors.", statusCode: 400);

        var user = new ApplicationUser
        {
            FullName = model.FullName.Trim(),
            Email = model.Email,
            UserName = model.Email,
            EmailConfirmed = true, // created by an admin, no confirmation email round trip
        };

        var result = await userManager.CreateAsync(user, model.Password);
        if (!result.Succeeded)
            return IdentityProblem(result);

        var roleResult = await userManager.AddToRoleAsync(user, model.Role);
        if (!roleResult.Succeeded)
        {
            await userManager.DeleteAsync(user); // nothing references a brand new user yet
            return IdentityProblem(roleResult);
        }

        if (model.Role == Roles.Doctor)
        {
            db.DoctorProfiles.Add(new DoctorProfile { UserId = user.Id, Specialty = model.Specialty!.Trim() });
            await db.SaveChangesAsync();
        }

        return Ok(await ToDto(user));
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> Update(string id, UpdateUserRequest model)
    {
        var user = await userManager.FindByIdAsync(id);
        if (user is null) return NotFound();
        if (!model.IsActive && IsSelf(id))
            return Problem(detail: "You cannot deactivate your own account.", statusCode: 400);

        user.FullName = model.FullName.Trim();
        user.IsActive = model.IsActive;

        var result = await userManager.UpdateAsync(user);
        if (!result.Succeeded) return IdentityProblem(result);

        if (!user.IsActive)
            await userManager.UpdateSecurityStampAsync(user);

        return Ok(await ToDto(user));
    }

    /// <summary>Soft-delete: sets IsActive = false (FR12).</summary>
    [HttpPost("{id}/deactivate")]
    public async Task<IActionResult> Deactivate(string id)
    {
        var user = await userManager.FindByIdAsync(id);
        if (user is null) return NotFound();
        if (IsSelf(id))
            return Problem(detail: "You cannot deactivate your own account.", statusCode: 400);

        user.IsActive = false;
        var result = await userManager.UpdateAsync(user);
        if (!result.Succeeded) return IdentityProblem(result);

        await userManager.UpdateSecurityStampAsync(user); // invalidates their signed-in cookie
        return Ok();
    }

    private bool IsSelf(string id) => userManager.GetUserId(User) == id;

    private async Task<UserDto> ToDto(ApplicationUser u) =>
        new(u.Id, u.Email ?? string.Empty, u.FullName, await userManager.GetRolesAsync(u), u.IsActive);

    private ActionResult IdentityProblem(IdentityResult result)
    {
        foreach (var error in result.Errors)
            ModelState.AddModelError(error.Code, error.Description);
        return ValidationProblem(ModelState);
    }
}
