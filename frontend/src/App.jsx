import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import ProtectedRoute from './components/ProtectedRoute';
import DashboardLayout from './layouts/DashboardLayout';
import Dashboard from './pages/dashboard';
import Login from './pages/login/Login';
import { AuthProvider } from './store/AuthContext';

function ModulePlaceholder({ title }) {
  return (
    <div className="rounded-[10px] border border-dashed border-[#E2E8F0] bg-[#FFFFFF] p-8 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
      <h1 className="text-[20px] font-semibold text-[#0F172A]">{title}</h1>
      <p className="mt-1 text-sm text-[#475569]">
        This module will be implemented in an upcoming step.
      </p>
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
            element={
              <ProtectedRoute>
                <DashboardLayout />
              </ProtectedRoute>
            }
          >
            <Route path="/dashboard" element={<Dashboard />} />
            <Route
              path="/merchants"
              element={<ModulePlaceholder title="Merchants" />}
            />
            <Route
              path="/customers"
              element={<ModulePlaceholder title="Customers" />}
            />
            <Route
              path="/orders"
              element={<ModulePlaceholder title="Orders" />}
            />
            <Route
              path="/reports"
              element={<ModulePlaceholder title="Reports" />}
            />
            <Route
              path="/profile"
              element={<ModulePlaceholder title="Settings & Profile" />}
            />
            <Route
              path="/help"
              element={<ModulePlaceholder title="Help Center" />}
            />
          </Route>

          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
