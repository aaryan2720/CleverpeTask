import { NavLink } from 'react-router-dom';
import {
  BarChart3,
  HelpCircle,
  LayoutGrid,
  LogOut,
  Settings,
  ShoppingBag,
  Store,
  Users,
  X,
  Zap,
} from 'lucide-react';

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

export default function Sidebar({
  mobileOpen = false,
  onCloseMobile,
  displayName = 'Admin',
  displayRole = 'Admin',
  initials = 'AD',
  onLogout,
}) {
  const renderNavItem = (item) => {
    const Icon = item.icon;
    return (
      <NavLink
        key={item.to}
        to={item.to}
        onClick={onCloseMobile}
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

  const content = (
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
          {onCloseMobile && (
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Close navigation menu"
              className="rounded-lg p-1 text-[#94A3B8] transition duration-150 ease-out hover:bg-[#1E293B] hover:text-[#F8FAFC] lg:hidden"
            >
              <X className="h-5 w-5" />
            </button>
          )}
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
            onClick={onLogout}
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
    <>
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-60 lg:block">
        {content}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <div
            aria-hidden="true"
            onClick={onCloseMobile}
            className="fixed inset-0 bg-[#0F172A]/50 backdrop-blur-[1px]"
          />
          <aside className="relative z-50 w-60 max-w-[80vw] shadow-xl">
            {content}
          </aside>
        </div>
      )}
    </>
  );
}
