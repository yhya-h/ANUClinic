using ANUClinic.Api.Domain;
using ANUClinic.Api.Infrastructure.Extensions;
using ANUClinic.Api.Infrastructure.Persistence;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace ANUClinic.Api.Features.Appointments;

[ApiController]
[Route("api/appointments")]
[Authorize]
public class AppointmentsController(
    AppDbContext db,
    SlotService slots,
    UserManager<ApplicationUser> userManager) : ControllerBase
{
    private bool IsStaff => User.IsInRole(Roles.Admin) || User.IsInRole(Roles.Receptionist);

    /// <summary>The caller's own appointments, upcoming and past (FR6). Patients see theirs, doctors see theirs.</summary>
    [HttpGet("mine")]
    [Authorize(Roles = Roles.PatientOrDoctor)]
    public async Task<IActionResult> Mine()
    {
        var me = User.GetUserId();
        var rows = await db.Appointments
            .Include(a => a.Doctor)
            .Include(a => a.Patient)
            .Where(a => a.PatientId == me || a.DoctorId == me)
            .OrderBy(a => a.Start)
            .ToListAsync();
        return Ok(rows.Select(AppointmentDto.From));
    }

    /// <summary>Book a slot (FR4). Staff may pass PatientId to book on behalf of a patient (FR13).</summary>
    [HttpPost]
    [Authorize(Roles = Roles.PatientOrStaff)]
    public async Task<IActionResult> Book(BookAppointmentRequest model)
    {
        var patientId = User.IsInRole(Roles.Patient) ? User.GetUserId() : model.PatientId;
        if (string.IsNullOrWhiteSpace(patientId))
            return Problem(detail: "PatientId is required when booking on behalf of a patient.", statusCode: 400);

        var patient = await userManager.FindByIdAsync(patientId);
        if (patient is null || !patient.IsActive || !await userManager.IsInRoleAsync(patient, Roles.Patient))
            return Problem(detail: "Patient not found.", statusCode: 400);

        var doctorActive = await db.DoctorProfiles.AnyAsync(d => d.UserId == model.DoctorId && d.User.IsActive);
        if (!doctorActive) return Problem(detail: "Doctor not found.", statusCode: 400);

        var slot = await slots.FindFreeSlotAsync(model.DoctorId, model.Start);
        if (slot is null)
            return Problem(detail: "That time slot is not available.", statusCode: 409);

        if (await PatientBusyAsync(patientId, slot, ignoreId: null))
            return Problem(detail: "You already have an appointment at that time.", statusCode: 409);

        var appointment = new Appointment
        {
            DoctorId = model.DoctorId,
            PatientId = patientId,
            Start = slot.Start,
            End = slot.End,
            Reason = model.Reason?.Trim(),
        };
        db.Appointments.Add(appointment);

        if (!await TrySaveAsync())
            return Problem(detail: "That time slot was just taken. Please pick another.", statusCode: 409);

        return Ok(await LoadDtoAsync(appointment.Id));
    }

    /// <summary>Cancel an upcoming appointment. Patients: their own. Staff: any (FR5, FR13).</summary>
    [HttpPost("{id:int}/cancel")]
    [Authorize(Roles = Roles.PatientOrStaff)]
    public async Task<IActionResult> Cancel(int id)
    {
        var appointment = await FindAccessibleAsync(id);
        if (appointment is null) return NotFound();
        if (!IsUpcomingBooked(appointment))
            return Problem(detail: "Only upcoming booked appointments can be cancelled.", statusCode: 400);

        appointment.Status = AppointmentStatus.Cancelled; // keep the row so history stays intact
        await db.SaveChangesAsync();
        return Ok();
    }

    /// <summary>Move an upcoming appointment to another free slot with the same doctor (FR5).</summary>
    [HttpPost("{id:int}/reschedule")]
    [Authorize(Roles = Roles.PatientOrStaff)]
    public async Task<IActionResult> Reschedule(int id, RescheduleRequest model)
    {
        var appointment = await FindAccessibleAsync(id);
        if (appointment is null) return NotFound();
        if (!IsUpcomingBooked(appointment))
            return Problem(detail: "Only upcoming booked appointments can be rescheduled.", statusCode: 400);

        var slot = await slots.FindFreeSlotAsync(appointment.DoctorId, model.NewStart);
        if (slot is null)
            return Problem(detail: "That time slot is not available.", statusCode: 409);

        if (await PatientBusyAsync(appointment.PatientId, slot, ignoreId: id))
            return Problem(detail: "You already have an appointment at that time.", statusCode: 409);

        appointment.Start = slot.Start;
        appointment.End = slot.End;

        if (!await TrySaveAsync())
            return Problem(detail: "That time slot was just taken. Please pick another.", statusCode: 409);

        return Ok(await LoadDtoAsync(id));
    }

    private static bool IsUpcomingBooked(Appointment a) =>
        a.Status == AppointmentStatus.Booked && a.Start > DateTime.Now;

    /// <summary>The appointment if it exists and the caller may act on it (staff: any; patient: own). Otherwise null, so callers answer 404.</summary>
    private async Task<Appointment?> FindAccessibleAsync(int id)
    {
        var appointment = await db.Appointments.FirstOrDefaultAsync(a => a.Id == id);
        if (appointment is null) return null;
        return IsStaff || appointment.PatientId == User.GetUserId() ? appointment : null;
    }

    private Task<bool> PatientBusyAsync(string patientId, SlotDto slot, int? ignoreId) =>
        db.Appointments.AnyAsync(a => a.PatientId == patientId
                                      && a.Status == AppointmentStatus.Booked
                                      && a.Id != ignoreId
                                      && a.Start < slot.End && slot.Start < a.End);

    /// <summary>Saves, turning the unique (DoctorId, Start) index violation (a lost race) into false.</summary>
    private async Task<bool> TrySaveAsync()
    {
        try
        {
            await db.SaveChangesAsync();
            return true;
        }
        catch (DbUpdateException)
        {
            return false;
        }
    }

    private async Task<AppointmentDto> LoadDtoAsync(int id)
    {
        var a = await db.Appointments
            .Include(x => x.Doctor)
            .Include(x => x.Patient)
            .FirstAsync(x => x.Id == id);
        return AppointmentDto.From(a);
    }
}
