using ANUClinic.Api.Domain;
using ANUClinic.Api.Infrastructure.Persistence;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace ANUClinic.Api.Features.Admin;

/// <summary>Clinic-wide view of appointments for staff (FR13). Booking and cancelling on behalf of patients reuse /api/appointments.</summary>
[ApiController]
[Route("api/admin/appointments")]
[Authorize(Roles = Roles.Staff)]
public class AdminAppointmentsController(AppDbContext db) : ControllerBase
{
    [HttpGet]
    public IActionResult List([FromQuery] string? doctorId, [FromQuery] DateOnly? date) =>
        StatusCode(StatusCodes.Status501NotImplemented); // TODO: filter by doctor and/or day
}
