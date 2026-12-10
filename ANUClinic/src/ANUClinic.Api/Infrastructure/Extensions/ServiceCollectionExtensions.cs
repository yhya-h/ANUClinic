using ANUClinic.Api.Domain;
using ANUClinic.Api.Features.Auth.Requests;
using ANUClinic.Api.Infrastructure.Clinic;
using ANUClinic.Api.Infrastructure.Persistence;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;

namespace ANUClinic.Api.Infrastructure.Extensions;

public static class ServiceCollectionExtensions
{
    public static IServiceCollection AddClinicDatabase(this IServiceCollection services, IConfiguration config)
    {
        return services.AddDbContext<AppDbContext>(options =>
            options.UseSqlite(config.GetConnectionString("DefaultConnection")));
    }

    /// <summary>Clinic time rules (time zone, booking window, no-show delay) from the "Clinic" config section.</summary>
    public static IServiceCollection AddClinicRules(this IServiceCollection services, IConfiguration config)
    {
        services.Configure<ClinicOptions>(config.GetSection(ClinicOptions.Section));
        services.AddSingleton(TimeProvider.System);
        services.AddSingleton<ClinicClock>();
        return services;
    }

    public static IServiceCollection AddClinicIdentity(this IServiceCollection services)
    {
        services.AddIdentity<ApplicationUser, IdentityRole>(options =>
        {
            options.Password.RequiredLength = PasswordRules.MinLength;
            options.Password.RequireDigit = false;
            options.Password.RequireNonAlphanumeric = false;
            options.Password.RequireUppercase = false;
            options.Password.RequireLowercase = false;
            options.User.RequireUniqueEmail = true;
        })
            .AddEntityFrameworkStores<AppDbContext>()
            .AddDefaultTokenProviders();

        // An API should answer 401/403, not redirect to a login page.
        services.ConfigureApplicationCookie(options =>
        {
            options.Events.OnRedirectToLogin = ctx =>
            {
                ctx.Response.StatusCode = StatusCodes.Status401Unauthorized;
                return Task.CompletedTask;
            };
            options.Events.OnRedirectToAccessDenied = ctx =>
            {
                ctx.Response.StatusCode = StatusCodes.Status403Forbidden;
                return Task.CompletedTask;
            };
        });

        return services;
    }
}
