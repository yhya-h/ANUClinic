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

    /// <summary>
    /// One visit and its record, for the "Visit record" page. Admins can open any visit; a doctor can open
    /// visits of students they see (the same rule as the patient page) but only edit their own, during the slot.
    /// </summary>
    [HttpGet("visits/{appointmentId:int}")]
    [Authorize(Roles = Roles.DoctorOrAdmin)]
    public async Task<IActionResult> Visit(int appointmentId)
    {
        var appointment = await db.Appointments
            .Include(a => a.Doctor)
            .Include(a => a.Patient)
            .FirstOrDefaultAsync(a => a.Id == appointmentId);
        if (appointment is null || !await CanViewAsync(appointment)) return NotFound();

        var entry = await db.MedicalEntries
            .Include(e => e.Appointment)
            .Include(e => e.Doctor)
            .FirstOrDefaultAsync(e => e.AppointmentId == appointment.Id);

        var reason = WhyReadOnly(appointment);
        return Ok(new VisitRecordDto(
            AppointmentDto.From(appointment),
            entry is null ? null : MedicalEntryDto.From(entry),
            reason is null,
            reason));
    }

    /// <summary>
    /// Create or update the diagnosis, notes and prescription for one appointment (FR9). Doctors: their own visits,
    /// during the slot only. Admins: any visit, any time. Refused for cancelled and no-show visits.
    /// A booked visit becomes Completed.
    /// </summary>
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

        var entry = await db.MedicalEntries.FirstOrDefaultAsync(e => e.AppointmentId == appointment.Id);
        if (entry is null)
        {
            entry = new MedicalEntry
            {
                AppointmentId = appointment.Id,
                PatientId = appointment.PatientId,
                // The record belongs to the visit's doctor, even when an admin types it in.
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
        if (appointment.Status == AppointmentStatus.Booked)
            appointment.Status = AppointmentStatus.Completed;

        await db.SaveChangesAsync();

        var saved = await db.MedicalEntries
            .Include(e => e.Appointment)
            .Include(e => e.Doctor)
            .FirstAsync(e => e.Id == entry.Id);
        return Ok(MedicalEntryDto.From(saved));
    }

    /// <summary>Admins see every visit; a doctor sees their own visits and those of students they see.</summary>
    private async Task<bool> CanViewAsync(Appointment appointment)
    {
        if (User.IsInRole(Roles.Admin)) return true;
        return appointment.DoctorId == User.GetUserId() || await IsMyPatientAsync(appointment.PatientId);
    }

    /// <summary>
    /// Why the signed-in user can't add or edit this visit's record right now, or null if they can.
    /// Admins can edit at any time. A doctor can edit their own visit only during its slot (start to end, clinic time).
    /// Nobody can edit a cancelled or no-show visit.
    /// </summary>
    private string? WhyReadOnly(Appointment appointment)
    {
        if (appointment.Status == AppointmentStatus.Cancelled)
            return "This appointment was cancelled.";
        if (appointment.Status == AppointmentStatus.NoShow)
            return "The student was marked as a no-show.";
        if (User.IsInRole(Roles.Admin))
            return null;
        if (appointment.DoctorId != User.GetUserId())
            return $"Only {appointment.Doctor.FullName} or an admin can edit this visit's record.";

        var c = CultureInfo.InvariantCulture;
        var slot = $"{appointment.Start.ToString("ddd d MMM, HH:mm", c)}–{appointment.End.ToString("HH:mm", c)}";
        if (clock.Now < appointment.Start)
            return $"You can edit this record during the visit ({slot}).";
        if (clock.Now >= appointment.End)
            return $"The visit ended at {appointment.End.ToString("HH:mm", c)}";
        return null;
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
