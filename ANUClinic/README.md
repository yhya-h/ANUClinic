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
| Appointment booking | stubs (501) | api/types + placeholder pages |
| Doctor schedule | stubs (501) | api/types + placeholder pages |
| Medical records | stubs (501) | api/types + placeholder pages |
| Admin / receptionist | stubs (501) | api/types + placeholder pages |

Each stub controller action has a `TODO` comment describing what it should do and which FR it covers. Client placeholder pages (`PagePlaceholder`) say the same.

Suggested order: working hours (Schedule) -> slots + booking (Appointments) -> medical entries -> admin users.

## Client commands

```bash
npm run build    # type-check + production build
npm run lint
```
