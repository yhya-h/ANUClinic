using ANUClinic.Api.Domain;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;

namespace ANUClinic.Api.Features.Admin;

/// <summary>Active patients, for staff booking on behalf of a patient (FR13). Exposes only id, name and email.</summary>
[ApiController]
[Route("api/admin/patients")]
[Authorize(Roles = Roles.Staff)]
public class PatientsController(UserManager<ApplicationUser> userManager) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> List()
    {
        var patients = await userManager.GetUsersInRoleAsync(Roles.Patient);
        return Ok(patients
            .Where(u => u.IsActive)
            .OrderBy(u => u.FullName)
            .Select(u => new PatientOptionDto(u.Id, u.FullName, u.Email ?? string.Empty)));
    }
}
