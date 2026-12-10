import { useEffect, useRef, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  BarChart3,
  ChevronDown,
  HelpCircle,
  LayoutGrid,
  LogOut,
  Menu,
  Settings,
  ShoppingBag,
  Store,
  User,
  Users,
  X,
  Zap,
} from 'lucide-react';
import { useAuth } from '../store/AuthContext';

const MAIN_MENU_ITEMS = [
  { label: 'Dashboard', to: '/dashboard', icon: LayoutGrid },
  { label: 'Merchants', to: '/merchants', icon: Store },
  { label: 'Customers', to: '/customers', icon: Users },
  { label: 'Orders', to: '/orders', icon: ShoppingBag },
  { label: 'Reports', to: '/reports', icon: BarChart3 },
];

const SETTINGS_MENU_ITEMS = [
  { label: 'Settings', to: '/profile', icon: Settings },
  { label: 'Help Center', to: '/help', icon: HelpCircle },
];

const ROUTE_BREADCRUMBS = {
  '/dashboard': { section: 'Overview', title: 'Dashboard' },
  '/merchants': { section: 'Operations', title: 'Merchants' },
  '/customers': { section: 'Operations', title: 'Customers' },
  '/orders': { section: 'Operations', title: 'Orders' },
  '/reports': { section: 'Analytics', title: 'Reports' },
  '/profile': { section: 'Settings', title: 'Settings' },
  '/help': { section: 'Support', title: 'Help Center' },
};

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

export default function DashboardLayout({ children }) {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const profileMenuRef = useRef(null);

  const breadcrumb = ROUTE_BREADCRUMBS[location.pathname] || {
    section: 'Overview',
    title: 'Dashboard',
  };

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

  const renderNavItem = (item) => {
    const Icon = item.icon;
    return (
      <NavLink
        key={item.to}
        to={item.to}
        onClick={() => setMobileMenuOpen(false)}
        className={({ isActive }) =>
          `group flex items-center gap-3 rounded-lg px-3 py-2 text-[13px] font-medium transition duration-150 ease-out ${
            isActive
              ? 'bg-[#1E293B] text-[#F8FAFC]'
              : 'text-[#94A3B8] hover:bg-[#1E293B]/60 hover:text-[#F8FAFC]'
          }`
        }
      >
        {({ isActive }) => (
          <>
            <Icon
              className={`h-4 w-4 shrink-0 transition duration-150 ease-out ${
                isActive
                  ? 'text-[#3B82F6]'
                  : 'text-[#94A3B8] group-hover:text-[#F8FAFC]'
              }`}
              strokeWidth={1.9}
            />
            <span>{item.label}</span>
          </>
        )}
      </NavLink>
    );
  };

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-[#0F172A] text-[#F8FAFC]">
      <div>
        {/* Brand Header */}
        <div className="flex h-14 items-center justify-between border-b border-[#1E293B] px-5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#1D4ED8]">
              <Zap className="h-4 w-4 text-white" strokeWidth={2.2} />
            </div>
            <span className="text-[16px] font-semibold tracking-tight text-[#F8FAFC]">
              Team B
            </span>
          </div>
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            aria-label="Close navigation menu"
            className="rounded-lg p-1 text-[#94A3B8] transition duration-150 ease-out hover:bg-[#1E293B] hover:text-[#F8FAFC] lg:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation Groups */}
        <nav
          aria-label="Admin sidebar navigation"
          className="space-y-6 px-3 py-5"
        >
          <div>
            <p className="mb-2 px-3 text-[11px] font-semibold tracking-[0.06em] text-[#64748B] uppercase">
              Main Menu
            </p>
            <div className="space-y-1">
              {MAIN_MENU_ITEMS.map(renderNavItem)}
            </div>
          </div>

          <div>
            <p className="mb-2 px-3 text-[11px] font-semibold tracking-[0.06em] text-[#64748B] uppercase">
              Settings
            </p>
            <div className="space-y-1">
              {SETTINGS_MENU_ITEMS.map(renderNavItem)}
            </div>
          </div>
        </nav>
      </div>

      {/* Bottom Admin Profile + Logout */}
      <div className="border-t border-[#1E293B] p-3">
        <div className="flex items-center justify-between gap-2 rounded-lg px-2.5 py-2">
          <div className="flex min-w-0 items-center gap-2.5">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#1E293B] text-xs font-semibold text-[#93C5FD] ring-1 ring-[#334155]">
              {initials}
            </div>
            <div className="min-w-0">
              <p className="truncate text-[13px] font-semibold text-[#F8FAFC]">
                {displayName}
              </p>
              <p className="truncate text-[11px] text-[#94A3B8]">
                {displayRole}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            title="Sign Out"
            aria-label="Sign out"
            className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg text-[#94A3B8] transition duration-150 ease-out hover:bg-[#1E293B] hover:text-[#FCA5A5] focus:outline-none focus:ring-2 focus:ring-[#3B82F6]/40"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A]">
      {/* Fixed Desktop Sidebar (w-60 = 240px) */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-60 lg:block">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer Overlay */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <div
            aria-hidden="true"
            onClick={() => setMobileMenuOpen(false)}
            className="fixed inset-0 bg-[#0F172A]/50 backdrop-blur-[1px]"
          />
          <aside className="relative z-50 w-60 max-w-[80vw] shadow-xl">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content Shell */}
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

            {/* Breadcrumb */}
            <div className="leading-tight">
              <p className="text-[11px] font-medium text-[#1D4ED8]">
                {breadcrumb.section}
              </p>
              <p className="text-sm font-semibold text-[#0F172A]">
                {breadcrumb.title}
              </p>
            </div>
          </div>

          {/* Right User Avatar & Menu */}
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

        {/* Page Content */}
        <main className="mx-auto w-full max-w-[1440px] flex-1 p-4 sm:p-6">
          {children ?? <Outlet />}
        </main>
      </div>
    </div>
  );
}
