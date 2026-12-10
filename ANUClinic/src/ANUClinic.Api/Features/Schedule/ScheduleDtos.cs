using System.ComponentModel.DataAnnotations;

namespace ANUClinic.Api.Features.Schedule;

// Mirrors src/ANUClinic.Web/src/features/schedule/types.ts
// Dates are "yyyy-MM-dd" and times "HH:mm" on the wire.
public record AvailabilityDto(int Id, DateOnly Date, string StartTime, string EndTime, int SlotMinutes, int BookedCount);

/// <summary>Hours and slot length shared by publishing and editing.</summary>
public class AvailabilityHours
{
    [Required]
    public string StartTime { get; set; } = string.Empty; // "HH:mm"

    [Required]
    public string EndTime { get; set; } = string.Empty;

    [Range(5, 240)]
    public int SlotMinutes { get; set; } = 20;
}

/// <summary>Publish the same hours on several dates at once, e.g. Saturday to Thursday of one week.</summary>
public class PublishAvailabilityRequest : AvailabilityHours
{
    [Required, MinLength(1, ErrorMessage = "Pick at least one day."), MaxLength(14)]
    public List<DateOnly> Dates { get; set; } = [];
}

public class CopyWeekRequest
{
    /// <summary>First day (Saturday) of the week to fill. The week before it is copied.</summary>
    [Required]
    public DateOnly WeekStart { get; set; }
}

public record CopyWeekResult(int Created, int Skipped);
