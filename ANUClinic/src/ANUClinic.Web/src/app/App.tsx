import { lazy, Suspense } from "react";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { AuthProvider } from "@/features/auth/AuthProvider";
import RequireAuth from "@/features/auth/RequireAuth";
import { Roles } from "@/lib/roles";
import AccountLayout from "@/layouts/AccountLayout";
import AppLayout from "@/layouts/AppLayout";

import Landing from "@/features/landing/Landing";
import Login from "@/features/auth/pages/Login";
import Register from "@/features/auth/pages/Register";
import ConfirmEmail from "@/features/auth/pages/ConfirmEmail";
import ForgotPassword from "@/features/auth/pages/ForgotPassword";
import ResetPassword from "@/features/auth/pages/ResetPassword";
import ChangePassword from "@/features/auth/pages/ChangePassword";

import BookAppointment from "@/features/appointments/pages/BookAppointment";
import MyAppointments from "@/features/appointments/pages/MyAppointments";
import MyHistory from "@/features/records/pages/MyHistory";
import PatientChart from "@/features/records/pages/PatientChart";
import VisitRecord from "@/features/records/pages/VisitRecord";
import HealthProfile from "@/features/profile/pages/HealthProfile";
import ManageSchedule from "@/features/schedule/pages/ManageSchedule";
import DayAppointments from "@/features/schedule/pages/DayAppointments";
import Users from "@/features/admin/pages/Users";
import AllAppointments from "@/features/admin/pages/AllAppointments";
import NotFound from "@/features/errors/pages/NotFound";

// Lazy-loaded: only fetched the first time someone opens Home.
const Home = lazy(() => import("@/features/home/pages/Home"));

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route index element={<Landing />} />

          {/* Public account pages */}
          <Route element={<AccountLayout />}>
            <Route path="login" element={<Login />} />
            <Route path="register" element={<Register />} />
            <Route path="confirm-email" element={<ConfirmEmail />} />
            <Route path="forgot-password" element={<ForgotPassword />} />
            <Route path="reset-password" element={<ResetPassword />} />
            <Route element={<RequireAuth />}>
              <Route path="change-password" element={<ChangePassword />} />
            </Route>
          </Route>

          {/* Signed-in app, grouped by role */}
          <Route element={<RequireAuth />}>
            <Route element={<AppLayout />}>
              {/* Home: logo link and landing page for every role (tips for students, dashboard for staff) */}
              <Route
                path="home"
                element={
                  <Suspense fallback={<p className="muted">Loading…</p>}>
                    <Home />
                  </Suspense>
                }
              />

              <Route element={<RequireAuth roles={[Roles.Patient]} />}>
                <Route path="patient/book" element={<BookAppointment />} />
                <Route path="patient/appointments" element={<MyAppointments />} />
                <Route path="patient/history" element={<MyHistory />} />
                <Route path="patient/profile" element={<HealthProfile />} />
              </Route>

              <Route element={<RequireAuth roles={[Roles.Doctor]} />}>
                <Route path="doctor/appointments" element={<DayAppointments />} />
                <Route path="doctor/schedule" element={<ManageSchedule />} />
                <Route path="doctor/patients/:patientId" element={<PatientChart />} />
              </Route>

              {/* Visit record and prescription: opened from any appointment list */}
              <Route element={<RequireAuth roles={[Roles.Doctor, Roles.Admin]} />}>
                <Route path="visits/:appointmentId" element={<VisitRecord />} />
              </Route>

              <Route element={<RequireAuth roles={[Roles.Admin]} />}>
                <Route path="admin/appointments" element={<AllAppointments />} />
                <Route path="admin/users" element={<Users />} />
              </Route>
            </Route>
          </Route>

          <Route path="*" element={<NotFound />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
