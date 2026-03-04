import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Link, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import Register from './pages/Register';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import UploadPhoto from './pages/UploadPhoto';
import Alerts from './pages/Alerts';
import './index.css';

const ProtectedRoute = ({ children }) => {
  const { isAuthenticated } = useAuth();
  return isAuthenticated ? children : <Navigate to="/login" />;
};

const Navigation = () => {
  const { isAuthenticated, logout, user } = useAuth();
  const location = useLocation();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  if (!isAuthenticated) return null;

  const isActive = (path) => location.pathname === path;

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 bg-white border-b border-slate-200 shadow-sm`}>
      <div className="w-full max-w-[1920px] mx-auto px-4 sm:px-6">
        <div className="flex justify-between items-center h-12">
          <div className="flex items-center space-x-2 group">
            <div className="w-10 h-10 bg-linear-to-br from-primary-600 to-indigo-600 rounded-xl flex items-center justify-center text-white text-xl shadow-lg shadow-primary-500/20 group-hover:rotate-12 transition-transform duration-300">🛡️</div>
            <Link to="/dashboard" className="text-2xl font-black bg-linear-to-r from-primary-600 to-indigo-600 bg-clip-text text-transparent tracking-tighter">
              FaceConsent
            </Link>
          </div>

          <div className="hidden md:flex items-center space-x-10">
            {[
              { path: '/dashboard', label: 'Dashboard' },
              { path: '/upload', label: 'Upload Photo' },
              { path: '/alerts', label: 'Privacy Alerts' },
            ].map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className={`nav-link ${isActive(item.path) ? 'nav-link-active' : ''}`}
              >
                {item.label}
              </Link>
            ))}

            <button
              onClick={logout}
              className="ml-4 px-5 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-slate-800 transition-all shadow-lg shadow-slate-900/10 hover:-translate-y-0.5"
            >
              Sign Out
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
};

function AppContent() {
  return (
    <div className="min-h-screen bg-slate-50">
      <Navigation />
      <main className="pt-16">
        <Routes>
          <Route path="/register" element={<Register />} />
          <Route path="/login" element={<Login />} />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            }
          />

          <Route
            path="/upload"
            element={
              <ProtectedRoute>
                <UploadPhoto />
              </ProtectedRoute>
            }
          />
          <Route
            path="/alerts"
            element={
              <ProtectedRoute>
                <Alerts />
              </ProtectedRoute>
            }
          />
          <Route path="/" element={<Navigate to="/dashboard" />} />
        </Routes>
      </main>


    </div>
  );
}

function App() {
  return (
    <Router>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </Router>
  );
}

export default App;
