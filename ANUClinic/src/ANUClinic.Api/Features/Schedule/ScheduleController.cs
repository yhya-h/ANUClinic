using System.Globalization;
using ANUClinic.Api.Domain;
using ANUClinic.Api.Features.Appointments;
using ANUClinic.Api.Infrastructure.Clinic;
using ANUClinic.Api.Infrastructure.Extensions;
using ANUClinic.Api.Infrastructure.Persistence;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace ANUClinic.Api.Features.Schedule;

/// <summary>
/// A doctor publishing their own dated availability (FR7) and running their day (FR8).
/// Changing availability never moves a booked appointment; changes that would strand one are refused.
/// </summary>
[ApiController]
[Route("api/schedule")]
[Authorize(Roles = Roles.Doctor)]
public class ScheduleController(AppDbContext db, ClinicClock clock) : ControllerBase
{
    private const string TimeFormat = "HH:mm";

    /// <summary>The doctor's blocks between two dates. Defaults to this clinic week and the next.</summary>
    [HttpGet("availability")]
    public async Task<IActionResult> ListAvailability([FromQuery] DateOnly? from, [FromQuery] DateOnly? to)
    {
        var start = from ?? clock.WeekStartOf(clock.Today);
        var end = to ?? start.AddDays(13);
        var me = User.GetUserId();

        var blocks = await db.AvailabilityBlocks
            .Where(b => b.DoctorId == me && b.Date >= start && b.Date <= end)
            .ToListAsync();
        var bookings = await ActiveBookingsAsync(me, start, end);

        return Ok(blocks
            .OrderBy(b => b.Date).ThenBy(b => b.StartTime)
            .Select(b => ToDto(b, bookings.Count(a => Inside(a, b)))));
    }

    /// <summary>Publish the same hours on several dates (e.g. Saturday to Thursday). All or nothing.</summary>
    [HttpPost("availability")]
    public async Task<IActionResult> Publish(PublishAvailabilityRequest model)
    {
        if (!TryParse(model, out var startTime, out var endTime, out var error))
            return Problem(detail: error, statusCode: 400);

        var dates = model.Dates.Distinct().Order().ToList();
        if (dates.Any(d => d < clock.Today))
            return Problem(detail: "You can't publish hours for a day that has passed.", statusCode: 400);

        var me = User.GetUserId();
        var existing = await db.AvailabilityBlocks
            .Where(b => b.DoctorId == me && dates.Contains(b.Date))
            .ToListAsync();
        var clashes = dates
            .Where(d => existing.Any(b => b.Date == d && b.StartTime < endTime && startTime < b.EndTime))
            .ToList();
        if (clashes.Count > 0)
            return Problem(
                detail: $"These hours overlap hours you already published on {string.Join(", ", clashes.Select(FormatDay))}. Edit that day instead.",
                statusCode: 409);

        var created = dates.Select(d => new AvailabilityBlock
        {
            DoctorId = me,
            Date = d,
            StartTime = startTime,
            EndTime = endTime,
            SlotMinutes = model.SlotMinutes,
        }).ToList();
        db.AvailabilityBlocks.AddRange(created);
        await db.SaveChangesAsync();

        return Ok(created.Select(b => ToDto(b, 0)));
    }

    /// <summary>Change one day's hours or slot length. Booked students must still fit inside the new hours.</summary>
    [HttpPut("availability/{id:int}")]
    public async Task<IActionResult> UpdateAvailability(int id, AvailabilityHours model)
    {
        if (!TryParse(model, out var startTime, out var endTime, out var error))
            return Problem(detail: error, statusCode: 400);

        var me = User.GetUserId();
        var block = await db.AvailabilityBlocks.FirstOrDefaultAsync(b => b.Id == id && b.DoctorId == me);
        if (block is null) return NotFound();
        if (block.Date < clock.Today)
            return Problem(detail: "This day has passed.", statusCode: 400);

        var others = await db.AvailabilityBlocks
            .Where(b => b.DoctorId == me && b.Date == block.Date && b.Id != id)
            .ToListAsync();
        if (others.Any(b => b.StartTime < endTime && startTime < b.EndTime))
            return Problem(detail: "These hours overlap other hours on the same day.", statusCode: 409);

        var bookings = (await ActiveBookingsAsync(me, block.Date, block.Date)).Where(a => Inside(a, block)).ToList();
        var newStart = block.Date.ToDateTime(startTime);
        var newEnd = block.Date.ToDateTime(endTime);
        var stranded = bookings.Count(a => a.Start < newStart || a.End > newEnd);
        if (stranded > 0)
            return Problem(detail: StrandedMessage(stranded, "fall outside the new hours"), statusCode: 409);

        block.StartTime = startTime;
        block.EndTime = endTime;
        block.SlotMinutes = model.SlotMinutes;
        await db.SaveChangesAsync();
        return Ok(ToDto(block, bookings.Count));
    }

    /// <summary>Close one day (or one block). Refused while students are booked in it.</summary>
    [HttpDelete("availability/{id:int}")]
    public async Task<IActionResult> DeleteAvailability(int id)
    {
        var me = User.GetUserId();
        var block = await db.AvailabilityBlocks.FirstOrDefaultAsync(b => b.Id == id && b.DoctorId == me);
        if (block is null) return NotFound();

        var booked = (await ActiveBookingsAsync(me, block.Date, block.Date)).Count(a => Inside(a, block));
        if (booked > 0)
            return Problem(detail: StrandedMessage(booked, "are booked in these hours"), statusCode: 409);

        db.AvailabilityBlocks.Remove(block);
        await db.SaveChangesAsync();
        return Ok();
    }

    /// <summary>Copy last week's hours into the given week, on days that haven't passed and have nothing published yet.</summary>
    [HttpPost("availability/copy-previous-week")]
    public async Task<IActionResult> CopyPreviousWeek(CopyWeekRequest model)
    {
        if (model.WeekStart.DayOfWeek != clock.Options.WeekStartsOn)
            return Problem(detail: $"A week starts on {clock.Options.WeekStartsOn}.", statusCode: 400);

        var me = User.GetUserId();
        var sourceStart = model.WeekStart.AddDays(-7);
        var weekEnd = model.WeekStart.AddDays(6);

        var source = await db.AvailabilityBlocks
            .Where(b => b.DoctorId == me && b.Date >= sourceStart && b.Date < model.WeekStart)
            .ToListAsync();
        if (source.Count == 0)
            return Problem(detail: "You published nothing the week before.", statusCode: 400);

        var filledDates = await db.AvailabilityBlocks
            .Where(b => b.DoctorId == me && b.Date >= model.WeekStart && b.Date <= weekEnd)
            .Select(b => b.Date)
            .Distinct()
            .ToListAsync();

        var created = 0;
        var skipped = 0;
        foreach (var b in source)
        {
            var date = b.Date.AddDays(7);
            if (date < clock.Today || filledDates.Contains(date))
            {
                skipped++;
                continue;
            }
            db.AvailabilityBlocks.Add(new AvailabilityBlock
            {
                DoctorId = me,
                Date = date,
                StartTime = b.StartTime,
                EndTime = b.EndTime,
                SlotMinutes = b.SlotMinutes,
            });
            created++;
        }
        await db.SaveChangesAsync();
        return Ok(new CopyWeekResult(created, skipped));
    }

    /// <summary>The doctor's appointments on one day, cancelled ones left out (FR8).</summary>
    [HttpGet("appointments")]
    public async Task<IActionResult> AppointmentsOn([FromQuery] DateOnly date)
    {
        var me = User.GetUserId();
        var dayStart = date.ToDateTime(TimeOnly.MinValue);
        var dayEnd = dayStart.AddDays(1);

        var rows = await db.Appointments
            .Include(a => a.Doctor)
            .Include(a => a.Patient)
            .Where(a => a.DoctorId == me
                        && a.Status != AppointmentStatus.Cancelled
                        && a.Start >= dayStart && a.Start < dayEnd)
            .OrderBy(a => a.Start)
            .ToListAsync();
        return Ok(rows.Select(AppointmentDto.From));
    }

    /// <summary>Mark that the student didn't come. Allowed from Clinic:NoShowAfterMinutes after the start.</summary>
    [HttpPost("appointments/{id:int}/no-show")]
    public async Task<IActionResult> MarkNoShow(int id)
    {
        var me = User.GetUserId();
        var appointment = await db.Appointments.FirstOrDefaultAsync(a => a.Id == id && a.DoctorId == me);
        if (appointment is null) return NotFound();
        if (appointment.Status != AppointmentStatus.Booked)
            return Problem(detail: "Only a booked appointment can be marked as a no-show.", statusCode: 400);

        var allowedFrom = appointment.Start.AddMinutes(clock.Options.NoShowAfterMinutes);
        if (clock.Now < allowedFrom)
            return Problem(detail: $"You can mark a no-show from {allowedFrom:HH:mm}.", statusCode: 400);

        appointment.Status = AppointmentStatus.NoShow;
        await db.SaveChangesAsync();

        var saved = await db.Appointments.Include(a => a.Doctor).Include(a => a.Patient).FirstAsync(a => a.Id == id);
        return Ok(AppointmentDto.From(saved));
    }

    private Task<List<Appointment>> ActiveBookingsAsync(string doctorId, DateOnly from, DateOnly to)
    {
        var rangeStart = from.ToDateTime(TimeOnly.MinValue);
        var rangeEnd = to.AddDays(1).ToDateTime(TimeOnly.MinValue);
        return db.Appointments
            .Where(a => a.DoctorId == doctorId && a.Status == AppointmentStatus.Booked
                        && a.Start >= rangeStart && a.Start < rangeEnd)
            .ToListAsync();
    }

    private static bool Inside(Appointment a, AvailabilityBlock b) =>
        DateOnly.FromDateTime(a.Start) == b.Date
        && a.Start >= b.Date.ToDateTime(b.StartTime)
        && a.Start < b.Date.ToDateTime(b.EndTime);

    private static string StrandedMessage(int count, string what) =>
        $"{count} booked {(count == 1 ? "student" : "students")} {what}. Appointments are never moved automatically: " +
        "they have to reschedule or cancel first, or an admin can cancel them.";

    private static string FormatDay(DateOnly d) => d.ToString("ddd d MMM", CultureInfo.InvariantCulture);

    private static AvailabilityDto ToDto(AvailabilityBlock b, int bookedCount) =>
        new(b.Id, b.Date, b.StartTime.ToString(TimeFormat, CultureInfo.InvariantCulture),
            b.EndTime.ToString(TimeFormat, CultureInfo.InvariantCulture), b.SlotMinutes, bookedCount);

    private static bool TryParse(AvailabilityHours m, out TimeOnly start, out TimeOnly end, out string? error)
    {
        end = default;
        error = null;

        if (!TimeOnly.TryParseExact(m.StartTime, TimeFormat, CultureInfo.InvariantCulture, DateTimeStyles.None, out start)
            || !TimeOnly.TryParseExact(m.EndTime, TimeFormat, CultureInfo.InvariantCulture, DateTimeStyles.None, out end))
        {
            error = "Times must be in HH:mm format.";
            return false;
        }
        if (end <= start)
        {
            error = "End time must be after start time.";
            return false;
        }
        if ((end - start).TotalMinutes < m.SlotMinutes)
        {
            error = "The hours are shorter than one appointment.";
            return false;
        }
        return true;
    }
}
