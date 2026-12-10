namespace ANUClinic.Api.Domain;

/// <summary>
/// Hours a doctor published for one specific date, e.g. "Sat 12 Dec, 09:00-13:00, 20 minute slots".
/// Bookable slots are computed from these minus existing appointments; they are not stored.
/// Nothing published for a date means nothing is bookable that day.
/// </summary>
public class AvailabilityBlock
{
    public int Id { get; set; }

    public string DoctorId { get; set; } = string.Empty;
    public ApplicationUser Doctor { get; set; } = null!;

    public DateOnly Date { get; set; }
    public TimeOnly StartTime { get; set; }
    public TimeOnly EndTime { get; set; }
    public int SlotMinutes { get; set; }
}
