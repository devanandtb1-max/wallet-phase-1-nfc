import type { ReactNode } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { HomePage } from './pages/HomePage';
import { ProfilePage } from './pages/ProfilePage';
import { EditProfilePage } from './pages/EditProfilePage';
import { LoginPage } from './pages/LoginPage';
import { ActivityPage } from './pages/ActivityPage';
import { SettingsPage } from './pages/SettingsPage';

function ProtectedRoute({ children }: { children: ReactNode }) {
  const { isLoggedIn, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', backgroundColor: '#0b0f19', color: '#38bdf8', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <p style={{ fontWeight: 600 }}>Authenticating...</p>
      </div>
    );
  }

  if (!isLoggedIn) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
}

function AppRoutes() {
  return (
    <Routes>
      {/* Root App Dashboard Screen */}
      <Route path="/" element={<HomePage />} />
      <Route path="/dashboard" element={<HomePage />} />

      {/* Public dynamic profile card route */}
      <Route path="/user/:username" element={<ProfilePage />} />

      {/* System Activity & Logs */}
      <Route path="/activity" element={<ActivityPage />} />

      {/* System Settings & Config */}
      <Route path="/settings" element={<SettingsPage />} />

      {/* Owner Login / Register route */}
      <Route path="/login" element={<LoginPage />} />

      {/* Protected Profile Edit Route */}
      <Route
        path="/user/:username/edit"
        element={
          <ProtectedRoute>
            <EditProfilePage />
          </ProtectedRoute>
        }
      />

      {/* Catch-all redirect to Home */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

function App() {
  return (
    <AuthProvider>
      <Router>
        <AppRoutes />
      </Router>
    </AuthProvider>
  );
}

export default App;