using ANUClinic.Api.Domain;
using ANUClinic.Api.Infrastructure.Clinic;
using ANUClinic.Api.Infrastructure.Extensions;
using ANUClinic.Api.Infrastructure.Persistence;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace ANUClinic.Api.Features.Profile;

/// <summary>The signed-in student's own health profile. It must exist before the first booking.</summary>
[ApiController]
[Route("api/profile")]
[Authorize(Roles = Roles.Patient)]
public class ProfileController(AppDbContext db, ClinicClock clock) : ControllerBase
{
    /// <summary>The profile, or 204 No Content if the student hasn't filled it in yet.</summary>
    [HttpGet]
    public async Task<IActionResult> Get()
    {
        var me = User.GetUserId();
        var profile = await db.StudentProfiles.FirstOrDefaultAsync(p => p.UserId == me);
        return Ok(profile is null ? null : StudentProfileDto.From(profile, clock.Today));
    }

    [HttpPut]
    public async Task<IActionResult> Save(StudentProfileRequest model)
    {
        var birth = model.DateOfBirth!.Value;
        var age = StudentProfileDto.AgeOn(birth, clock.Today);
        if (birth > clock.Today || age < 10 || age > 100)
            return Problem(detail: "Please enter a valid date of birth.", statusCode: 400);

        var me = User.GetUserId();
        var profile = await db.StudentProfiles.FirstOrDefaultAsync(p => p.UserId == me);
        if (profile is null)
        {
            profile = new StudentProfile { UserId = me };
            db.StudentProfiles.Add(profile);
        }

        profile.DateOfBirth = birth;
        model.ApplyTo(profile);
        await db.SaveChangesAsync();

        return Ok(StudentProfileDto.From(profile, clock.Today));
    }
}
