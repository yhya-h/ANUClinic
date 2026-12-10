using ANUClinic.Api.Domain;
using ANUClinic.Api.Infrastructure.Clinic;
using ANUClinic.Api.Infrastructure.Extensions;
using ANUClinic.Api.Infrastructure.Persistence;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace ANUClinic.Api.Features.Appointments;

/// <summary>
/// Student booking. Rules enforced here:
/// - booking, cancelling and rescheduling only inside the booking window (18:00-00:00 by default; admins are exempt from it when cancelling)
/// - only days of the current clinic week (ClinicClock.BookableDates)
/// - one upcoming appointment per student
/// - the health profile must be filled before the first booking
/// - students never pick a doctor; the server assigns whichever doctor is free at that time
/// </summary>
[ApiController]
[Route("api/appointments")]
[Authorize]
public class AppointmentsController(AppDbContext db, SlotService slots, ClinicClock clock) : ControllerBase
{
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

    /// <summary>Free times for the rest of the clinic week, merged across doctors (FR3). Shown even when the window is closed.</summary>
    [HttpGet("slots")]
    [Authorize(Roles = Roles.Patient)]
    public async Task<IActionResult> Slots()
    {
        var (from, to) = clock.BookableDates;
        var free = await slots.GetFreeDoctorSlotsAsync(from, to);
        return Ok(new BookingSlotsDto(
            clock.IsBookingOpen,
            ClinicClock.FormatTime(clock.Options.BookingOpensAt),
            ClinicClock.FormatTime(clock.Options.BookingClosesAt),
            from,
            to,
            SlotService.MergeForStudents(free)));
    }

    /// <summary>Book a time (FR4). The doctor is assigned here.</summary>
    [HttpPost]
    [Authorize(Roles = Roles.Patient)]
    public async Task<IActionResult> Book(BookAppointmentRequest model)
    {
        var me = User.GetUserId();
        if (!clock.IsBookingOpen) return WindowClosed();

        if (!await db.StudentProfiles.AnyAsync(p => p.UserId == me))
            return Problem(detail: "Please complete your health profile before booking.", statusCode: 400);

        var now = clock.Now;
        if (await db.Appointments.AnyAsync(a => a.PatientId == me && a.Status == AppointmentStatus.Booked && a.Start > now))
            return Problem(detail: "You already have an upcoming appointment. Reschedule or cancel it instead of booking another.", statusCode: 400);

        if (!clock.IsBookable(DateOnly.FromDateTime(model.Start)))
            return Problem(detail: "You can only book days in the current clinic week.", statusCode: 400);

        var reason = model.Reason.Trim();
        foreach (var slot in await slots.FindFreeAtAsync(model.Start))
        {
            var appointment = new Appointment
            {
                DoctorId = slot.DoctorId,
                PatientId = me,
                Start = slot.Start,
                End = slot.End,
                Reason = reason,
            };
            db.Appointments.Add(appointment);

            if (await TrySaveAsync())
                return Ok(await LoadDtoAsync(appointment.Id));

            // Lost a race for this doctor's slot; try the next free doctor at the same time.
            db.Entry(appointment).State = EntityState.Detached;
        }

        return Problem(detail: "That time was just taken. Please pick another.", statusCode: 409);
    }

    /// <summary>Cancel an upcoming appointment. Patients: their own, inside the window. Admins: any, any time (FR5, FR13).</summary>
    [HttpPost("{id:int}/cancel")]
    [Authorize(Roles = Roles.PatientOrAdmin)]
    public async Task<IActionResult> Cancel(int id)
    {
        var isAdmin = User.IsInRole(Roles.Admin);
        var appointment = await db.Appointments.FirstOrDefaultAsync(a => a.Id == id);
        if (appointment is null || (!isAdmin && appointment.PatientId != User.GetUserId())) return NotFound();

        if (!isAdmin && !clock.IsBookingOpen) return WindowClosed();
        if (!IsUpcomingBooked(appointment))
            return Problem(detail: "Only upcoming booked appointments can be cancelled.", statusCode: 400);

        appointment.Status = AppointmentStatus.Cancelled; // keep the row so history stays intact; the slot reopens
        await db.SaveChangesAsync();
        return Ok();
    }

    /// <summary>Move the student's upcoming appointment to another free time this week (FR5). The doctor may change.</summary>
    [HttpPost("{id:int}/reschedule")]
    [Authorize(Roles = Roles.Patient)]
    public async Task<IActionResult> Reschedule(int id, RescheduleRequest model)
    {
        var appointment = await db.Appointments.FirstOrDefaultAsync(a => a.Id == id && a.PatientId == User.GetUserId());
        if (appointment is null) return NotFound();

        if (!clock.IsBookingOpen) return WindowClosed();
        if (!IsUpcomingBooked(appointment))
            return Problem(detail: "Only upcoming booked appointments can be rescheduled.", statusCode: 400);
        if (appointment.Start == model.NewStart)
            return Problem(detail: "Pick a different time.", statusCode: 400);
        if (!clock.IsBookable(DateOnly.FromDateTime(model.NewStart)))
            return Problem(detail: "You can only book days in the current clinic week.", statusCode: 400);

        // Keep the same doctor when they are free at the new time.
        foreach (var slot in await slots.FindFreeAtAsync(model.NewStart, preferDoctorId: appointment.DoctorId))
        {
            appointment.DoctorId = slot.DoctorId;
            appointment.Start = slot.Start;
            appointment.End = slot.End;

            if (await TrySaveAsync())
                return Ok(await LoadDtoAsync(id));
        }

        return Problem(detail: "That time was just taken. Please pick another.", statusCode: 409);
    }

    private bool IsUpcomingBooked(Appointment a) =>
        a.Status == AppointmentStatus.Booked && a.Start > clock.Now;

    private ObjectResult WindowClosed() =>
        Problem(detail: $"Appointments can only be booked, changed or cancelled between {clock.WindowText}.", statusCode: 403);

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
