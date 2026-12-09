using ANUClinic.Api.Infrastructure.Persistence;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace ANUClinic.Api.Features.Appointments;

[ApiController]
[Route("api/doctors")]
[Authorize]
public class DoctorsController(AppDbContext db) : ControllerBase
{
    /// <summary>Active doctors a patient can book with.</summary>
    [HttpGet]
    public Task<IActionResult> List()
    {
        // TODO: db.DoctorProfiles.Where(d => d.User.IsActive) -> DoctorSummaryDto
        return NotImplementedAsync();
    }

    /// <summary>Free slots for one doctor on one day (FR3/FR4).</summary>
    [HttpGet("{doctorId}/slots")]
    public Task<IActionResult> Slots(string doctorId, [FromQuery] DateOnly date)
    {
        // TODO: take the doctor's WorkingHours for date.DayOfWeek, cut each block into SlotMinutes pieces,
        //       drop pieces that overlap a non-cancelled Appointment, and drop pieces in the past.
        return NotImplementedAsync();
    }

    private Task<IActionResult> NotImplementedAsync() =>
        Task.FromResult<IActionResult>(StatusCode(StatusCodes.Status501NotImplemented));
}
