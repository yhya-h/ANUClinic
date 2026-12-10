using ANUClinic.Api.Domain;
using ANUClinic.Api.Infrastructure.Extensions;
using ANUClinic.Api.Infrastructure.Persistence;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace ANUClinic.Api.Features.MedicalRecords;

[ApiController]
[Route("api/records")]
[Authorize]
public class MedicalRecordsController(AppDbContext db) : ControllerBase
{
    /// <summary>A patient's own full history (FR11). The patient id comes from the signed-in user, never from the URL.</summary>
    [HttpGet("mine")]
    [Authorize(Roles = Roles.Patient)]
    public async Task<IActionResult> Mine()
    {
        var me = User.GetUserId();
        return Ok(await LoadEntriesAsync(me));
    }

    /// <summary>
    /// A patient's history for a doctor (FR10). A doctor may read the history of any patient they have
    /// (or had) a non-cancelled appointment with, including entries written by other doctors.
    /// </summary>
    [HttpGet("patients/{patientId}")]
    [Authorize(Roles = Roles.Doctor)]
    public async Task<IActionResult> ForPatient(string patientId)
    {
        var me = User.GetUserId();
        var hasRelationship = await db.Appointments.AnyAsync(a =>
            a.DoctorId == me && a.PatientId == patientId && a.Status != AppointmentStatus.Cancelled);
        if (!hasRelationship) return NotFound();

        var name = await db.Users.Where(u => u.Id == patientId).Select(u => u.FullName).FirstAsync();
        return Ok(new PatientHistoryDto(name, await LoadEntriesAsync(patientId)));
    }

    /// <summary>Create or update the entry for one appointment (FR9) and mark the visit completed.</summary>
    [HttpPut]
    [Authorize(Roles = Roles.Doctor)]
    public async Task<IActionResult> Save(MedicalEntryRequest model)
    {
        var me = User.GetUserId();
        var appointment = await db.Appointments
            .FirstOrDefaultAsync(a => a.Id == model.AppointmentId && a.DoctorId == me);
        if (appointment is null) return NotFound();

        if (appointment.Status == AppointmentStatus.Cancelled)
            return Problem(detail: "This appointment was cancelled.", statusCode: 400);
        if (appointment.Start.Date > DateTime.Today)
            return Problem(detail: "You can only record a visit on or after its day.", statusCode: 400);

        var entry = await db.MedicalEntries.FirstOrDefaultAsync(e => e.AppointmentId == appointment.Id);
        if (entry is null)
        {
            entry = new MedicalEntry
            {
                AppointmentId = appointment.Id,
                PatientId = appointment.PatientId,
                DoctorId = appointment.DoctorId,
            };
            db.MedicalEntries.Add(entry);
        }
        else
        {
            entry.UpdatedAt = DateTime.UtcNow;
        }

        entry.Diagnosis = model.Diagnosis.Trim();
        entry.Notes = model.Notes.Trim();
        entry.Treatment = model.Treatment.Trim();
        appointment.Status = AppointmentStatus.Completed;

        await db.SaveChangesAsync();

        var saved = await db.MedicalEntries
            .Include(e => e.Appointment)
            .Include(e => e.Doctor)
            .FirstAsync(e => e.Id == entry.Id);
        return Ok(MedicalEntryDto.From(saved));
    }

    private async Task<List<MedicalEntryDto>> LoadEntriesAsync(string patientId)
    {
        var rows = await db.MedicalEntries
            .Include(e => e.Appointment)
            .Include(e => e.Doctor)
            .Where(e => e.PatientId == patientId)
            .ToListAsync();
        return rows.OrderByDescending(e => e.Appointment.Start).Select(MedicalEntryDto.From).ToList();
    }
}
