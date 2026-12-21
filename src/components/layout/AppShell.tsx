import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Compass,
  Building2,
  CalendarCheck2,
  User,
  Menu,
  X,
  Moon,
  Sun,
  ShieldCheck,
  PlusCircle,
  MapPin,
  Image as ImageIcon,
  Phone,
  Info,
  LogOut,
  FileText,
  Lock,
  RotateCcw,
} from 'lucide-react';
import logo from '@/assets/logo.png';
import { useAuth } from '@/contexts/AuthContext';
import { useTheme } from '@/contexts/ThemeContext';
import { PWAInstallButton } from '@/components/pwa/PWAInstallButton';
import { OfflineIndicator } from '@/components/pwa/OfflineIndicator';
import { roleLabel } from '@/lib/userRole';

export const AppShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, profileName, userRole, isPropertyOwner, signOut } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [menuOpen, setMenuOpen] = useState(false);

  const isDetailOrBooking =
    location.pathname.startsWith('/property/') || location.pathname === '/booking';

  const navItems = [
    { to: '/', label: 'Explore', icon: Compass },
    { to: '/properties', label: 'Stays', icon: Building2 },
    { to: '/my-bookings', label: 'Trips', icon: CalendarCheck2 },
    { to: user ? '#account' : '/auth', label: user ? 'Account' : 'Sign In', icon: User },
  ];

  const isActive = (path: string) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname.startsWith(path);
  };

  const handleSignOut = async () => {
    await signOut();
    setMenuOpen(false);
    navigate('/');
  };

  return (
    <div className="min-h-dvh bg-[#FCFBF8] text-[#172722] dark:bg-[#0E1A16] dark:text-[#F4EFE6]">
      <OfflineIndicator />

      {/* Desktop Top Bar (3-zone contract) + Compact Mobile Top Bar (56px) */}
      <header className="sticky top-0 z-40 h-14 border-b border-[#E5DFD4]/90 bg-[#FCFBF8]/92 backdrop-blur-md md:h-16 dark:border-[#20352D] dark:bg-[#0E1A16]/92">
        <div className="mx-auto flex h-full max-w-7xl items-center justify-between gap-4 px-4 md:gap-8 md:px-6">
          {/* Zone 1: Single-line brand mark */}
          <Link
            to="/"
            className="flex shrink-0 items-center gap-2 whitespace-nowrap font-serif text-2xl font-semibold tracking-tight text-[#1A3B30] dark:text-[#F4EFE6]"
          >
            <img src={logo} alt="BapusVilla" className="h-8 w-8 rounded-lg object-contain" />
            <span>BapusVilla</span>
          </Link>

          {/* Zone 2: Desktop single-line text links */}
          <nav className="hidden items-center gap-7 text-sm font-medium text-[#4B5A54] md:flex dark:text-[#B4C2BC]">
            <Link
              to="/properties"
              className="shrink-0 whitespace-nowrap transition-colors hover:text-[#1A3B30] dark:hover:text-white"
            >
              Stays
            </Link>
            <Link
              to="/destinations"
              className="shrink-0 whitespace-nowrap transition-colors hover:text-[#1A3B30] dark:hover:text-white"
            >
              Destinations
            </Link>
            <Link
              to="/rooms"
              className="shrink-0 whitespace-nowrap transition-colors hover:text-[#1A3B30] dark:hover:text-white"
            >
              Rooms
            </Link>
            <Link
              to="/my-bookings"
              className="shrink-0 whitespace-nowrap transition-colors hover:text-[#1A3B30] dark:hover:text-white"
            >
              My Trips
            </Link>
            <Link
              to={isPropertyOwner ? '/admin' : '/list-property'}
              className="shrink-0 whitespace-nowrap transition-colors hover:text-[#1A3B30] dark:hover:text-white"
            >
              {isPropertyOwner ? 'Host Portal' : 'List Property'}
            </Link>
          </nav>

          {/* Zone 3: Single primary action (desktop) / compact menu trigger (mobile) */}
          <div className="flex shrink-0 items-center gap-2">
            <div className="hidden md:flex md:items-center md:gap-2">
              <button
                type="button"
                onClick={toggleTheme}
                className="flex h-10 w-10 items-center justify-center rounded-xl text-[#4B5A54] hover:bg-[#F4F0E8] dark:text-[#CBD5D0] dark:hover:bg-[#192D26]"
                aria-label="Toggle dark mode"
              >
                {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              </button>
              <PWAInstallButton compact />
              <Link
                to={user ? '/my-bookings' : '/auth'}
                className="inline-flex h-10 shrink-0 items-center justify-center whitespace-nowrap rounded-xl bg-[#D4653E] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#B9512D]"
              >
                {user ? profileName?.split(' ')[0] || 'Account' : 'Sign In'}
              </Link>
            </div>

            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              className="flex h-11 w-11 items-center justify-center rounded-xl text-[#172722] hover:bg-[#F4F0E8] md:hidden dark:text-[#F4EFE6] dark:hover:bg-[#192D26]"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className={isDetailOrBooking ? 'pb-24 md:pb-12' : 'pb-20 md:pb-12'}>{children}</main>

      {/* Desktop Footer */}
      <footer className="hidden border-t border-[#E5DFD4] bg-[#1A3B30] text-[#F4EFE6] md:block dark:border-[#20352D] dark:bg-[#0A1411]">
        <div className="mx-auto grid max-w-7xl grid-cols-4 gap-10 px-6 py-12">
          <div>
            <p className="font-serif text-2xl font-semibold">BapusVilla</p>
            <p className="mt-3 text-sm leading-relaxed text-[#CBD5D0]">
              Handpicked luxury villas, resorts, and heritage stays across India with live account
              sync across web and Android.
            </p>
          </div>
          <div>
            <h4 className="font-serif text-lg font-semibold">Explore</h4>
            <div className="mt-3 flex flex-col gap-2 text-sm text-[#CBD5D0]">
              <Link to="/properties" className="hover:text-white">All Stays</Link>
              <Link to="/destinations" className="hover:text-white">Destinations</Link>
              <Link to="/rooms" className="hover:text-white">Rooms & Suites</Link>
              <Link to="/gallery" className="hover:text-white">Gallery</Link>
            </div>
          </div>
          <div>
            <h4 className="font-serif text-lg font-semibold">Company</h4>
            <div className="mt-3 flex flex-col gap-2 text-sm text-[#CBD5D0]">
              <Link to="/about" className="hover:text-white">About Us</Link>
              <Link to="/contact" className="hover:text-white">Contact</Link>
              <Link to="/list-property" className="hover:text-white">List Property</Link>
              <Link to="/admin" className="hover:text-white">Host Portal</Link>
            </div>
          </div>
          <div>
            <h4 className="font-serif text-lg font-semibold">Policies</h4>
            <div className="mt-3 flex flex-col gap-2 text-sm text-[#CBD5D0]">
              <Link to="/privacy" className="hover:text-white">Privacy Policy</Link>
              <Link to="/terms" className="hover:text-white">Terms & Conditions</Link>
              <Link to="/cancellation-refund" className="hover:text-white">Cancellation & Refund</Link>
            </div>
            <p className="mt-4 text-xs text-[#9DB0A8]">hello@bapusvilla.com · +91 98765 43210</p>
          </div>
        </div>
        <div className="border-t border-white/10 py-4 text-center text-xs text-[#9DB0A8]">
          © {new Date().getFullYear()} BapusVilla. All rights reserved.
        </div>
      </footer>

      {/* Mobile Bottom Tab Bar (64px height, thumb zone, hidden on detail/booking where sticky CTA owns bottom) */}
      {!isDetailOrBooking && (
        <nav
          aria-label="Primary mobile navigation"
          className="pb-safe fixed inset-x-0 bottom-0 z-40 border-t border-[#E5DFD4] bg-[#FCFBF8]/95 backdrop-blur-md md:hidden dark:border-[#20352D] dark:bg-[#0E1A16]/95"
        >
          <div className="grid h-16 grid-cols-4 items-center">
            {navItems.map((item) => {
              const Icon = item.icon;
              if (item.to === '#account') {
                return (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => setMenuOpen(true)}
                    className="flex min-h-[48px] flex-col items-center justify-center gap-0.5 text-[#5B6963] transition-colors active:scale-95 dark:text-[#9DB0A8]"
                  >
                    <Icon className="h-5 w-5" />
                    <span className="text-[11px] font-medium">{item.label}</span>
                  </button>
                );
              }
              const active = isActive(item.to);
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`flex min-h-[48px] flex-col items-center justify-center gap-0.5 transition-colors active:scale-95 ${
                    active
                      ? 'text-[#D4653E]'
                      : 'text-[#5B6963] hover:text-[#172722] dark:text-[#9DB0A8]'
                  }`}
                >
                  <Icon className="h-5 w-5" strokeWidth={active ? 2.4 : 1.9} />
                  <span className={`text-[11px] ${active ? 'font-semibold' : 'font-medium'}`}>
                    {item.label}
                  </span>
                </Link>
              );
            })}
          </div>
        </nav>
      )}

      {/* Mobile Drawer / Account & More Sheet */}
      {menuOpen && (
        <div
          className="fixed inset-0 z-[75] flex justify-end bg-black/45 backdrop-blur-xs"
          onClick={() => setMenuOpen(false)}
        >
          <aside
            className="flex h-full w-[86%] max-w-sm flex-col overflow-y-auto bg-[#FCFBF8] p-5 shadow-2xl dark:bg-[#101F1A]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#E5DFD4] pb-4 dark:border-[#223930]">
              <div className="flex items-center gap-2.5">
                <img src={logo} alt="BapusVilla" className="h-9 w-9 rounded-lg object-contain" />
                <div>
                  <p className="font-serif text-xl font-semibold text-[#1A3B30] dark:text-[#F4EFE6]">
                    BapusVilla
                  </p>
                  <p className="text-[11px] text-[#5B6963] dark:text-[#9DB0A8]">
                    Synced with Web & Android
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F4F0E8] text-[#172722] dark:bg-[#1B3129] dark:text-[#F4EFE6]"
                aria-label="Close menu"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* User Account Block */}
            <div className="mt-4 rounded-2xl border border-[#E5DFD4] bg-[#F4F0E8]/70 p-4 dark:border-[#223930] dark:bg-[#172B24]">
              {user ? (
                <div>
                  <p className="truncate text-sm font-semibold text-[#172722] dark:text-[#F4EFE6]">
                    {profileName || user.email}
                  </p>
                  <p className="mt-0.5 truncate text-xs text-[#5B6963] dark:text-[#9DB0A8]">
                    {user.email} · {userRole ? roleLabel[userRole] : 'Guest'}
                  </p>
                  <div className="mt-3 flex gap-2">
                    <Link
                      to="/my-bookings"
                      onClick={() => setMenuOpen(false)}
                      className="flex h-10 flex-1 items-center justify-center rounded-xl bg-[#1A3B30] text-xs font-semibold text-white dark:bg-[#D4653E]"
                    >
                      My Trips
                    </Link>
                    <button
                      type="button"
                      onClick={handleSignOut}
                      className="flex h-10 items-center justify-center gap-1.5 rounded-xl border border-[#D8CFC0] px-3 text-xs font-semibold text-[#172722] dark:border-[#2E493E] dark:text-[#F4EFE6]"
                    >
                      <LogOut className="h-3.5 w-3.5" />
                      Sign Out
                    </button>
                  </div>
                </div>
              ) : (
                <div>
                  <p className="text-sm font-semibold text-[#172722] dark:text-[#F4EFE6]">
                    Sign in to sync your bookings
                  </p>
                  <p className="mt-0.5 text-xs text-[#5B6963] dark:text-[#9DB0A8]">
                    Use the same account as BapusVilla web.
                  </p>
                  <Link
                    to="/auth"
                    onClick={() => setMenuOpen(false)}
                    className="mt-3 flex h-11 w-full items-center justify-center rounded-xl bg-[#D4653E] text-xs font-semibold text-white"
                  >
                    Sign In or Create Account
                  </Link>
                </div>
              )}
            </div>

            {/* Install on Android CTA */}
            <div className="mt-4">
              <PWAInstallButton className="w-full h-11 text-xs" />
            </div>

            {/* Primary & Host Navigation */}
            <div className="mt-5 space-y-1">
              <p className="px-3 pb-1 text-xs font-medium text-[#5B6963] dark:text-[#9DB0A8]">
                Discover & Manage
              </p>
              {[
                { to: '/destinations', label: 'Destinations', icon: MapPin },
                { to: '/rooms', label: 'Rooms & Suites', icon: Building2 },
                { to: '/gallery', label: 'Photo Gallery', icon: ImageIcon },
                { to: '/list-property', label: 'List Your Property', icon: PlusCircle },
                ...(isPropertyOwner
                  ? [{ to: '/admin', label: 'Host & Admin Portal', icon: ShieldCheck }]
                  : []),
                { to: '/about', label: 'About BapusVilla', icon: Info },
                { to: '/contact', label: 'Contact Support', icon: Phone },
              ].map((link) => {
                const Icon = link.icon;
                return (
                  <Link
                    key={link.to}
                    to={link.to}
                    onClick={() => setMenuOpen(false)}
                    className="flex min-h-[46px] items-center gap-3 rounded-xl px-3 text-sm font-medium text-[#172722] transition-colors hover:bg-[#F4F0E8] dark:text-[#F4EFE6] dark:hover:bg-[#192D26]"
                  >
                    <Icon className="h-4 w-4 text-[#D4653E]" />
                    <span>{link.label}</span>
                  </Link>
                );
              })}
            </div>

            {/* Policies & Appearance */}
            <div className="mt-5 border-t border-[#E5DFD4] pt-4 dark:border-[#223930]">
              <button
                type="button"
                onClick={toggleTheme}
                className="flex min-h-[46px] w-full items-center justify-between rounded-xl px-3 text-sm font-medium text-[#172722] hover:bg-[#F4F0E8] dark:text-[#F4EFE6] dark:hover:bg-[#192D26]"
              >
                <span className="flex items-center gap-3">
                  {theme === 'dark' ? (
                    <Sun className="h-4 w-4 text-[#C6973F]" />
                  ) : (
                    <Moon className="h-4 w-4 text-[#1A3B30]" />
                  )}
                  Appearance
                </span>
                <span className="text-xs text-[#5B6963] dark:text-[#9DB0A8]">
                  {theme === 'dark' ? 'Dark' : 'Light'}
                </span>
              </button>

              <div className="mt-2 space-y-1 text-xs text-[#5B6963] dark:text-[#9DB0A8]">
                <Link
                  to="/privacy"
                  onClick={() => setMenuOpen(false)}
                  className="flex min-h-[40px] items-center gap-3 rounded-xl px-3 hover:bg-[#F4F0E8] dark:hover:bg-[#192D26]"
                >
                  <Lock className="h-3.5 w-3.5" />
                  Privacy Policy
                </Link>
                <Link
                  to="/terms"
                  onClick={() => setMenuOpen(false)}
                  className="flex min-h-[40px] items-center gap-3 rounded-xl px-3 hover:bg-[#F4F0E8] dark:hover:bg-[#192D26]"
                >
                  <FileText className="h-3.5 w-3.5" />
                  Terms & Conditions
                </Link>
                <Link
                  to="/cancellation-refund"
                  onClick={() => setMenuOpen(false)}
                  className="flex min-h-[40px] items-center gap-3 rounded-xl px-3 hover:bg-[#F4F0E8] dark:hover:bg-[#192D26]"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Cancellation & Refund
                </Link>
              </div>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
};
