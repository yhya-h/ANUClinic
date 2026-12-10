using ANUClinic.Api.Domain;
using ANUClinic.Api.Features.Appointments;
using ANUClinic.Api.Infrastructure.Extensions;
using ANUClinic.Api.Infrastructure.Persistence;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace ANUClinic.Api.Features.Schedule;

/// <summary>A doctor managing their own working hours and viewing their day.</summary>
[ApiController]
[Route("api/schedule")]
[Authorize(Roles = Roles.Doctor)]
public class ScheduleController(AppDbContext db) : ControllerBase
{
    private const string TimeFormat = "HH:mm";

    [HttpGet("working-hours")]
    public async Task<IActionResult> ListWorkingHours()
    {
        var me = User.GetUserId();
        var rows = await db.WorkingHours.Where(w => w.DoctorId == me).ToListAsync();
        return Ok(rows.OrderBy(w => w.DayOfWeek).ThenBy(w => w.StartTime).Select(ToDto));
    }

    [HttpPost("working-hours")]
    public async Task<IActionResult> AddWorkingHours(WorkingHoursRequest model)
    {
        if (!TryParse(model, out var start, out var end, out var error))
            return Problem(detail: error, statusCode: 400);

        var me = User.GetUserId();
        if (await OverlapsAsync(me, model.DayOfWeek, start, end, ignoreId: null))
            return Problem(detail: "These hours overlap another block on the same day.", statusCode: 409);

        var row = new WorkingHours
        {
            DoctorId = me,
            DayOfWeek = (DayOfWeek)model.DayOfWeek,
            StartTime = start,
            EndTime = end,
            SlotMinutes = model.SlotMinutes,
        };
        db.WorkingHours.Add(row);
        await db.SaveChangesAsync();
        return Ok(ToDto(row));
    }

    [HttpPut("working-hours/{id:int}")]
    public async Task<IActionResult> UpdateWorkingHours(int id, WorkingHoursRequest model)
    {
        if (!TryParse(model, out var start, out var end, out var error))
            return Problem(detail: error, statusCode: 400);

        var me = User.GetUserId();
        var row = await db.WorkingHours.FirstOrDefaultAsync(w => w.Id == id && w.DoctorId == me);
        if (row is null) return NotFound();

        if (await OverlapsAsync(me, model.DayOfWeek, start, end, ignoreId: id))
            return Problem(detail: "These hours overlap another block on the same day.", statusCode: 409);

        row.DayOfWeek = (DayOfWeek)model.DayOfWeek;
        row.StartTime = start;
        row.EndTime = end;
        row.SlotMinutes = model.SlotMinutes;
        await db.SaveChangesAsync();
        return Ok(ToDto(row));
    }

    /// <summary>Existing appointments are not touched; only future slot generation changes.</summary>
    [HttpDelete("working-hours/{id:int}")]
    public async Task<IActionResult> DeleteWorkingHours(int id)
    {
        var me = User.GetUserId();
        var row = await db.WorkingHours.FirstOrDefaultAsync(w => w.Id == id && w.DoctorId == me);
        if (row is null) return NotFound();

        db.WorkingHours.Remove(row);
        await db.SaveChangesAsync();
        return Ok();
    }

    /// <summary>The doctor's active appointments on one day (FR8).</summary>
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

    private static WorkingHoursDto ToDto(WorkingHours w) =>
        new(w.Id, (int)w.DayOfWeek, w.StartTime.ToString(TimeFormat), w.EndTime.ToString(TimeFormat), w.SlotMinutes);

    private static bool TryParse(WorkingHoursRequest m, out TimeOnly start, out TimeOnly end, out string? error)
    {
        end = default;
        error = null;

        if (!TimeOnly.TryParseExact(m.StartTime, TimeFormat, out start)
            || !TimeOnly.TryParseExact(m.EndTime, TimeFormat, out end))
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
            error = "The block is shorter than one slot.";
            return false;
        }
        return true;
    }

    private async Task<bool> OverlapsAsync(string doctorId, int dayOfWeek, TimeOnly start, TimeOnly end, int? ignoreId)
    {
        // A doctor has a handful of blocks per day, so compare in memory instead of relying on TimeOnly SQL translation.
        var day = (DayOfWeek)dayOfWeek;
        var others = await db.WorkingHours
            .Where(w => w.DoctorId == doctorId && w.DayOfWeek == day && w.Id != ignoreId)
            .ToListAsync();
        return others.Any(w => w.StartTime < end && start < w.EndTime);
    }
}
