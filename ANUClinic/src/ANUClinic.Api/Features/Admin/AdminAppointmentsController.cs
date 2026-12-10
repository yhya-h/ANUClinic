using ANUClinic.Api.Domain;
using ANUClinic.Api.Features.Appointments;
using ANUClinic.Api.Infrastructure.Clinic;
using ANUClinic.Api.Infrastructure.Persistence;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace ANUClinic.Api.Features.Admin;

/// <summary>Clinic-wide view of appointments for the admin (FR13). Cancelling reuses POST /api/appointments/{id}/cancel.</summary>
[ApiController]
[Route("api/admin/appointments")]
[Authorize(Roles = Roles.Admin)]
public class AdminAppointmentsController(AppDbContext db, ClinicClock clock) : ControllerBase
{
    /// <summary>With a date: that day. Without: everything from today onward. Optionally for one doctor.</summary>
    [HttpGet]
    public async Task<IActionResult> List([FromQuery] string? doctorId, [FromQuery] DateOnly? date)
    {
        var query = db.Appointments.Include(a => a.Doctor).Include(a => a.Patient).AsQueryable();

        if (!string.IsNullOrWhiteSpace(doctorId))
            query = query.Where(a => a.DoctorId == doctorId);

        if (date is { } day)
        {
            var dayStart = day.ToDateTime(TimeOnly.MinValue);
            query = query.Where(a => a.Start >= dayStart && a.Start < dayStart.AddDays(1));
        }
        else
        {
            var today = clock.Today.ToDateTime(TimeOnly.MinValue);
            query = query.Where(a => a.Start >= today);
        }

        var rows = await query.OrderBy(a => a.Start).ToListAsync();
        return Ok(rows.Select(AppointmentDto.From));
    }
}
