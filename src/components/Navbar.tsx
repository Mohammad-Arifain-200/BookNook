import {
  Bell,
  BookOpen,
  ChevronDown,
  Coffee,
  LogOut,
  MapPin,
  Menu,
  Moon,
  ShieldCheck,
  Sun,
  User,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';
import { apiRequest, getDaysRemaining } from '../lib/api';
import type { BorrowRecord } from '../types';

export function Navbar() {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [bellOpen, setBellOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [dueReminders, setDueReminders] = useState<BorrowRecord[]>([]);
  const [pendingApprovals, setPendingApprovals] = useState<BorrowRecord[]>([]);
  const [pendingChaRequests, setPendingChaRequests] = useState<BorrowRecord[]>([]);

  const dropdownRef = useRef<HTMLDivElement>(null);
  const bellRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleOutsideClick(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
      if (bellRef.current && !bellRef.current.contains(e.target as Node)) {
        setBellOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    let active = true;
    async function loadNotifications() {
      if (!user) {
        setDueReminders([]);
        setPendingApprovals([]);
        setPendingChaRequests([]);
        return;
      }
      try {
        const [mine, incoming] = await Promise.all([
          apiRequest<BorrowRecord[]>('/api/borrows?view=mine'),
          apiRequest<BorrowRecord[]>('/api/borrows?view=incoming'),
        ]);
        if (active) {
          setDueReminders(
            mine.filter((b) => b.status === 'approved' && getDaysRemaining(b.returnDate) <= 2)
          );
          setPendingApprovals(incoming.filter((b) => b.status === 'pending_approval'));
          setPendingChaRequests(
            incoming.filter((b) => b.chaOffer?.offered && b.chaOffer.status === 'pending')
          );
        }
      } catch {
        // Non-blocking header indicator
      }
    }
    loadNotifications();
    return () => {
      active = false;
    };
  }, [user, location.pathname]);

  const handleLogout = () => {
    logout();
    setDropdownOpen(false);
    setBellOpen(false);
    setMobileMenuOpen(false);
    showToast('Signed out of BookNook.', 'info');
    navigate('/');
  };

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `text-sm font-medium transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 ${
      isActive
        ? 'text-[#E87A14] border-[#E87A14]'
        : 'text-stone-600 dark:text-stone-300 border-transparent hover:text-stone-900 dark:hover:text-stone-100'
    }`;

  const mobileLinkClass = ({ isActive }: { isActive: boolean }) =>
    `flex items-center min-h-[44px] px-3.5 rounded-lg text-sm font-medium transition-colors ${
      isActive
        ? 'bg-[#E87A14]/15 text-[#E87A14] font-semibold'
        : 'text-stone-700 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800'
    }`;

  const initials = user?.name
    ? user.name
        .split(' ')
        .map((n) => n[0])
        .join('')
        .slice(0, 2)
        .toUpperCase()
    : 'BN';

  const alertCount = dueReminders.length + pendingApprovals.length + pendingChaRequests.length;

  return (
    <>
      <header className="sticky top-0 z-40 w-full border-b border-stone-200/80 dark:border-stone-800/80 bg-[#FAF6F0]/95 dark:bg-[#12100E]/95 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-14 sm:h-16 flex items-center justify-between gap-2 sm:gap-6">
          {/* Zone 1: Website Logo & Name */}
          <Link
            to="/"
            className="flex items-center gap-1.5 sm:gap-2.5 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E87A14]"
          >
            <span className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-[#E87A14] text-white flex items-center justify-center shrink-0">
              <BookOpen className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </span>
            <span className="font-serif text-xl sm:text-2xl font-semibold tracking-tight text-stone-900 dark:text-stone-100">
              BookNook
            </span>
          </Link>

          {/* Zone 2: Navigation Links */}
          <nav aria-label="Primary Navigation" className="hidden md:flex items-center gap-6">
            <NavLink to="/" end className={navLinkClass}>
              Home
            </NavLink>
            <NavLink to="/books" className={navLinkClass}>
              All Books
            </NavLink>
            {user && (
              <>
                <NavLink to="/add-book" className={navLinkClass}>
                  Add Book
                </NavLink>
                <NavLink to="/my-books" className={navLinkClass}>
                  My Books
                </NavLink>
                <NavLink to="/my-borrows" className={navLinkClass}>
                  My Borrows
                </NavLink>
                {user.role === 'admin' && (
                  <NavLink to="/admin" className={navLinkClass}>
                    Admin Panel
                  </NavLink>
                )}
              </>
            )}
          </nav>

          {/* Zone 3: Notification Bell, Theme Toggle & Auth / Profile Controls */}
          <div className="flex items-center gap-1 sm:gap-2.5 shrink-0">
            {user && (
              <div className="relative" ref={bellRef}>
                <button
                  type="button"
                  onClick={() => {
                    setBellOpen((prev) => !prev);
                    setDropdownOpen(false);
                  }}
                  aria-expanded={bellOpen}
                  aria-label="Library reminders and incoming requests"
                  className="relative w-9 h-9 sm:w-11 sm:h-11 rounded-lg border border-stone-200 dark:border-stone-700 bg-white dark:bg-[#1B1815] text-stone-700 dark:text-stone-200 flex items-center justify-center hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors cursor-pointer shrink-0"
                >
                  <Bell className="w-4 h-4" />
                  {alertCount > 0 && (
                    <span className="absolute -top-1 -right-1 min-w-[16px] h-[16px] sm:min-w-[18px] sm:h-[18px] px-1 rounded-full bg-[#E87A14] text-white text-[10px] font-semibold flex items-center justify-center tabular-nums">
                      {alertCount}
                    </span>
                  )}
                </button>

                {bellOpen && (
                  <div className="absolute right-0 mt-2 w-80 max-w-[calc(100vw-2rem)] rounded-xl border border-stone-200 dark:border-stone-700 bg-white dark:bg-[#1E1A16] shadow-xl py-2 z-50">
                    <div className="px-4 py-2 border-b border-stone-100 dark:border-stone-800 flex items-center justify-between">
                      <p className="text-xs font-semibold uppercase tracking-wider text-stone-500 dark:text-stone-400">
                        Inbox &amp; Reminders
                      </p>
                      <span className="text-xs text-stone-500 dark:text-stone-400 tabular-nums">
                        {alertCount} active
                      </span>
                    </div>

                    {alertCount === 0 ? (
                      <p className="px-4 py-5 text-xs text-stone-500 dark:text-stone-400 text-center">
                        All caught up—no pending requests, return alerts, or Cha cards.
                      </p>
                    ) : (
                      <div className="max-h-72 overflow-y-auto divide-y divide-stone-100 dark:divide-stone-800">
                        {pendingApprovals.map((rec) => (
                          <Link
                            key={`bell-req-${rec.id}`}
                            to="/my-books"
                            onClick={() => setBellOpen(false)}
                            className="flex items-start gap-2.5 px-4 py-3 hover:bg-stone-50 dark:hover:bg-stone-800/60 transition-colors"
                          >
                            <MapPin className="w-4 h-4 text-[#E87A14] mt-0.5 shrink-0" />
                            <div className="min-w-0">
                              <p className="text-xs font-semibold text-[#E87A14]">
                                {rec.locationMode === 'borrower_suggested'
                                  ? 'New Spot Suggested'
                                  : 'Incoming Borrow Request'}
                              </p>
                              <p className="text-xs text-stone-700 dark:text-stone-300 truncate mt-0.5">
                                {rec.userName} requested {rec.bookTitle}
                              </p>
                            </div>
                          </Link>
                        ))}

                        {dueReminders.map((rec) => {
                          const days = getDaysRemaining(rec.returnDate);
                          return (
                            <Link
                              key={`bell-due-${rec.id}`}
                              to="/my-borrows"
                              onClick={() => setBellOpen(false)}
                              className="block px-4 py-3 hover:bg-stone-50 dark:hover:bg-stone-800/60 transition-colors"
                            >
                              <p className="text-xs font-semibold text-[#E87A14]">
                                {days <= 1 ? 'Due Tomorrow — Plan Return!' : 'Due in 2 Days'}
                              </p>
                              <p className="text-sm font-medium text-stone-900 dark:text-stone-100 truncate mt-0.5">
                                {rec.bookTitle}
                              </p>
                            </Link>
                          );
                        })}

                        {pendingChaRequests.map((rec) => (
                          <Link
                            key={`bell-cha-${rec.id}`}
                            to="/my-books"
                            onClick={() => setBellOpen(false)}
                            className="flex items-start gap-2.5 px-4 py-3 hover:bg-stone-50 dark:hover:bg-stone-800/60 transition-colors"
                          >
                            <Coffee className="w-4 h-4 text-[#E87A14] mt-0.5 shrink-0" />
                            <div className="min-w-0">
                              <p className="text-xs font-semibold text-[#E87A14]">
                                Pending 1 Cup {rec.chaOffer.drinkType === 'Coffee' ? 'Coffee' : 'Cha'} Card
                              </p>
                              <p className="text-xs text-stone-600 dark:text-stone-300 truncate mt-0.5">
                                {rec.userName} · {rec.bookTitle}
                              </p>
                            </div>
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Switch to Daylight theme' : 'Switch to Evening Study theme'}
              title={theme === 'dark' ? 'Daylight reading mode' : 'Evening study lamp mode'}
              className="w-9 h-9 sm:w-11 sm:h-11 rounded-lg border border-stone-200 dark:border-stone-700 bg-white dark:bg-[#1B1815] text-stone-700 dark:text-amber-300 flex items-center justify-center hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors cursor-pointer shrink-0"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            {!user ? (
              <Link
                to="/login"
                className="inline-flex items-center justify-center min-h-[36px] sm:min-h-[44px] px-3 sm:px-4 py-1.5 sm:py-2 text-xs sm:text-sm font-semibold rounded-lg bg-[#E87A14] hover:bg-[#cf6b0e] text-white transition-colors whitespace-nowrap shrink-0"
              >
                Login
              </Link>
            ) : (
              <div className="relative" ref={dropdownRef}>
                <button
                  type="button"
                  onClick={() => {
                    setDropdownOpen((o) => !o);
                    setBellOpen(false);
                  }}
                  aria-expanded={dropdownOpen}
                  aria-label="Open account menu"
                  className="flex items-center gap-1 sm:gap-2 min-h-[36px] sm:min-h-[44px] p-0.5 pr-1.5 sm:p-1 sm:pr-2 rounded-full border border-stone-200 dark:border-stone-700 bg-white dark:bg-[#1B1815] hover:border-stone-300 dark:hover:border-stone-600 transition-colors cursor-pointer shrink-0"
                >
                  {user.photoUrl ? (
                    <img
                      src={user.photoUrl}
                      alt={user.name}
                      referrerPolicy="no-referrer"
                      className="w-7 h-7 sm:w-8 sm:h-8 rounded-full object-cover"
                    />
                  ) : (
                    <span className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-[#E87A14] text-white text-[11px] sm:text-xs font-semibold flex items-center justify-center">
                      {initials}
                    </span>
                  )}
                  <ChevronDown className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-stone-500 dark:text-stone-400" />
                </button>

                {dropdownOpen && (
                  <div className="absolute right-0 mt-2 w-60 rounded-xl border border-stone-200 dark:border-stone-700 bg-white dark:bg-[#1E1A16] shadow-xl py-2 z-50">
                    <div className="px-4 py-2.5 border-b border-stone-100 dark:border-stone-800">
                      <p className="text-sm font-semibold text-stone-900 dark:text-stone-100 truncate">
                        {user.name}
                      </p>
                      <p className="text-xs text-stone-500 dark:text-stone-400 truncate mt-0.5">
                        {user.email}
                      </p>
                    </div>
                    <Link
                      to="/profile"
                      onClick={() => setDropdownOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-stone-700 dark:text-stone-200 hover:bg-stone-50 dark:hover:bg-stone-800/70 transition-colors"
                    >
                      <User className="w-4 h-4 text-stone-500" />
                      My Profile
                    </Link>
                    {user.role === 'admin' && (
                      <Link
                        to="/admin"
                        onClick={() => setDropdownOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-stone-700 dark:text-stone-200 hover:bg-stone-50 dark:hover:bg-stone-800/70 transition-colors"
                      >
                        <ShieldCheck className="w-4 h-4 text-[#E87A14]" />
                        Admin Panel
                      </Link>
                    )}
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-red-700 dark:text-red-400 hover:bg-red-50/70 dark:hover:bg-red-950/30 transition-colors cursor-pointer"
                    >
                      <LogOut className="w-4 h-4" />
                      Logout
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Mobile Menu Toggle */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation drawer"
              className="md:hidden w-9 h-9 rounded-lg border border-stone-200 dark:border-stone-700 bg-white dark:bg-[#1B1815] flex items-center justify-center text-stone-700 dark:text-stone-200 cursor-pointer shrink-0"
            >
              <Menu className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Smooth Mobile Slide-Over Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 md:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileMenuOpen(false)}
              className="fixed inset-0 bg-black/55 backdrop-blur-xs"
            />
            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              aria-label="Mobile Navigation"
              className="fixed right-0 top-0 bottom-0 w-72 max-w-[85vw] bg-[#FAF6F0] dark:bg-[#14110F] border-l border-stone-200 dark:border-stone-800 p-5 flex flex-col justify-between shadow-2xl"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-stone-200 dark:border-stone-800">
                  <span className="font-serif text-xl font-semibold text-stone-900 dark:text-stone-100">
                    BookNook Menu
                  </span>
                  <button
                    type="button"
                    onClick={() => setMobileMenuOpen(false)}
                    aria-label="Close navigation drawer"
                    className="w-10 h-10 rounded-lg flex items-center justify-center text-stone-600 dark:text-stone-300 hover:bg-stone-200/60 dark:hover:bg-stone-800 cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="flex flex-col gap-1.5">
                  <NavLink to="/" end className={mobileLinkClass}>
                    Home
                  </NavLink>
                  <NavLink to="/books" className={mobileLinkClass}>
                    All Books
                  </NavLink>
                  {user && (
                    <>
                      <NavLink to="/add-book" className={mobileLinkClass}>
                        Add Book
                      </NavLink>
                      <NavLink to="/my-books" className={mobileLinkClass}>
                        My Books
                      </NavLink>
                      <NavLink to="/my-borrows" className={mobileLinkClass}>
                        My Borrows
                      </NavLink>
                      <NavLink to="/profile" className={mobileLinkClass}>
                        My Profile
                      </NavLink>
                      {user.role === 'admin' && (
                        <NavLink to="/admin" className={mobileLinkClass}>
                          Admin Panel
                        </NavLink>
                      )}
                    </>
                  )}
                </div>
              </div>

              <div className="pt-4 border-t border-stone-200 dark:border-stone-800 space-y-3">
                <button
                  type="button"
                  onClick={toggleTheme}
                  className="w-full min-h-[44px] px-3.5 rounded-lg border border-stone-300 dark:border-stone-700 bg-white dark:bg-[#1B1815] flex items-center justify-between text-sm font-medium text-stone-800 dark:text-stone-200 cursor-pointer"
                >
                  <span>{theme === 'dark' ? 'Daylight Mode' : 'Evening Lamp Mode'}</span>
                  {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
                </button>

                {!user ? (
                  <Link
                    to="/login"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center justify-center w-full min-h-[44px] rounded-lg bg-[#E87A14] text-sm font-semibold text-white"
                  >
                    Login
                  </Link>
                ) : (
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="w-full min-h-[44px] px-3.5 rounded-lg border border-red-200 dark:border-red-900/60 text-sm font-medium text-red-700 dark:text-red-400 flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <LogOut className="w-4 h-4" />
                    Logout
                  </button>
                )}
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
