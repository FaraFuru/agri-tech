import { Eye, EyeOff, ShieldCheck, Sprout, Stethoscope, User } from 'lucide-react';
import { useState } from 'react';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import SafeImage from '../components/SafeImage';
import { useAuth } from '../context/AuthContext';

const DEMO_ACCOUNTS = [
  {
    label: 'Farmer (Ravi Kumar)',
    email: 'ravi@agritech.demo',
    password: 'Farmer@123',
    role: 'farmer',
    icon: User,
    badge: 'Farms, Soil Lab & Orders',
  },
  {
    label: 'Field Expert (Dr. Meera)',
    email: 'expert@agritech.demo',
    password: 'Expert@123',
    role: 'expert',
    icon: Stethoscope,
    badge: 'Soil Review & Pest IPM',
  },
  {
    label: 'Admin (Ananya Rao)',
    email: 'admin@agritech.demo',
    password: 'Admin@123',
    role: 'admin',
    icon: ShieldCheck,
    badge: 'Governance & Analytics',
  },
];

export default function AuthPage() {
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const [mode, setMode] = useState('login');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    role: 'farmer',
    phone: '',
    region: 'Hyderabad, Telangana',
  });

  const redirectByRole = (role) => {
    if (role === 'admin') navigate('/admin');
    else if (role === 'expert') navigate('/expert');
    else navigate('/dashboard');
  };

  const handleDemoLogin = async (acc) => {
    setSubmitting(true);
    setErrorMsg('');
    try {
      const loggedIn = await login(acc.email, acc.password);
      toast.success(`Welcome back, ${loggedIn.name}!`);
      redirectByRole(loggedIn.role);
    } catch (err) {
      const msg = err.response?.data?.message || 'Demo sign-in failed';
      setErrorMsg(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setErrorMsg('');
    try {
      if (mode === 'login') {
        const loggedIn = await login(form.email, form.password);
        toast.success(`Signed in as ${loggedIn.name}`);
        redirectByRole(loggedIn.role);
      } else {
        const created = await register(form);
        toast.success(`Account created! Welcome, ${created.name}`);
        redirectByRole(created.role);
      }
    } catch (err) {
      const msg = err.response?.data?.message || 'Authentication failed';
      setErrorMsg(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <div className="grid overflow-hidden rounded-3xl border border-emerald-200 bg-white shadow-lg md:grid-cols-5">
        {/* Form Column */}
        <div className="p-6 sm:p-8 md:col-span-3">
          <div className="flex items-center gap-2 text-emerald-800">
            <Sprout className="h-6 w-6" aria-hidden="true" />
            <span className="text-sm font-bold tracking-wide uppercase">AgriTech Access Portal</span>
          </div>

          <h1 className="mt-2 text-2xl font-extrabold text-slate-900">
            {mode === 'login' ? 'Sign in to your AgriTech account' : 'Create your farmer or expert account'}
          </h1>

          <div className="mt-5 flex rounded-xl bg-stone-100 p-1">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setErrorMsg('');
              }}
              aria-pressed={mode === 'login'}
              className={`min-h-10 flex-1 rounded-lg text-sm font-bold transition ${
                mode === 'login' ? 'bg-emerald-700 text-white shadow-xs' : 'text-slate-700 hover:text-slate-900'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setErrorMsg('');
              }}
              aria-pressed={mode === 'register'}
              className={`min-h-10 flex-1 rounded-lg text-sm font-bold transition ${
                mode === 'register' ? 'bg-emerald-700 text-white shadow-xs' : 'text-slate-700 hover:text-slate-900'
              }`}
            >
              Sign Up
            </button>
          </div>

          {errorMsg && (
            <div role="alert" className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-800">
              {errorMsg}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            {mode === 'register' && (
              <>
                <div>
                  <label htmlFor="auth-name" className="block text-sm font-semibold text-slate-800">
                    Full Name <span aria-hidden="true" className="text-rose-600">*</span>
                  </label>
                  <input
                    id="auth-name"
                    name="name"
                    type="text"
                    required
                    autoComplete="name"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="e.g., Ravi Kumar"
                    className="mt-1 min-h-11 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-slate-900"
                  />
                </div>

                <fieldset className="rounded-xl border border-slate-200 p-3">
                  <legend className="px-1 text-xs font-bold text-slate-700 uppercase">Account Role</legend>
                  <div className="mt-1 flex gap-6">
                    <label className="inline-flex items-center gap-2 text-sm font-medium text-slate-800">
                      <input
                        type="radio"
                        name="role"
                        value="farmer"
                        checked={form.role === 'farmer'}
                        onChange={(e) => setForm({ ...form, role: e.target.value })}
                      />
                      <span>Farmer</span>
                    </label>
                    <label className="inline-flex items-center gap-2 text-sm font-medium text-slate-800">
                      <input
                        type="radio"
                        name="role"
                        value="expert"
                        checked={form.role === 'expert'}
                        onChange={(e) => setForm({ ...form, role: e.target.value })}
                      />
                      <span>Field Expert / Agronomist</span>
                    </label>
                  </div>
                </fieldset>
              </>
            )}

            <div>
              <label htmlFor="auth-email" className="block text-sm font-semibold text-slate-800">
                Email Address <span aria-hidden="true" className="text-rose-600">*</span>
              </label>
              <input
                id="auth-email"
                name="email"
                type="email"
                required
                autoComplete="username"
                autoCorrect="off"
                autoCapitalize="none"
                spellCheck={false}
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="ravi@agritech.demo"
                className="mt-1 min-h-11 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-slate-900"
              />
            </div>

            <div>
              <div className="flex items-center justify-between">
                <label htmlFor="auth-password" className="block text-sm font-semibold text-slate-800">
                  Password <span aria-hidden="true" className="text-rose-600">*</span>
                </label>
                <span id="pwd-hint" className="text-xs text-slate-500">
                  Minimum 6 characters
                </span>
              </div>
              <div className="relative mt-1">
                <input
                  id="auth-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={6}
                  autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                  aria-describedby="pwd-hint"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  className="min-h-11 w-full rounded-xl border border-slate-300 py-2 pr-12 pl-3.5 text-slate-900"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-pressed={showPassword}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute top-1/2 right-2 inline-flex min-h-9 min-w-9 -translate-y-1/2 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" aria-hidden="true" /> : <Eye className="h-4 w-4" aria-hidden="true" />}
                </button>
              </div>
            </div>

            {mode === 'register' && (
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label htmlFor="auth-phone" className="block text-sm font-semibold text-slate-800">
                    Phone Number
                  </label>
                  <input
                    id="auth-phone"
                    name="phone"
                    type="tel"
                    autoComplete="tel"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="+91 98480 22110"
                    className="mt-1 min-h-11 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-slate-900"
                  />
                </div>
                <div>
                  <label htmlFor="auth-region" className="block text-sm font-semibold text-slate-800">
                    Region / District
                  </label>
                  <input
                    id="auth-region"
                    name="region"
                    type="text"
                    value={form.region}
                    onChange={(e) => setForm({ ...form, region: e.target.value })}
                    className="mt-1 min-h-11 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-slate-900"
                  />
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="min-h-12 w-full rounded-xl bg-emerald-700 px-5 py-2.5 text-base font-bold text-white shadow-xs hover:bg-emerald-800 disabled:opacity-60"
            >
              {submitting ? 'Authenticating...' : mode === 'login' ? 'Sign In' : 'Create Account'}
            </button>
          </form>

          {/* 1-Click Demo Login Panel */}
          <div className="mt-7 border-t border-slate-200 pt-5">
            <h2 className="text-xs font-bold tracking-wider text-slate-600 uppercase">
              Instant 1-Click Demo Access
            </h2>
            <div className="mt-3 grid gap-2.5 sm:grid-cols-3">
              {DEMO_ACCOUNTS.map((acc) => {
                const Icon = acc.icon;
                return (
                  <button
                    key={acc.email}
                    type="button"
                    disabled={submitting}
                    onClick={() => handleDemoLogin(acc)}
                    className="flex flex-col items-start rounded-xl border border-emerald-200 bg-emerald-50/70 p-3 text-left transition hover:border-emerald-500 hover:bg-emerald-100/70"
                  >
                    <div className="flex items-center gap-1.5 text-emerald-900">
                      <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span className="text-xs font-bold">{acc.label}</span>
                    </div>
                    <span className="mt-1 text-[11px] text-slate-600">{acc.badge}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Visual Side Panel */}
        <div className="relative hidden bg-emerald-900 md:col-span-2 md:block">
          <SafeImage
            src="https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?auto=format&fit=crop&w=900&q=80"
            alt="Golden wheat field at sunrise"
            className="h-full w-full object-cover opacity-80"
          />
          <div className="absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-emerald-950/95 via-emerald-950/40 to-transparent p-6 text-white">
            <p className="text-xs font-bold tracking-wider text-amber-300 uppercase">
              Role-Based Smart Farming
            </p>
            <p className="mt-2 text-lg font-bold">
              “Real-time soil NPK insights and rain-adjusted irrigation increased my Basmati harvest by 28%.”
            </p>
            <p className="mt-1 text-xs text-emerald-200">— Ravi Kumar, Hyderabad Outskirts</p>
          </div>
        </div>
      </div>
    </div>
  );
}

