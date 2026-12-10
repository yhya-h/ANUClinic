# ANU Clinic

Web app for the college clinic. Students describe their situation and book a time this week, doctors publish their hours per date and record visits, and an admin manages accounts. Requirements are in the project's SRS (modules: authentication, booking, schedule management, medical records, admin).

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

Public registration creates **patients** (students); any email can register. In Development a first admin is seeded from `appsettings.Development.json` (`admin@anuclinic.local` / `Admin12345`). Doctors (and other admins) are created by an admin on the Users page. Roles: Patient, Doctor, Admin.

Emails (confirm, reset) are only logged, and in Development the API echoes the links back so the client can show them.

## How booking works

1. A doctor opens **Availability**, ticks days of a week (Saturday to Thursday by default), sets hours and the appointment length, and publishes. Each date is stored as an `AvailabilityBlock`; nothing published means nothing bookable. "Copy last week" repeats the previous week.
2. A student fills in their **health profile** once (date of birth, allergies, medications, chronic conditions), then books: they describe their situation (required) and pick a time. They never pick a doctor; the server assigns whichever doctor is free at that time.
3. On the day, the doctor opens the student from **Appointments**: situation, profile (editable), the record and prescription form, history, and a **No-show** button.

### Rules the API enforces

- Booking, cancelling and rescheduling are only allowed between `Clinic:BookingOpensAt` and `Clinic:BookingClosesAt` (18:00 to 00:00 Cairo time). Set both to the same value to keep booking open all day while testing.
- Students can book days of the current clinic week (weeks start on Saturday). On Friday, the coming week opens.
- One upcoming appointment per student. The health profile must exist before the first booking.
- Slots are computed from published blocks, never stored. Past and taken times are hidden.
- A unique database index stops two active bookings for the same doctor and start time; a lost race tries the other doctor, then returns 409.
- Appointments are never moved automatically. A doctor can't delete or shrink hours that still have booked students in them; the student reschedules or an admin cancels.
- A doctor can mark a no-show `Clinic:NoShowAfterMinutes` (10) minutes after the start. Saving a record afterwards marks the visit completed instead.
- A doctor can open the page of any student who has a non-cancelled appointment with them, and can update that student's allergies, medications and chronic conditions.
- Cancelling keeps the row (status `Cancelled`) and frees the time. Admins can cancel any upcoming appointment at any time.

Times are clinic wall-clock time in `Clinic:TimeZone` (`Africa/Cairo`), whatever the server's own time zone is.

## Client commands

```bash
npm run build    # type-check + production build
npm run lint
```
