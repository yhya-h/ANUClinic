using ANUClinic.Api.Domain;
using ANUClinic.Api.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace ANUClinic.Api.Features.Appointments;

/// <summary>
/// Slots are never stored. They are the doctor's working-hour blocks for that weekday, cut into
/// SlotMinutes pieces, minus pieces that are in the past or already taken by a non-cancelled appointment.
/// All times are clinic wall-clock time (DateTime.Now on the server).
/// </summary>
public class SlotService(AppDbContext db)
{
    public async Task<List<SlotDto>> GetFreeSlotsAsync(string doctorId, DateOnly date)
    {
        var dayStart = date.ToDateTime(TimeOnly.MinValue);
        var dayEnd = dayStart.AddDays(1);

        var blocks = await db.WorkingHours
            .Where(w => w.DoctorId == doctorId && w.DayOfWeek == date.DayOfWeek)
            .ToListAsync();

        var taken = await db.Appointments
            .Where(a => a.DoctorId == doctorId
                        && a.Status != AppointmentStatus.Cancelled
                        && a.Start >= dayStart && a.Start < dayEnd)
            .Select(a => a.Start)
            .ToListAsync();

        var now = DateTime.Now;
        var slots = new List<SlotDto>();

        foreach (var block in blocks.OrderBy(b => b.StartTime))
        {
            var step = TimeSpan.FromMinutes(block.SlotMinutes);
            var blockEnd = dayStart + block.EndTime.ToTimeSpan();

            for (var start = dayStart + block.StartTime.ToTimeSpan(); start + step <= blockEnd; start += step)
            {
                if (start > now && !taken.Contains(start))
                    slots.Add(new SlotDto(start, start + step));
            }
        }

        return slots;
    }

    /// <summary>The slot that starts exactly at <paramref name="start"/>, if it is free. Null otherwise.</summary>
    public async Task<SlotDto?> FindFreeSlotAsync(string doctorId, DateTime start)
    {
        var slots = await GetFreeSlotsAsync(doctorId, DateOnly.FromDateTime(start));
        return slots.FirstOrDefault(s => s.Start == start);
    }
}
