using ANUClinic.Api.Domain;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace ANUClinic.Api.Infrastructure.Persistence.Configurations;

public class DoctorProfileConfiguration : IEntityTypeConfiguration<DoctorProfile>
{
    public void Configure(EntityTypeBuilder<DoctorProfile> builder)
    {
        builder.HasKey(d => d.UserId);
        builder.HasOne(d => d.User).WithOne().HasForeignKey<DoctorProfile>(d => d.UserId);
        builder.Property(d => d.Specialty).HasMaxLength(100).IsRequired();
        builder.Property(d => d.Bio).HasMaxLength(1000);
    }
}
