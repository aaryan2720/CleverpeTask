import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import ProtectedRoute from './components/ProtectedRoute';
import AppLayout from './layouts/app';
import PublicLayout from './layouts/public';
import CreateMerchant from './pages/createMerchant';
import Dashboard from './pages/dashboard';
import GetAllCustomers from './pages/getAllCustomers';
import GetAllMerchants from './pages/getAllMerchants';
import GetAllOrders from './pages/getAllOrders';
import GetMerchantById from './pages/getMerchantById';
import Login from './pages/login';
import MyProfile from './pages/myProfile';
import Reports from './pages/reports';
import { AuthProvider } from './store/AuthContext';

function HelpCenterPlaceholder() {
  return (
    <div className="rounded-[10px] border border-[#E2E8F0] bg-[#FFFFFF] p-8 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
      <h1 className="text-[20px] font-semibold text-[#0F172A]">Help Center</h1>
      <p className="mt-1 text-sm text-[#475569]">
        Documentation and support resources for CleverPe Team B admins.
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
          <Route element={<PublicLayout />}>
            <Route path="/login" element={<Login />} />
          </Route>

          <Route
            element={
              <ProtectedRoute>
                <AppLayout />
              </ProtectedRoute>
            }
          >
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/merchants" element={<GetAllMerchants />} />
            <Route path="/merchants/create" element={<CreateMerchant />} />
            <Route path="/merchants/:id" element={<GetMerchantById />} />
            <Route path="/customers" element={<GetAllCustomers />} />
            <Route path="/orders" element={<GetAllOrders />} />
            <Route path="/reports" element={<Reports />} />
            <Route path="/profile" element={<MyProfile />} />
            <Route path="/help" element={<HelpCenterPlaceholder />} />
          </Route>

          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
