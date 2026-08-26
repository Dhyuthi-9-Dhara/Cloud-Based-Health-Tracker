import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useLocation,
} from 'react-router-dom';

import { getLoggedUser } from './api';

import ProtectedLayout from './components/ProtectedLayout';

import AIAssistant from './pages/AIAssistant';
import Appointments from './pages/Appointments';
import Consultation from './pages/Consultation';
import Dashboard from './pages/Dashboard';
import DoctorDashboard from './pages/DoctorDashboard';
import HealthRecords from './pages/HealthRecords';
import Login from './pages/Login';
import MedicalReports from './pages/MedicalReports';
import Notifications from './pages/Notifications';
import PatientConsultation from './pages/PatientConsultation';
import Register from './pages/Register';
import Settings from './pages/Settings';

function AppRoutes() {
  /*
   * Get the logged-in user whenever the router renders.
   * This prevents the doctor/patient role from becoming stale
   * after login, logout, or registration.
   */
  const user = getLoggedUser();

  const isDoctor = user?.role === 'DOCTOR';

  const location = useLocation();

  /*
   * If a patient is currently on /doctor-dashboard,
   * immediately send them to the patient dashboard.
   */
  const isPatient = user?.role === 'PATIENT';

  return (
    <Routes>

      {/* =====================================================
          AUTH ROUTES
      ===================================================== */}

      <Route
        path="/login"
        element={<Login />}
      />

      <Route
        path="/register"
        element={<Register />}
      />


      {/* =====================================================
          PROTECTED ROUTES
      ===================================================== */}

      <Route element={<ProtectedLayout />}>

        {/* =================================================
            PATIENT DASHBOARD
        ================================================= */}

        <Route
          path="/dashboard"
          element={
            isDoctor ? (
              <Navigate
                to="/doctor-dashboard"
                replace
              />
            ) : (
              <Dashboard />
            )
          }
        />


        {/* =================================================
            HEALTH RECORDS
        ================================================= */}

        <Route
          path="/records"
          element={
            isDoctor ? (
              <Navigate
                to="/doctor-dashboard"
                replace
              />
            ) : (
              <HealthRecords />
            )
          }
        />


        {/* =================================================
            MEDICAL REPORTS
        ================================================= */}

        <Route
          path="/reports"
          element={
            isDoctor ? (
              <Navigate
                to="/doctor-dashboard"
                replace
              />
            ) : (
              <MedicalReports />
            )
          }
        />


        {/* =================================================
            APPOINTMENTS
        ================================================= */}

        <Route
          path="/appointments"
          element={
            isDoctor ? (
              <Navigate
                to="/doctor-dashboard"
                replace
              />
            ) : (
              <Appointments />
            )
          }
        />


        {/* =================================================
            AI ASSISTANT
            PATIENT ONLY
        ================================================= */}

        <Route
          path="/ai-assistant"
          element={
            isDoctor ? (
              <Navigate
                to="/doctor-dashboard"
                replace
              />
            ) : (
              <AIAssistant />
            )
          }
        />


        {/* =================================================
            PATIENT CONSULTATION
        ================================================= */}

        <Route
          path="/patient-consultation/:consultationId"
          element={
            isDoctor ? (
              <Navigate
                to="/doctor-dashboard"
                replace
              />
            ) : (
              <PatientConsultation />
            )
          }
        />


        {/* =================================================
            DOCTOR DASHBOARD
        ================================================= */}

        <Route
          path="/doctor-dashboard"
          element={
            isDoctor ? (
              <DoctorDashboard />
            ) : (
              <Navigate
                to="/dashboard"
                replace
              />
            )
          }
        />


        {/* =================================================
            DOCTOR CONSULTATION
        ================================================= */}

        <Route
          path="/consultation/:consultationId"
          element={
            isDoctor ? (
              <Consultation />
            ) : (
              <Navigate
                to="/dashboard"
                replace
              />
            )
          }
        />


        {/* =================================================
            COMMON ROUTES
        ================================================= */}

        <Route
          path="/notifications"
          element={<Notifications />}
        />

        <Route
          path="/settings"
          element={<Settings />}
        />


        {/* =================================================
            ROOT ROUTE
        ================================================= */}

        <Route
          path="/"
          element={
            <Navigate
              to={
                isDoctor
                  ? '/doctor-dashboard'
                  : '/dashboard'
              }
              replace
            />
          }
        />

      </Route>


      {/* =====================================================
          FALLBACK
      ===================================================== */}

      <Route
        path="*"
        element={
          <Navigate
            to={
              isDoctor
                ? '/doctor-dashboard'
                : '/dashboard'
            }
            replace
          />
        }
      />

    </Routes>
  );
}


export default function App() {

  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  );
}