import { useState } from 'react';
import { Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import Sidebar from './components/Sidebar.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import Dashboard from './pages/Dashboard.jsx';
import SessionForm from './pages/SessionForm.jsx';
import { getStoredUser, getToken, saveAuth, clearAuth } from './api.js';

export default function App() {
  // logged-in user lives here and is passed down as props
  const [user, setUser] = useState(() => (getToken() ? getStoredUser() : null));
  const navigate = useNavigate();

  const handleLogin = (token, userData) => {
    saveAuth(token, userData);
    setUser(userData);
    navigate('/dashboard');
  };

  const handleLogout = () => {
    clearAuth();
    setUser(null);
    navigate('/login');
  };

  const routes = (
    <Routes>
      <Route path="/" element={<Navigate to={user ? '/dashboard' : '/login'} replace />} />
      <Route
        path="/login"
        element={user ? <Navigate to="/dashboard" replace /> : <Login onLogin={handleLogin} />}
      />
      <Route
        path="/register"
        element={user ? <Navigate to="/dashboard" replace /> : <Register onLogin={handleLogin} />}
      />
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute user={user}>
            <Dashboard user={user} onLogout={handleLogout} />
          </ProtectedRoute>
        }
      />
      <Route
        path="/sessions/new"
        element={
          <ProtectedRoute user={user}>
            <SessionForm onLogout={handleLogout} />
          </ProtectedRoute>
        }
      />
      <Route
        path="/sessions/:id/edit"
        element={
          <ProtectedRoute user={user}>
            <SessionForm onLogout={handleLogout} />
          </ProtectedRoute>
        }
      />
      <Route path="*" element={<p className="empty">Page not found.</p>} />
    </Routes>
  );

  // login / register pages are full screen; everything else sits next to the sidebar
  if (!user) return routes;

  return (
    <div className="app-shell">
      <Sidebar user={user} onLogout={handleLogout} />
      <main className="content">{routes}</main>
    </div>
  );
}