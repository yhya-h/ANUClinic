using ANUClinic.Api.Domain;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace ANUClinic.Api.Infrastructure.Persistence.Configurations;

public class AppointmentConfiguration : IEntityTypeConfiguration<Appointment>
{
    public void Configure(EntityTypeBuilder<Appointment> builder)
    {
        builder.HasOne(a => a.Doctor).WithMany().HasForeignKey(a => a.DoctorId).OnDelete(DeleteBehavior.Restrict);
        builder.HasOne(a => a.Patient).WithMany().HasForeignKey(a => a.PatientId).OnDelete(DeleteBehavior.Restrict);

        builder.Property(a => a.Status).HasConversion<string>().HasMaxLength(20);
        builder.Property(a => a.Reason).HasMaxLength(1000).IsRequired();

        // FR4: the database itself refuses two active bookings for the same doctor and start time.
        // NoShow and Completed keep the slot taken. Booking code checks first and catches DbUpdateException for the race.
        builder.HasIndex(a => new { a.DoctorId, a.Start })
            .IsUnique()
            .HasFilter("\"Status\" <> 'Cancelled'");

        builder.HasIndex(a => new { a.PatientId, a.Start });
    }
}
