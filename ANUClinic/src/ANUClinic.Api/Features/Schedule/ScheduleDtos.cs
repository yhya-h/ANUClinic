using System.ComponentModel.DataAnnotations;

namespace ANUClinic.Api.Features.Schedule;

// Mirrors src/ANUClinic.Web/src/features/schedule/types.ts
// DayOfWeek is an int (0 = Sunday) on the wire.
public record WorkingHoursDto(int Id, int DayOfWeek, string StartTime, string EndTime, int SlotMinutes);

public class WorkingHoursRequest
{
    [Range(0, 6)]
    public int DayOfWeek { get; set; }

    [Required]
    public string StartTime { get; set; } = string.Empty; // "HH:mm"

    [Required]
    public string EndTime { get; set; } = string.Empty;

    [Range(5, 240)]
    public int SlotMinutes { get; set; } = 20;
}
