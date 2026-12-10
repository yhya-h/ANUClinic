using System.Text.Json.Serialization;
using ANUClinic.Api.Features.Appointments;
using ANUClinic.Api.Infrastructure.Email;
using ANUClinic.Api.Infrastructure.Extensions;
using ANUClinic.Api.Infrastructure.Persistence;

var builder = WebApplication.CreateBuilder(args);

if (string.IsNullOrWhiteSpace(builder.Configuration["ClientUrl"]))
    throw new InvalidOperationException(
        "Configuration value 'ClientUrl' (the public URL of the React app, used in email links) is required.");

builder.Services
    .AddControllers()
    .AddJsonOptions(o => o.JsonSerializerOptions.Converters.Add(new JsonStringEnumConverter()));
builder.Services.AddProblemDetails();

builder.Services.AddClinicDatabase(builder.Configuration);
builder.Services.AddClinicIdentity();
builder.Services.AddScoped<IEmailSender, LogEmailSender>();
builder.Services.AddClinicRules(builder.Configuration);
builder.Services.AddScoped<SlotService>();

var app = builder.Build();

await DbSeeder.InitializeAsync(app.Services, app.Configuration);

if (!app.Environment.IsDevelopment())
{
    app.UseExceptionHandler();
    app.UseHsts();
}

app.UseHttpsRedirection();
app.UseAuthentication();
app.UseAuthorization();
app.MapControllers();

app.Run();
