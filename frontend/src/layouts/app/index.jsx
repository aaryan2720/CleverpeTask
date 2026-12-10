import { useState } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import { Menu, Zap } from 'lucide-react';
import { useAuth } from '../../store/AuthContext';
// import Sidebar from './components/Sidebar';
import Footer from './components/Footer';
import Sidebar from './components/Sidebar';


function getInitials(name) {
  if (!name) return 'AD';
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export default function AppLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const displayName = user?.name || 'Rohan Mehta';
  const displayRole = user?.role || 'Admin';
  const initials = getInitials(displayName);

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] text-[#0f172a]">
      <Sidebar
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
        displayName={displayName}
        displayRole={displayRole}
        initials={initials}
        onLogout={handleLogout}
      />

      <div className="flex min-h-screen flex-col lg:pl-60">
        {/* Mobile Top Bar */}
        <header className="sticky top-0 z-20 flex h-14 items-center justify-between border-b border-[#e2e8f0] bg-white px-4 lg:hidden">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#1d4ed8] text-white">
              <Zap className="h-4 w-4" strokeWidth={2.2} />
            </div>
            <span className="text-[15px] font-semibold tracking-tight text-[#0f172a]">
              CleverPe
            </span>
          </div>
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Open navigation menu"
            className="rounded-lg p-2 text-[#475569] hover:bg-[#f1f5f9] hover:text-[#0f172a]"
          >
            <Menu className="h-5 w-5" />
          </button>
        </header>

        <main className="flex-1 p-6">
          <Outlet />
        </main>

        <Footer />
      </div>
    </div>
  );
}
