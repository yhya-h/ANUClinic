using ANUClinic.Api.Domain;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace ANUClinic.Api.Infrastructure.Persistence.Configurations;

public class AvailabilityBlockConfiguration : IEntityTypeConfiguration<AvailabilityBlock>
{
    public void Configure(EntityTypeBuilder<AvailabilityBlock> builder)
    {
        builder.HasOne(b => b.Doctor).WithMany().HasForeignKey(b => b.DoctorId).OnDelete(DeleteBehavior.Cascade);
        builder.HasIndex(b => new { b.DoctorId, b.Date });
        builder.HasIndex(b => b.Date);
    }
}
