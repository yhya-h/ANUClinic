using ANUClinic.Api.Infrastructure.Persistence;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace ANUClinic.Api.Features.Appointments;

[ApiController]
[Route("api/doctors")]
[Authorize]
public class DoctorsController(AppDbContext db, SlotService slots) : ControllerBase
{
    /// <summary>Active doctors a patient can book with.</summary>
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

    /// <summary>Free slots for one doctor on one day (FR3/FR4).</summary>
    [HttpGet("{doctorId}/slots")]
    public async Task<IActionResult> Slots(string doctorId, [FromQuery] DateOnly date)
    {
        var exists = await db.DoctorProfiles.AnyAsync(d => d.UserId == doctorId && d.User.IsActive);
        if (!exists) return NotFound();

        return Ok(await slots.GetFreeSlotsAsync(doctorId, date));
    }
}
