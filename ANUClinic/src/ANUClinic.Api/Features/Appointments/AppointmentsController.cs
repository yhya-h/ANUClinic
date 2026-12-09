using ANUClinic.Api.Domain;
using ANUClinic.Api.Infrastructure.Persistence;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace ANUClinic.Api.Features.Appointments;

[ApiController]
[Route("api/appointments")]
[Authorize]
public class AppointmentsController(AppDbContext db) : ControllerBase
{
    /// <summary>The caller's own appointments, upcoming and past (FR6). Patients see theirs, doctors see theirs.</summary>
    [HttpGet("mine")]
    [Authorize(Roles = Roles.PatientOrDoctor)]
    public IActionResult Mine()
    {
        // TODO: filter by PatientId or DoctorId == current user id, order by Start.
        return StatusCode(StatusCodes.Status501NotImplemented);
    }

    /// <summary>Book a slot (FR4). Staff may pass PatientId to book on behalf of a patient (FR13).</summary>
    [HttpPost]
    [Authorize(Roles = Roles.PatientOrStaff)]
    public IActionResult Book(BookAppointmentRequest model)
    {
        // TODO: check the slot is one of the doctor's computed free slots, insert the Appointment,
        //       and catch DbUpdateException from the unique (DoctorId, Start) index -> 409 Conflict.
        return StatusCode(StatusCodes.Status501NotImplemented);
    }

    /// <summary>Cancel an upcoming appointment. Patients: their own. Staff: any (FR5, FR13).</summary>
    [HttpPost("{id:int}/cancel")]
    [Authorize(Roles = Roles.PatientOrStaff)]
    public IActionResult Cancel(int id)
    {
        // TODO: set Status = Cancelled (keep the row so history stays intact).
        return StatusCode(StatusCodes.Status501NotImplemented);
    }

    /// <summary>Move an upcoming appointment to another free slot with the same doctor (FR5).</summary>
    [HttpPost("{id:int}/reschedule")]
    [Authorize(Roles = Roles.PatientOrStaff)]
    public IActionResult Reschedule(int id, RescheduleRequest model)
    {
        // TODO: same slot checks as Book, then update Start/End in place.
        return StatusCode(StatusCodes.Status501NotImplemented);
    }
}
