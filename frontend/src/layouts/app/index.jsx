import { useEffect, useRef, useState } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { ChevronDown, LogOut, Menu, User } from 'lucide-react';
import { useAuth } from '../../store/AuthContext';
import Footer from './components/Footer';
import Sidebar from './components/Sidebar';

const ROUTE_BREADCRUMBS = {
  '/dashboard': { section: 'Overview', title: 'Dashboard' },
  '/merchants': { section: 'Operations', title: 'Merchants' },
  '/merchants/create': { section: 'Operations', title: 'Register Merchant' },
  '/customers': { section: 'Operations', title: 'Customers' },
  '/orders': { section: 'Operations', title: 'Orders' },
  '/reports': { section: 'Analytics', title: 'Reports' },
  '/profile': { section: 'Settings', title: 'Settings' },
  '/help': { section: 'Support', title: 'Help Center' },
};

function resolveBreadcrumb(pathname) {
  if (ROUTE_BREADCRUMBS[pathname]) {
    return ROUTE_BREADCRUMBS[pathname];
  }
  if (pathname.startsWith('/merchants/')) {
    return { section: 'Operations', title: 'Merchant Details' };
  }
  if (pathname.startsWith('/customers/')) {
    return { section: 'Operations', title: 'Customer Details' };
  }
  if (pathname.startsWith('/orders/')) {
    return { section: 'Operations', title: 'Order Details' };
  }
  return { section: 'Overview', title: 'Dashboard' };
}

function getInitials(name, email) {
  const source = (name || '').trim();
  if (source) {
    const parts = source.split(/\s+/);
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    }
    return source.slice(0, 2).toUpperCase();
  }
  if (email) {
    return email.slice(0, 2).toUpperCase();
  }
  return 'AD';
}

export default function AppLayout({ children }) {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const profileMenuRef = useRef(null);

  const breadcrumb = resolveBreadcrumb(location.pathname);
  const displayName = user?.name || 'Admin';
  const displayRole = user?.role || 'Admin';
  const initials = getInitials(user?.name, user?.email);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        profileMenuRef.current &&
        !profileMenuRef.current.contains(event.target)
      ) {
        setProfileMenuOpen(false);
      }
    };

    const handleEscape = (event) => {
      if (event.key === 'Escape') {
        setProfileMenuOpen(false);
        setMobileMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  const handleLogout = () => {
    logout();
    toast.success('Signed out successfully.');
    navigate('/login', { replace: true });
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A]">
      <Sidebar
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        displayName={displayName}
        displayRole={displayRole}
        initials={initials}
        onLogout={handleLogout}
      />

      <div className="flex min-h-screen flex-col lg:pl-60">
        {/* White Top Navbar (h-14) */}
        <header className="sticky top-0 z-20 flex h-14 items-center justify-between border-b border-[#E2E8F0] bg-[#FFFFFF] px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="rounded-lg p-1.5 text-[#475569] transition duration-150 ease-out hover:bg-[#F1F5F9] hover:text-[#0F172A] lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>

            <div className="leading-tight">
              <p className="text-[11px] font-medium text-[#1D4ED8]">
                {breadcrumb.section}
              </p>
              <p className="text-sm font-semibold text-[#0F172A]">
                {breadcrumb.title}
              </p>
            </div>
          </div>

          {/* Right User Avatar & Dropdown */}
          <div className="relative" ref={profileMenuRef}>
            <button
              type="button"
              onClick={() => setProfileMenuOpen((prev) => !prev)}
              aria-expanded={profileMenuOpen}
              aria-haspopup="menu"
              className="flex cursor-pointer items-center gap-2 rounded-full py-1 pl-1 pr-2 transition duration-150 ease-out hover:bg-[#F1F5F9] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/25"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#1D4ED8] text-xs font-semibold text-white">
                {initials}
              </span>
              <ChevronDown className="hidden h-3.5 w-3.5 text-[#64748B] sm:block" />
            </button>

            {profileMenuOpen && (
              <div
                role="menu"
                className="absolute right-0 mt-2 w-52 rounded-[10px] border border-[#E2E8F0] bg-[#FFFFFF] py-1.5 shadow-[0_4px_12px_rgba(15,23,42,0.06)]"
              >
                <div className="border-b border-[#E2E8F0] px-3.5 py-2">
                  <p className="truncate text-[13px] font-semibold text-[#0F172A]">
                    {displayName}
                  </p>
                  <p className="truncate text-xs text-[#64748B]">
                    {user?.email || 'admin@cleverpe.com'}
                  </p>
                </div>

                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setProfileMenuOpen(false);
                    navigate('/profile');
                  }}
                  className="flex w-full cursor-pointer items-center gap-2.5 px-3.5 py-2 text-left text-[13px] text-[#334155] transition duration-150 ease-out hover:bg-[#F8FAFC] hover:text-[#0F172A]"
                >
                  <User className="h-4 w-4 text-[#64748B]" />
                  <span>Profile &amp; Settings</span>
                </button>

                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setProfileMenuOpen(false);
                    handleLogout();
                  }}
                  className="flex w-full cursor-pointer items-center gap-2.5 px-3.5 py-2 text-left text-[13px] text-[#B91C1C] transition duration-150 ease-out hover:bg-[#FEE2E2]/60"
                >
                  <LogOut className="h-4 w-4" />
                  <span>Sign Out</span>
                </button>
              </div>
            )}
          </div>
        </header>

        {/* Fluid Main Content */}
        <main className="mx-auto w-full max-w-[1440px] flex-1 p-4 sm:p-6">
          {children ?? <Outlet />}
        </main>

        <Footer />
      </div>
    </div>
  );
}
