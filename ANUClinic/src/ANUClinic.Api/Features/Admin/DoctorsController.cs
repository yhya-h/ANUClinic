using ANUClinic.Api.Domain;
using ANUClinic.Api.Infrastructure.Persistence;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace ANUClinic.Api.Features.Admin;

/// <summary>Active doctors, for the admin's appointment filter. Students never pick a doctor.</summary>
[ApiController]
[Route("api/admin/doctors")]
[Authorize(Roles = Roles.Admin)]
public class DoctorsController(AppDbContext db) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> List()
    {
        var doctors = await db.DoctorProfiles
            .Where(d => d.User.IsActive)
            .OrderBy(d => d.User.FullName)
            .Select(d => new DoctorSummaryDto(d.UserId, d.User.FullName, d.Specialty))
            .ToListAsync();
        return Ok(doctors);
    }
}
