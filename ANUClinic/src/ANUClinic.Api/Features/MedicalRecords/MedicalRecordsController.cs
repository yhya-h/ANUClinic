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
    [HttpGet("mine")]
    [Authorize(Roles = Roles.Patient)]
    public async Task<IActionResult> Mine()
    {
        var me = User.GetUserId();
        return Ok(await LoadEntriesAsync(me));
    }

    /// <summary>
    /// The doctor's patient page (FR10): profile, visits and records. A doctor may open any student who has
    /// (or had) a non-cancelled appointment with them, and sees entries written by other doctors too.
    /// </summary>
    [HttpGet("patients/{patientId}")]
    [Authorize(Roles = Roles.Doctor)]
    public async Task<IActionResult> ForPatient(string patientId)
    {
        if (!await IsMyPatientAsync(patientId)) return NotFound();

        var patient = await db.Users.Where(u => u.Id == patientId).Select(u => new { u.FullName, u.Email }).FirstAsync();
        var profile = await db.StudentProfiles.FirstOrDefaultAsync(p => p.UserId == patientId);
        var appointments = await db.Appointments
            .Include(a => a.Doctor)
            .Include(a => a.Patient)
            .Where(a => a.PatientId == patientId && a.Status != AppointmentStatus.Cancelled)
            .OrderByDescending(a => a.Start)
            .ToListAsync();

        return Ok(new PatientChartDto(
            patientId,
            patient.FullName,
            patient.Email ?? string.Empty,
            profile is null ? null : StudentProfileDto.From(profile, clock.Today),
            appointments.Select(AppointmentDto.From),
            await LoadEntriesAsync(patientId),
            clock.Options.NoShowAfterMinutes));
    }

    /// <summary>A doctor updating a student's allergies, medications and chronic conditions during a visit.</summary>
    [HttpPut("patients/{patientId}/profile")]
    [Authorize(Roles = Roles.Doctor)]
    public async Task<IActionResult> UpdateProfile(string patientId, MedicalDetailsRequest model)
    {
        if (!await IsMyPatientAsync(patientId)) return NotFound();

        var profile = await db.StudentProfiles.FirstOrDefaultAsync(p => p.UserId == patientId);
        if (profile is null)
            return Problem(detail: "This student hasn't filled in their profile yet.", statusCode: 400);

        model.ApplyTo(profile);
        await db.SaveChangesAsync();
        return Ok(StudentProfileDto.From(profile, clock.Today));
    }

    /// <summary>Create or update the record and prescription for one appointment (FR9) and mark the visit completed.</summary>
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
        if (DateOnly.FromDateTime(appointment.Start) > clock.Today)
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
        // Recording a visit means the student came, so this also undoes a no-show marked by mistake.
        appointment.Status = AppointmentStatus.Completed;

        await db.SaveChangesAsync();

        var saved = await db.MedicalEntries
            .Include(e => e.Appointment)
            .Include(e => e.Doctor)
            .FirstAsync(e => e.Id == entry.Id);
        return Ok(MedicalEntryDto.From(saved));
    }

    private Task<bool> IsMyPatientAsync(string patientId)
    {
        var me = User.GetUserId();
        return db.Appointments.AnyAsync(a =>
            a.DoctorId == me && a.PatientId == patientId && a.Status != AppointmentStatus.Cancelled);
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
