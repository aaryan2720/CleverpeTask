import CreateCustomer from './pages/createCustomer';
import GetCustomerById from './pages/getCustomerById';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './store/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import PublicLayout from './layouts/public';
import AppLayout from './layouts/app';
import Login from './pages/login';
import Dashboard from './pages/dashboard';
import GetAllMerchants from './pages/getAllMerchants';
import CreateMerchant from './pages/createMerchant';
import GetMerchantById from './pages/getMerchantById';
import GetAllCustomers from './pages/getAllCustomers';
import GetAllOrdersPage from './pages/getAllOrders';
import CreateOrderPage from './pages/createOrder';
import GetAllLenders from './pages/getAllLenders';
import GetOrderByIdPage from './pages/getOrderById';
import ReportsPage from './pages/reports';
import MyProfile from './pages/myProfile';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Toaster position="top-right" />
        <Routes>
          <Route element={<PublicLayout />}>
            <Route path="/login" element={<Login />} />
          </Route>

          <Route element={<ProtectedRoute />}>
            <Route element={<AppLayout />}>
              <Route path="/" element={<Navigate to="/dashboard" replace />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/merchants" element={<GetAllMerchants />} />
              <Route path="/merchants/new" element={<CreateMerchant />} />
              <Route path="/merchants/create" element={<CreateMerchant />} />
              <Route path="/merchants/:id" element={<GetMerchantById />} />
              <Route path="/customers" element={<GetAllCustomers />} />
              <Route path="/customers/create" element={<CreateCustomer />} />
              <Route path="/customers/:id" element={<GetCustomerById />} />
              <Route path="/orders" element={<GetAllOrdersPage />} />
              <Route path="/orders/create" element={<CreateOrderPage />} />
              <Route path="/orders/:id" element={<GetOrderByIdPage mode="view" />} />
              <Route path="/orders/:id/edit" element={<GetOrderByIdPage mode="edit" />} />
              <Route path="/lenders" element={<GetAllLenders />} />
              <Route path="/reports" element={<ReportsPage />} />
              <Route path="/profile" element={<MyProfile />} />
            </Route>
          </Route>

          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
