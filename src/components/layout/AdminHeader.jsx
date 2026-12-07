import { useNavigate } from 'react-router-dom';
import { LogOut, Menu, Moon, Sun } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { useToast } from '../../context/ToastContext';

export default function AdminHeader({ title = 'Dashboard', onMenuClick }) {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const toast = useToast();

  const handleLogout = () => {
    logout();
    toast.success('Signed out of the admin dashboard');
    navigate('/login', { replace: true });
  };

  const initial = (user?.username || user?.email || 'A').charAt(0).toUpperCase();

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b border-slate-200 bg-white/90 px-4 backdrop-blur transition-colors dark:border-slate-800 dark:bg-slate-900/90 sm:px-6">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Open navigation"
          className="rounded-lg p-2 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 lg:hidden dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
        >
          <Menu className="h-5 w-5" />
        </button>
        <div className="min-w-0">
          <h1 className="truncate text-base font-semibold text-slate-900 dark:text-white">{title}</h1>
          <p className="hidden text-xs text-slate-500 dark:text-slate-400 sm:block">
            Koda Store administration
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-3">
        <button
          type="button"
          onClick={toggleTheme}
          aria-pressed={isDark}
          aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
          title={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
          className="relative flex h-9 w-16 items-center rounded-full border border-slate-200 bg-slate-100 px-1 transition-colors dark:border-slate-700 dark:bg-slate-800"
        >
          <span
            className={`flex h-7 w-7 items-center justify-center rounded-full bg-white text-slate-600 shadow-sm transition-transform duration-200 dark:bg-slate-900 dark:text-amber-300 ${isDark ? 'translate-x-7' : 'translate-x-0'}`}
          >
            {isDark ? <Moon className="h-3.5 w-3.5" /> : <Sun className="h-3.5 w-3.5" />}
          </span>
        </button>

        <div className="hidden items-center gap-2.5 rounded-lg border border-slate-200 px-2.5 py-1.5 sm:flex dark:border-slate-700">
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary-600 text-xs font-bold text-white">
            {initial}
          </span>
          <div className="leading-tight">
            <p className="text-xs font-semibold text-slate-800 dark:text-slate-100">
              {user?.username || 'Admin'}
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">{user?.email || 'admin@koda.com'}</p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-2 text-xs font-semibold text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
        >
          <LogOut className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Sign out</span>
        </button>
      </div>
    </header>
  );
}
