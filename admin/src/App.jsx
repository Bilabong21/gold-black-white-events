import React, { useEffect, useState } from 'react';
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
import ChangeRequests from './pages/ChangeRequests';
import Complaints from './pages/Complaints';
import CommitteeMembers from './pages/CommitteeMembers';
import Calendar from './pages/Calendar';
import { getToken, graphql } from './lib/api';
import { removeToken } from './lib/api';

const ME_QUERY = `query { me { id userId firstName lastName email phone role status avatarUrl secretaryScope secretaryScopeValue isSuperAdmin createdAt } }`;

// ── Route guard ──────────────────────────────────────────────────
// Checks for a JWT token in localStorage and verifies the profile
// is an approved administrator or moderator before granting access.
function ProtectedConsole() {
  const location = useLocation();
  const [checking, setChecking] = useState(true);
  const [allowed, setAllowed] = useState(false);

  useEffect(() => {
    let cancelled = false;

    const check = async () => {
      const token = getToken();
      if (!token) {
        if (!cancelled) { setAllowed(false); setChecking(false); }
        return;
      }

      try {
        const data = await graphql(ME_QUERY);
        const profile = data?.me;

        const ok = profile &&
          ['administrator', 'moderator'].includes(profile.role) &&
          profile.status === 'approved';

        if (!ok && !cancelled) removeToken();
        if (!cancelled) { setAllowed(!!ok); setChecking(false); }
      } catch {
        if (!cancelled) { removeToken(); setAllowed(false); setChecking(false); }
      }
    };

    check();

    return () => { cancelled = true; };
  }, []);

  if (checking) return <div className="loading-screen">Loading…</div>;
  if (!allowed) return <Navigate to="/login" replace state={{ from: location }} />;

  return (
    <AdminLayout>
      <Routes>
        <Route path="/"                  element={<Dashboard />} />
        <Route path="/requests"          element={<EventRequests />} />
        <Route path="/categories"        element={<Categories />} />
        <Route path="/churches"          element={<Churches />} />
        <Route path="/secretaries"       element={<SecretaryRequests />} />
        <Route path="/administrators"    element={<Administrators />} />
        <Route path="/change-requests"   element={<ChangeRequests />} />
        <Route path="/complaints"        element={<Complaints />} />
        <Route path="/calendar"          element={<Calendar />} />
        <Route path="/committee-members" element={<CommitteeMembers />} />
        <Route path="/profile"           element={<Profile />} />
        <Route path="/settings"          element={<Settings />} />
        <Route path="*"                  element={<Navigate to="/" replace />} />
      </Routes>
    </AdminLayout>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login"  element={<AdminLogin />} />
        <Route path="/signup" element={<AdminSignup />} />
        <Route path="/*"      element={<ProtectedConsole />} />
      </Routes>
    </BrowserRouter>
  );
}
