using ANUClinic.Api.Domain;
using ANUClinic.Api.Features.Appointments;
using ANUClinic.Api.Infrastructure.Clinic;
using ANUClinic.Api.Infrastructure.Extensions;
using ANUClinic.Api.Infrastructure.Persistence;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace ANUClinic.Api.Features.Dashboard;

// Mirrors src/ANUClinic.Web/src/features/dashboard/types.ts
public record DayCountsDto(int Total, int Waiting, int Completed, int NoShows, int Cancelled, int NeedsAction);

public record DoctorDayDto(string DoctorId, string DoctorName, DayCountsDto Counts, AppointmentDto? Next);

public record DashboardDto(
    DateOnly Date,
    DateTime Now,
    int NoShowAfterMinutes,
    DayCountsDto Today,
    // The appointment happening now, or the next one today. Null when the day is done.
    AppointmentDto? Next,
    // Today's appointments, cancelled ones included.
    IReadOnlyList<AppointmentDto> Appointments,
    // No-shows in the current clinic week so far.
    int NoShowsThisWeek,
    // Admin only: one row per doctor with a booking today. Empty for doctors.
    IReadOnlyList<DoctorDayDto> Doctors);

/// <summary>Today at a glance. Doctors see their own day; admins see the whole clinic and a row per doctor.</summary>
[ApiController]
[Route("api/dashboard")]
[Authorize(Roles = Roles.DoctorOrAdmin)]
public class DashboardController(AppDbContext db, ClinicClock clock) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> Get()
    {
        var isAdmin = User.IsInRole(Roles.Admin);
        var me = User.GetUserId();
        var now = clock.Now;
        var today = clock.Today;
        var dayStart = today.ToDateTime(TimeOnly.MinValue);
        var weekStart = clock.WeekStartOf(today).ToDateTime(TimeOnly.MinValue);

        var scope = db.Appointments.AsQueryable();
        if (!isAdmin) scope = scope.Where(a => a.DoctorId == me);

        var rows = await scope
            .Include(a => a.Doctor)
            .Include(a => a.Patient)
            .Where(a => a.Start >= dayStart && a.Start < dayStart.AddDays(1))
            .OrderBy(a => a.Start)
            .ToListAsync();

        var noShowsThisWeek = await scope.CountAsync(a =>
            a.Status == AppointmentStatus.NoShow && a.Start >= weekStart && a.Start < now);

        var doctors = isAdmin
            ? rows.GroupBy(a => a.DoctorId)
                .Select(g => new DoctorDayDto(g.Key, g.First().Doctor.FullName, Count(g.ToList(), now), NextOf(g, now)))
                .OrderBy(d => d.DoctorName)
                .ToList()
            : [];

        return Ok(new DashboardDto(
            today, now, clock.Options.NoShowAfterMinutes,
            Count(rows, now), NextOf(rows, now),
            rows.Select(AppointmentDto.From).ToList(),
            noShowsThisWeek, doctors));
    }

    private static DayCountsDto Count(List<Appointment> rows, DateTime now)
    {
        var active = rows.Where(a => a.Status != AppointmentStatus.Cancelled).ToList();
        return new DayCountsDto(
            Total: active.Count,
            Waiting: active.Count(a => a.Status == AppointmentStatus.Booked && a.End > now),
            Completed: active.Count(a => a.Status == AppointmentStatus.Completed),
            NoShows: active.Count(a => a.Status == AppointmentStatus.NoShow),
            Cancelled: rows.Count - active.Count,
            // The slot is over but it is still "Booked": no record was saved and no no-show was marked.
            NeedsAction: active.Count(a => a.Status == AppointmentStatus.Booked && a.End <= now));
    }

    /// <summary>The booked appointment in progress now, else the next one later today.</summary>
    private static AppointmentDto? NextOf(IEnumerable<Appointment> rows, DateTime now)
    {
        var next = rows.Where(a => a.Status == AppointmentStatus.Booked && a.End > now).MinBy(a => a.Start);
        return next is null ? null : AppointmentDto.From(next);
    }
}
