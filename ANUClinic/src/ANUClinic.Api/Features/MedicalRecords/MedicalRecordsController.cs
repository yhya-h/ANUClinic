using System.Globalization;
using ANUClinic.Api.Domain;
using ANUClinic.Api.Features.Appointments;
using ANUClinic.Api.Features.Profile;
using ANUClinic.Api.Infrastructure.Clinic;
using ANUClinic.Api.Infrastructure.Extensions;
using ANUClinic.Api.Infrastructure.Persistence;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace ANUClinic.Api.Features.MedicalRecords;

[ApiController]
[Route("api/records")]
[Authorize]
public class MedicalRecordsController(AppDbContext db, ClinicClock clock) : ControllerBase
{
    /// <summary>A patient's own full history (FR11). The patient id comes from the signed-in user, never from the URL.</summary>
    [HttpPut]
[Authorize(Roles = Roles.DoctorOrAdmin)]
public async Task<IActionResult> Save(MedicalEntryRequest model)
{
    var appointment = await db.Appointments
        .Include(a => a.Doctor)
        .FirstOrDefaultAsync(a => a.Id == model.AppointmentId);
    if (appointment is null || !await CanViewAsync(appointment)) return NotFound();

    var reason = WhyReadOnly(appointment);
    if (reason is not null)
        return Problem(detail: reason, statusCode: 400);

    var entry = new MedicalEntry
    {
        AppointmentId = appointment.Id,
        PatientId = appointment.PatientId,
        // The record belongs to the visit's doctor, even when an admin types it in.
        DoctorId = appointment.DoctorId,
        Diagnosis = model.Diagnosis.Trim(),
        Notes = model.Notes.Trim(),
        Treatment = model.Treatment.Trim(),
    };

    db.MedicalEntries.Add(entry);

    if (appointment.Status == AppointmentStatus.Booked)
        appointment.Status = AppointmentStatus.Completed;

    await db.SaveChangesAsync();

    var saved = await db.MedicalEntries
        .Include(e => e.Appointment)
        .Include(e => e.Doctor)
        .FirstAsync(e => e.Id == entry.Id);
    return Ok(MedicalEntryDto.From(saved));
}
}
