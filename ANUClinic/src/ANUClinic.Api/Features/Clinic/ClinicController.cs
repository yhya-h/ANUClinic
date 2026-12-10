using ANUClinic.Api.Infrastructure.Clinic;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace ANUClinic.Api.Features.Clinic;

// Mirrors src/ANUClinic.Web/src/features/clinic/types.ts
public record ClinicInfoDto(
    DateTime Now,
    DateOnly Today,
    DateOnly WeekStart,
    bool IsBookingOpen,
    string BookingOpensAt,
    string BookingClosesAt,
    DateOnly BookableFrom,
    DateOnly BookableTo,
    int NoShowAfterMinutes);

/// <summary>The clinic's clock and time rules, so the client shows the same thing the server enforces.</summary>
[ApiController]
[Route("api/clinic")]
[Authorize]
public class ClinicController(ClinicClock clock) : ControllerBase
{
    [HttpGet]
    public ClinicInfoDto Get()
    {
        var (from, to) = clock.BookableDates;
        var o = clock.Options;
        return new ClinicInfoDto(
            clock.Now,
            clock.Today,
            clock.WeekStartOf(clock.Today),
            clock.IsBookingOpen,
            ClinicClock.FormatTime(o.BookingOpensAt),
            ClinicClock.FormatTime(o.BookingClosesAt),
            from,
            to,
            o.NoShowAfterMinutes);
    }
}
