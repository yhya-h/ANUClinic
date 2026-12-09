namespace ANUClinic.Api.Domain;

// Stored as text (see AppointmentConfiguration); the unique "one active booking per slot" index depends on the name Cancelled.
public enum AppointmentStatus
{
    Booked,
    Cancelled,
    Completed,
}
