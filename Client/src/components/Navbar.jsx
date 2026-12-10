import {
  AlertTriangle,
  BookOpen,
  FlaskConical,
  Globe,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  Package,
  ShieldCheck,
  ShoppingBag,
  Sprout,
  Stethoscope,
  Tractor,
  X,
} from 'lucide-react';
import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { lang, changeLang, t } = useLanguage();
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    setMobileOpen(false);
    navigate('/');
  };

  const navItems = user
    ? [
        { to: '/dashboard', label: t('navHome'), icon: LayoutDashboard },
        { to: '/farms', label: t('navFarms'), icon: Tractor },
        { to: '/crops', label: t('navCrops'), icon: Sprout },
        { to: '/soil-lab', label: t('navSoil'), icon: FlaskConical },
        { to: '/crop-guides', label: 'Crop Info', icon: BookOpen },
        { to: '/pest-alerts', label: t('navPests'), icon: AlertTriangle },
        { to: '/marketplace', label: t('navMarket'), icon: ShoppingBag },
        { to: '/bookings', label: t('navBookings'), icon: Package },
        { to: '/forum', label: t('navForum'), icon: MessageSquare },
        ...(user.role === 'expert' || user.role === 'admin'
          ? [{ to: '/expert', label: t('navExpert'), icon: Stethoscope }]
          : []),
        ...(user.role === 'admin' ? [{ to: '/admin', label: t('navAdmin'), icon: ShieldCheck }] : []),
      ]
    : [
        { to: '/', label: 'Home', icon: LayoutDashboard },
        { to: '/crop-guides', label: 'Crop Info', icon: BookOpen },
        { to: '/marketplace', label: t('navMarket'), icon: ShoppingBag },
        { to: '/pest-alerts', label: t('navPests'), icon: AlertTriangle },
      ];

  const linkClass = ({ isActive }) =>
    `inline-flex items-center gap-1.5 rounded-lg px-2.5 py-2 text-sm font-medium transition-colors ${
      isActive
        ? 'bg-emerald-900 text-white shadow-xs'
        : 'text-emerald-50 hover:bg-emerald-700/70 hover:text-white'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-emerald-900/20 bg-emerald-800 text-white shadow-md no-print">
      <a href="#main-content" className="skip-link visually-hidden">
        Skip to main content
      </a>

      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3">
        <Link to={user ? '/dashboard' : '/'} className="flex items-center gap-2.5 shrink-0">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-400 text-emerald-950 shadow-xs">
            <Sprout className="h-5 w-5" aria-hidden="true" />
          </span>
          <div className="leading-tight">
            <span className="block text-lg font-extrabold tracking-tight">AgriTech</span>
            <span className="hidden text-[11px] text-emerald-200 xl:block">Smart Farming Hub</span>
          </div>
        </Link>

        <nav aria-label="Primary" className="hidden items-center gap-1 lg:flex lg:flex-wrap">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink key={item.to} to={item.to} className={linkClass}>
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <label htmlFor="lang-select" className="visually-hidden">
            Select interface language
          </label>
          <div className="relative flex items-center rounded-lg bg-emerald-900/70 px-2 py-1 text-xs">
            <Globe className="mr-1 h-3.5 w-3.5 text-emerald-200" aria-hidden="true" />
            <select
              id="lang-select"
              value={lang}
              onChange={(e) => changeLang(e.target.value)}
              className="bg-transparent pr-1 text-xs font-semibold text-white outline-none"
            >
              <option value="en" className="text-slate-900">
                EN
              </option>
              <option value="id" className="text-slate-900">
                ID
              </option>
              <option value="hi" className="text-slate-900">
                हिन्दी
              </option>
            </select>
          </div>

          {user ? (
            <div className="hidden items-center gap-2 sm:flex">
              <span className="rounded-full bg-emerald-950/60 px-3 py-1 text-xs font-semibold text-amber-300 capitalize">
                {user.name.split(' ')[0]} · {user.role}
              </span>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-white/15 px-3 py-1.5 text-xs font-semibold text-white hover:bg-white/25"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                {t('logout')}
              </button>
            </div>
          ) : (
            <Link
              to="/auth"
              className="inline-flex min-h-9 items-center rounded-lg bg-amber-400 px-4 py-1.5 text-sm font-bold text-emerald-950 hover:bg-amber-300"
            >
              {t('login')}
            </Link>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex min-h-10 min-w-10 items-center justify-center rounded-lg bg-emerald-900/60 lg:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav
          id="mobile-nav"
          aria-label="Mobile"
          className="border-t border-emerald-700 bg-emerald-900 px-4 py-3 lg:hidden"
        >
          <ul className="grid grid-cols-2 gap-1.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    onClick={() => setMobileOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium ${
                        isActive ? 'bg-emerald-700 text-white' : 'text-emerald-100 hover:bg-emerald-800'
                      }`
                    }
                  >
                    <Icon className="h-4 w-4" aria-hidden="true" />
                    <span>{item.label}</span>
                  </NavLink>
                </li>
              );
            })}
          </ul>
          {user && (
            <div className="mt-3 flex items-center justify-between border-t border-emerald-800 pt-3">
              <span className="text-xs font-medium text-emerald-200">
                Signed in as <strong className="text-white">{user.name}</strong> ({user.role})
              </span>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1 rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                {t('logout')}
              </button>
            </div>
          )}
        </nav>
      )}
    </header>
  );
}

