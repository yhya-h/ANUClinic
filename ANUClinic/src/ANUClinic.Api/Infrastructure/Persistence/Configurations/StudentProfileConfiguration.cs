using ANUClinic.Api.Domain;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace ANUClinic.Api.Infrastructure.Persistence.Configurations;

public class StudentProfileConfiguration : IEntityTypeConfiguration<StudentProfile>
{
    public void Configure(EntityTypeBuilder<StudentProfile> builder)
    {
        builder.HasKey(p => p.UserId);
        builder.HasOne(p => p.User).WithOne().HasForeignKey<StudentProfile>(p => p.UserId);
        builder.Property(p => p.Allergies).HasMaxLength(1000);
        builder.Property(p => p.Medications).HasMaxLength(1000);
        builder.Property(p => p.ChronicConditions).HasMaxLength(1000);
    }
}
