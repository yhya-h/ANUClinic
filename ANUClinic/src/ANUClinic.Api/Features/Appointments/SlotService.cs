using ANUClinic.Api.Domain;
using ANUClinic.Api.Infrastructure.Clinic;
using ANUClinic.Api.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace ANUClinic.Api.Features.Appointments;

/// <summary>One doctor's free slot. Students never see the doctor; the server uses it to assign one.</summary>
public record DoctorSlot(string DoctorId, DateTime Start, DateTime End);

/// <summary>
/// Slots are never stored. They are each doctor's published availability blocks, cut into SlotMinutes
/// pieces, minus pieces that are in the past or overlap that doctor's non-cancelled appointments.
/// All times are clinic wall-clock time (ClinicClock).
/// </summary>
public class SlotService(AppDbContext db, ClinicClock clock)
{
    /// <summary>Free slots of every active doctor (or one doctor) between two dates, both inclusive.</summary>
    public async Task<List<DoctorSlot>> GetFreeDoctorSlotsAsync(DateOnly from, DateOnly to, string? doctorId = null)
    {
        var blocksQuery = db.AvailabilityBlocks.Where(b => b.Date >= from && b.Date <= to && b.Doctor.IsActive);
        if (doctorId is not null)
            blocksQuery = blocksQuery.Where(b => b.DoctorId == doctorId);
        var blocks = await blocksQuery.ToListAsync();
        if (blocks.Count == 0) return [];

        var rangeStart = from.ToDateTime(TimeOnly.MinValue);
        var rangeEnd = to.AddDays(1).ToDateTime(TimeOnly.MinValue);
        var taken = await db.Appointments
            .Where(a => a.Status != AppointmentStatus.Cancelled && a.Start >= rangeStart && a.Start < rangeEnd)
            .Select(a => new { a.DoctorId, a.Start, a.End })
            .ToListAsync();
        var takenByDoctor = taken.ToLookup(a => a.DoctorId);

        var now = clock.Now;
        var slots = new List<DoctorSlot>();

        foreach (var block in blocks.OrderBy(b => b.Date).ThenBy(b => b.StartTime))
        {
            var step = TimeSpan.FromMinutes(block.SlotMinutes);
            var blockEnd = block.Date.ToDateTime(block.EndTime);
            var doctorTaken = takenByDoctor[block.DoctorId].ToList();

            for (var start = block.Date.ToDateTime(block.StartTime); start + step <= blockEnd; start += step)
            {
                var end = start + step;
                if (start <= now) continue;
                // Overlap rather than equal start, so a changed slot length can't double-book a kept appointment.
                if (doctorTaken.Any(a => a.Start < end && start < a.End)) continue;
                slots.Add(new DoctorSlot(block.DoctorId, start, end));
            }
        }

        return slots;
    }

    /// <summary>
    /// The free slots of all active doctors that start exactly at <paramref name="start"/>, best candidate first:
    /// <paramref name="preferDoctorId"/> if given, then the doctor with the fewest bookings that day (spreads the load).
    /// </summary>
    public async Task<List<DoctorSlot>> FindFreeAtAsync(DateTime start, string? preferDoctorId = null)
    {
        var date = DateOnly.FromDateTime(start);
        var candidates = (await GetFreeDoctorSlotsAsync(date, date)).Where(s => s.Start == start).ToList();
        if (candidates.Count <= 1) return candidates;

        var dayStart = date.ToDateTime(TimeOnly.MinValue);
        var dayEnd = dayStart.AddDays(1);
        var ids = candidates.Select(c => c.DoctorId).ToList();
        var load = await db.Appointments
            .Where(a => ids.Contains(a.DoctorId) && a.Status != AppointmentStatus.Cancelled
                        && a.Start >= dayStart && a.Start < dayEnd)
            .GroupBy(a => a.DoctorId)
            .Select(g => new { DoctorId = g.Key, Count = g.Count() })
            .ToDictionaryAsync(x => x.DoctorId, x => x.Count);

        return candidates
            .OrderBy(c => c.DoctorId == preferDoctorId ? 0 : 1)
            .ThenBy(c => load.GetValueOrDefault(c.DoctorId))
            .ToList();
    }

    /// <summary>What students see: one entry per start time, whichever doctor has it, grouped by day.</summary>
    public static List<SlotDayDto> MergeForStudents(IEnumerable<DoctorSlot> slots) =>
        slots
            .GroupBy(s => s.Start)
            .Select(g => new SlotDto(g.Key, g.Min(s => s.End)))
            .GroupBy(s => DateOnly.FromDateTime(s.Start))
            .OrderBy(g => g.Key)
            .Select(g => new SlotDayDto(g.Key, g.OrderBy(s => s.Start).ToList()))
            .ToList();
}
