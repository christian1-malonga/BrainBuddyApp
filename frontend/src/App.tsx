import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './auth';
import { Layout } from './components/Layout';
import AuthPage from './pages/AuthPage';
import Campus from './pages/Campus';
import CourseView from './pages/CourseView';
import Dashboard from './pages/Dashboard';
import Learning from './pages/Learning';
import Profile from './pages/Profile';
import Transport from './pages/Transport';

function Routed() {
  const { user, loading } = useAuth();
  if (loading) return <div className="grid min-h-screen place-items-center text-slate-400">Loading BrainBuddy…</div>;
  if (!user) return <AuthPage />;
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Dashboard />} />
        <Route path="transport" element={<Transport />} />
        <Route path="campus" element={<Campus />} />
        <Route path="learning" element={<Learning />} />
        <Route path="learning/:slug" element={<CourseView />} />
        <Route path="profile" element={<Profile />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider><Routed /></AuthProvider>
    </BrowserRouter>
  );
}
