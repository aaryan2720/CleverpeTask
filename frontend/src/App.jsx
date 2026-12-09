import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/login/Login';
import { AuthProvider, useAuth } from './store/AuthContext';

function DashboardPlaceholder() {
  const { user, logout } = useAuth();

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC] px-6">
      <div className="w-full max-w-md rounded-xl border border-[#E2E8F0] bg-white p-8 text-center shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
        <p className="text-xs font-semibold tracking-wider text-[#1D4ED8] uppercase">
          CleverPe Admin Portal
        </p>
        <h1 className="mt-2 text-2xl font-bold text-[#0F172A]">
          Dashboard Coming Next
        </h1>
        <p className="mt-2 text-sm text-[#475569]">
          Signed in as{' '}
          <span className="font-medium text-[#0F172A]">
            {user?.email || 'Admin'}
          </span>
        </p>
        <button
          type="button"
          onClick={logout}
          className="mt-6 inline-flex cursor-pointer items-center justify-center rounded-lg bg-[#1D4ED8] px-4 py-2 text-sm font-semibold text-white transition duration-150 ease-out hover:bg-[#0037B0]"
        >
          Sign Out
        </button>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Toaster position="top-right" toastOptions={{ duration: 3500 }} />
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <DashboardPlaceholder />
              </ProtectedRoute>
            }
          />
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
