import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import AdminLayout from './components/layout/AdminLayout';
import Dashboard from './pages/Dashboard';
import Categories from './pages/Categories';
import EventRequests from './pages/EventRequests';
import Churches from './pages/Churches';
import Profile from './pages/Profile';
import Settings from './pages/Settings';
import SecretaryRequests from './pages/SecretaryRequests';
import Administrators from './pages/Administrators';
import AdminLogin from './pages/AdminLogin';
import AdminSignup from './pages/AdminSignup';
import { currentAdmin } from './lib/admin-auth';
import ChangeRequests from './pages/ChangeRequests';
import Complaints from './pages/Complaints';

function ProtectedConsole() { const location = useLocation(); if (!currentAdmin()) return <Navigate to="/login" replace state={{ from: location }} />; return <AdminLayout><Routes>
  <Route path="/" element={<Dashboard />} /><Route path="/requests" element={<EventRequests />} />
  <Route path="/categories" element={<Categories />} /><Route path="/churches" element={<Churches />} />
  <Route path="/secretaries" element={<SecretaryRequests />} /><Route path="/administrators" element={<Administrators />} />
  <Route path="/change-requests" element={<ChangeRequests />} />
  <Route path="/complaints" element={<Complaints />} />
  <Route path="/profile" element={<Profile />} /><Route path="/settings" element={<Settings />} />
  <Route path="*" element={<Navigate to="/" replace />} />
</Routes></AdminLayout>; }

export default function App() {
  return <BrowserRouter><Routes><Route path="/login" element={<AdminLogin />} /><Route path="/signup" element={<AdminSignup />} /><Route path="/*" element={<ProtectedConsole />} /></Routes></BrowserRouter>;
}
