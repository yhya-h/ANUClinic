# ANU Clinic

Web app for booking clinic appointments and keeping visit history. Patients book slots, doctors publish working hours and record visits, receptionists/admins manage users and schedules. Requirements are in the project's SRS (modules: authentication, booking, schedule management, medical records, admin).

## Layout

```
ANUClinic.slnx
src/
  ANUClinic.Api/                 ASP.NET Core 10 Web API (single project, feature folders)
    Domain/                      Entities, enums, Roles
    Features/                    One folder per module: controller + DTOs together
      Auth/  Appointments/  Schedule/  MedicalRecords/  Admin/
    Infrastructure/
      Persistence/               AppDbContext, entity configurations, DbSeeder
      Email/                     IEmailSender, LogEmailSender (logs instead of sending)
      Extensions/                DI registration helpers used by Program.cs
  ANUClinic.Web/                 React 19 + TypeScript + Vite
    src/
      app/                       App.tsx (routes)
      features/                  auth, appointments, schedule, records, admin, landing
        <feature>/pages/ api.ts types.ts
      components/  hooks/  layouts/  lib/  styles/
```

Rules of thumb: a feature's controller, DTOs and client page/api/types live side by side; anything shared goes in `Infrastructure/` (API) or `components/`, `lib/` (client). Client `types.ts` files mirror the API DTOs; keep them in sync by hand.

## Run

Prerequisites: .NET 10 SDK, Node.js.

```bash
# API (https://localhost:7028)
dotnet run --project src/ANUClinic.Api --launch-profile https

# Client (http://localhost:5173, proxies /api to the API)
cd src/ANUClinic.Web
npm ci
npm run dev
```

If the browser rejects the local certificate: `dotnet dev-certs https --trust`.

### Database

SQLite file `app.db` is created in `src/ANUClinic.Api/` on first start. Until you add a migration the schema is built with `EnsureCreated`; once a migration exists the app applies migrations instead. Recommended, from the repo root:

```bash
dotnet tool install --global dotnet-ef --version 10.0.14
dotnet ef migrations add InitialCreate --project src/ANUClinic.Api
```

Commit the `Migrations/` folder. After changing entities, delete `app.db` (nothing here is production data) or add a new migration. Never mix: if `app.db` was created by `EnsureCreated`, delete it before the first migration run.

### Accounts

Public registration creates **patients** only. In Development a first admin is seeded from `appsettings.Development.json` (`admin@anuclinic.local` / `Admin12345`). Doctors and receptionists are meant to be created by an admin through `/api/admin/users`.

Emails (confirm, reset) are only logged, and in Development the API echoes the links back so the client can show them.

## Status

| Module | API | Client |
| --- | --- | --- |
| Authentication + roles | done | done |
| Appointment booking (slots, book, cancel, reschedule) | done | done (patients and staff) |
| Doctor schedule (working hours, day view) | done | done |
| Medical records | done | done (doctor writes, patient reads) |
| Admin / receptionist (users, clinic appointments) | done | done |

Not built (out of scope in the SRS): reminders, telemedicine, analytics, integrations.

### Rules the API enforces

- Slots are computed from weekly working-hours blocks, never stored. Past slots and taken slots are hidden.
- A unique database index stops two active bookings for the same doctor and start time; a lost race returns 409.
- A patient cannot hold two overlapping appointments.
- Cancelling keeps the row (status `Cancelled`), so history stays intact.
- A doctor can record a visit on or after its day, which marks it `Completed`.
- A doctor can read the history of patients who have a non-cancelled appointment with them.
- Only an admin can list, create or deactivate users (receptionists get a patients-only list for booking); nobody can deactivate themselves.

Times are clinic wall-clock time (no time zone). The server's local time is the clinic's time.

## Client commands

```bash
npm run build    # type-check + production build
npm run lint
```
