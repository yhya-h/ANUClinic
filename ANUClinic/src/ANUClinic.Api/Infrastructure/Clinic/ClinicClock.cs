using System.Globalization;
using Microsoft.Extensions.Options;

namespace ANUClinic.Api.Infrastructure.Clinic;

/// <summary>
/// The clinic's local time and the time-based rules (booking window, booking week).
/// Use this instead of DateTime.Now so the server's own time zone doesn't matter.
/// </summary>
public class ClinicClock(IOptions<ClinicOptions> options, TimeProvider time)
{
    private readonly ClinicOptions _options = options.Value;
    private readonly TimeZoneInfo _zone = TimeZoneInfo.FindSystemTimeZoneById(options.Value.TimeZone);

    public ClinicOptions Options => _options;

    /// <summary>Clinic wall-clock time, to the second, with no offset (DateTimeKind.Unspecified).</summary>
    public DateTime Now
    {
        get
        {
            var local = TimeZoneInfo.ConvertTime(time.GetUtcNow(), _zone).DateTime;
            return new DateTime(local.Ticks - local.Ticks % TimeSpan.TicksPerSecond, DateTimeKind.Unspecified);
        }
    }

    public DateOnly Today => DateOnly.FromDateTime(Now);

    public bool IsBookingOpen => IsInWindow(TimeOnly.FromDateTime(Now));

    public bool IsInWindow(TimeOnly t)
    {
        var opens = _options.BookingOpensAt;
        var closes = _options.BookingClosesAt;
        return opens < closes
            ? t >= opens && t < closes
            : t >= opens || t < closes; // wraps past midnight; equal times = always open
    }

    /// <summary>The first day (Saturday by default) of the week that contains <paramref name="date"/>.</summary>
    public DateOnly WeekStartOf(DateOnly date)
    {
        var back = ((int)date.DayOfWeek - (int)_options.WeekStartsOn + 7) % 7;
        return date.AddDays(-back);
    }

    /// <summary>
    /// The dates students can book: from today to the end of the clinic week that contains tomorrow.
    /// So on Saturday-Thursday it is the rest of this week, and on Friday (the last day) the coming week opens.
    /// </summary>
    public (DateOnly From, DateOnly To) BookableDates
    {
        get
        {
            var today = Today;
            return (today, WeekStartOf(today.AddDays(1)).AddDays(6));
        }
    }

    public bool IsBookable(DateOnly date)
    {
        var (from, to) = BookableDates;
        return date >= from && date <= to;
    }

    public static string FormatTime(TimeOnly t) => t.ToString("HH:mm", CultureInfo.InvariantCulture);

    /// <summary>"18:00 and 00:00", for error messages.</summary>
    public string WindowText => $"{FormatTime(_options.BookingOpensAt)} and {FormatTime(_options.BookingClosesAt)}";
}
