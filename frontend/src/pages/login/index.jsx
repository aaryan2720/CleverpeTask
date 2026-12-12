import { Navigate } from 'react-router-dom';
import { useAuth } from '../../store/AuthContext';
import LoginBrandPanel from './components/LoginBrandPanel';
import LoginForm from './components/LoginForm';

export default function Login() {
  const { isAuthenticated } = useAuth();

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <div className="min-h-screen w-full grid grid-cols-1 lg:grid-cols-2 bg-white">
      <LoginBrandPanel />
      <LoginForm />
    </div>
  );
}
