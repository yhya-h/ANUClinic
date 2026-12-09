namespace ANUClinic.Api.Domain;

/// <summary>
/// A weekly recurring block, e.g. "Sundays 09:00-13:00 in 20 minute slots".
/// Bookable slots are computed from these minus existing appointments; they are not stored.
/// </summary>
public class WorkingHours
{
    public int Id { get; set; }

    public string DoctorId { get; set; } = string.Empty;
    public ApplicationUser Doctor { get; set; } = null!;

    public DayOfWeek DayOfWeek { get; set; }
    public TimeOnly StartTime { get; set; }
    public TimeOnly EndTime { get; set; }
    public int SlotMinutes { get; set; }
}
