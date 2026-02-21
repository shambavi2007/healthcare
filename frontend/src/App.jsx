import React, { lazy, Suspense } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Layout from './components/Layout';
import Loading from './components/Loading';

const Landing = lazy(() => import('./pages/Landing'));
const Login = lazy(() => import('./pages/Login'));
const Register = lazy(() => import('./pages/Register'));
const Dashboard = lazy(() => import('./pages/Dashboard'));
const Appointments = lazy(() => import('./pages/Appointments'));
const HealthLogs = lazy(() => import('./pages/HealthLogs'));
const EHR = lazy(() => import('./pages/EHR'));
const DoctorDashboard = lazy(() => import('./pages/DoctorDashboard'));
const BookAppointment = lazy(() => import('./pages/BookAppointment'));

function PrivateRoute({ children, roles }) {
  const { user, loading } = useAuth();
  if (loading) return <Loading />;
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/app/dashboard" replace />;
  return children;
}

export default function App() {
  return (
    <Suspense fallback={<Loading />}>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/app" element={<PrivateRoute><Layout /></PrivateRoute>}>
          <Route index element={<Navigate to="/app/dashboard" replace />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="appointments" element={<Appointments />} />
          <Route path="appointments/book" element={<PrivateRoute roles={['patient']}><BookAppointment /></PrivateRoute>} />
          <Route path="health" element={<HealthLogs />} />
          <Route path="ehr" element={<EHR />} />
          <Route path="doctor" element={<PrivateRoute roles={['doctor', 'admin', 'health_worker']}><DoctorDashboard /></PrivateRoute>} />
        </Route>
        <Route path="/dashboard" element={<Navigate to="/app/dashboard" replace />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  );
}
