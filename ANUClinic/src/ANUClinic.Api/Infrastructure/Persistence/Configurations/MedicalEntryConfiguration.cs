using ANUClinic.Api.Domain;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace ANUClinic.Api.Infrastructure.Persistence.Configurations;

public class MedicalEntryConfiguration : IEntityTypeConfiguration<MedicalEntry>
{
    public void Configure(EntityTypeBuilder<MedicalEntry> builder)
    {
        builder.HasOne(e => e.Appointment).WithOne(a => a.MedicalEntry)
            .HasForeignKey<MedicalEntry>(e => e.AppointmentId).OnDelete(DeleteBehavior.Restrict);
        builder.HasOne(e => e.Patient).WithMany().HasForeignKey(e => e.PatientId).OnDelete(DeleteBehavior.Restrict);
        builder.HasOne(e => e.Doctor).WithMany().HasForeignKey(e => e.DoctorId).OnDelete(DeleteBehavior.Restrict);

        builder.Property(e => e.Diagnosis).HasMaxLength(500);
        builder.Property(e => e.Notes).HasMaxLength(4000);
        builder.Property(e => e.Treatment).HasMaxLength(2000);

        builder.HasIndex(e => e.PatientId);
    }
}
