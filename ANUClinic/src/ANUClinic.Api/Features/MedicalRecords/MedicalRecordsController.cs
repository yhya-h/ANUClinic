using ANUClinic.Api.Domain;
using ANUClinic.Api.Infrastructure.Persistence;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace ANUClinic.Api.Features.MedicalRecords;

[ApiController]
[Route("api/records")]
[Authorize]
public class MedicalRecordsController(AppDbContext db) : ControllerBase
{
    /// <summary>A patient's own full history (FR11). The patient id comes from the signed-in user, never from the URL.</summary>
    [HttpGet("mine")]
    [Authorize(Roles = Roles.Patient)]
    public IActionResult Mine() => StatusCode(StatusCodes.Status501NotImplemented); // TODO

    /// <summary>A patient's history for a doctor before a visit (FR10).</summary>
    [HttpGet("patients/{patientId}")]
    [Authorize(Roles = Roles.Doctor)]
    public IActionResult ForPatient(string patientId) => StatusCode(StatusCodes.Status501NotImplemented); // TODO

    /// <summary>Create or update the entry for one appointment (FR9).</summary>
    [HttpPut]
    [Authorize(Roles = Roles.Doctor)]
    public IActionResult Save(MedicalEntryRequest model)
    {
        // TODO: the appointment must belong to the signed-in doctor; upsert on AppointmentId;
        //       set PatientId/DoctorId from the appointment; set UpdatedAt on update;
        //       mark the appointment Completed.
        return StatusCode(StatusCodes.Status501NotImplemented);
    }
}
