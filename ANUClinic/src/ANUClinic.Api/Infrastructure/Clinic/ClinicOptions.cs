namespace ANUClinic.Api.Infrastructure.Clinic;

/// <summary>Clinic rules that may change. Bound from the "Clinic" section of appsettings.json.</summary>
public class ClinicOptions
{
    public const string Section = "Clinic";

    /// <summary>IANA id. All appointment times are wall-clock times in this zone.</summary>
    public string TimeZone { get; set; } = "Africa/Cairo";

    /// <summary>Students can book, cancel and reschedule only from BookingOpensAt until BookingClosesAt.
    /// A close time at or before the open time means "past midnight" (18:00-00:00). Equal times mean always open.</summary>
    public TimeOnly BookingOpensAt { get; set; } = new(18, 0);
    public TimeOnly BookingClosesAt { get; set; } = new(0, 0);

    /// <summary>A doctor can mark a no-show this many minutes after the appointment starts.</summary>
    public int NoShowAfterMinutes { get; set; } = 10;

    public DayOfWeek WeekStartsOn { get; set; } = DayOfWeek.Saturday;
}
