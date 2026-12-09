using ANUClinic.Api.Domain;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;

namespace ANUClinic.Api.Features.Admin;

/// <summary>Account management for admins and receptionists (FR12).</summary>
[ApiController]
[Route("api/admin/users")]
[Authorize(Roles = Roles.Staff)]
public class UsersController(UserManager<ApplicationUser> userManager) : ControllerBase
{
    [HttpGet]
    public IActionResult List() => StatusCode(StatusCodes.Status501NotImplemented); // TODO: UserDto incl. roles

    [HttpPost]
    public IActionResult Create(CreateUserRequest model)
    {
        // TODO: only Admin may create Admin/Receptionist; create user with EmailConfirmed = true,
        //       add the role, and for Doctor also insert a DoctorProfile.
        return StatusCode(StatusCodes.Status501NotImplemented);
    }

    [HttpPut("{id}")]
    public IActionResult Update(string id, UpdateUserRequest model) =>
        StatusCode(StatusCodes.Status501NotImplemented); // TODO

    /// <summary>Soft-delete: sets IsActive = false (FR12).</summary>
    [HttpPost("{id}/deactivate")]
    public IActionResult Deactivate(string id) =>
        StatusCode(StatusCodes.Status501NotImplemented); // TODO: also stop an admin deactivating themselves
}
