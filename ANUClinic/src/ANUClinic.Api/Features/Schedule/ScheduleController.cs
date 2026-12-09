using ANUClinic.Api.Domain;
using ANUClinic.Api.Infrastructure.Persistence;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace ANUClinic.Api.Features.Schedule;

/// <summary>A doctor managing their own working hours and viewing their day.</summary>
[ApiController]
[Route("api/schedule")]
[Authorize(Roles = Roles.Doctor)]
public class ScheduleController(AppDbContext db) : ControllerBase
{
    [HttpGet("working-hours")]
    public IActionResult ListWorkingHours() => StatusCode(StatusCodes.Status501NotImplemented); // TODO

    [HttpPost("working-hours")]
    public IActionResult AddWorkingHours(WorkingHoursRequest model)
    {
        // TODO: parse the TimeOnly values, require End > Start, reject overlap with the doctor's other blocks that day.
        return StatusCode(StatusCodes.Status501NotImplemented);
    }

    [HttpPut("working-hours/{id:int}")]
    public IActionResult UpdateWorkingHours(int id, WorkingHoursRequest model) =>
        StatusCode(StatusCodes.Status501NotImplemented); // TODO: only the owner's rows

    [HttpDelete("working-hours/{id:int}")]
    public IActionResult DeleteWorkingHours(int id) =>
        StatusCode(StatusCodes.Status501NotImplemented); // TODO: existing appointments keep their rows

    /// <summary>The doctor's appointments on one day (FR8).</summary>
    [HttpGet("appointments")]
    public IActionResult AppointmentsOn([FromQuery] DateOnly date) =>
        StatusCode(StatusCodes.Status501NotImplemented); // TODO
}
