import { useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  AlertCircle,
  ArrowRight,
  BarChart3,
  LockKeyhole,
  Mail,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import Button from '../components/common/Button';
import Input from '../components/common/Input';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const TEST_EMAIL = 'admin@koda.com';
const TEST_PASSWORD = 'admin1212';

const loginSchema = z.object({
  email: z.string().trim().min(1, 'Email is required').email('Enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

const HIGHLIGHTS = [
  { icon: ShieldCheck, title: 'Administrator only', text: 'Every account is checked for the admin role before the dashboard opens.' },
  { icon: BarChart3, title: 'Live store numbers', text: 'Revenue, orders and wishlist activity, refreshed while you work.' },
  { icon: Sparkles, title: 'One control center', text: 'Products, orders, users and open carts in a single panel.' },
];

export default function AdminLoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const toast = useToast();
  const { login, logout, isAuthenticated, isAdmin } = useAuth();
  const [formError, setFormError] = useState('');

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  const redirectTo = location.state?.from || '/';

  if (isAuthenticated && isAdmin) {
    return <Navigate to={redirectTo} replace />;
  }

  const onSubmit = async (values) => {
    setFormError('');

    try {
      const data = await login(values.email.trim(), values.password);

      if (data?.user?.role !== 'admin') {
        logout();
        setFormError('This account does not have administrator access.');
        toast.error('Only administrator accounts can open the dashboard');
        return;
      }

      toast.success(`Welcome back, ${data.user.username}`);
      navigate(redirectTo, { replace: true });
    } catch (error) {
      const message =
        error?.response?.data?.message || 'Could not sign in. Check your details and try again.';
      setFormError(message);
    }
  };

  const fillTestAccount = () => {
    setValue('email', TEST_EMAIL, { shouldValidate: true });
    setValue('password', TEST_PASSWORD, { shouldValidate: true });
  };

  return (
    <div className="min-h-screen bg-slate-100 text-slate-800 transition-colors dark:bg-slate-950 dark:text-slate-100">
      <div className="grid min-h-screen lg:grid-cols-2">
        <div className="relative hidden flex-col justify-between overflow-hidden bg-primary-600 p-10 text-white lg:flex">
          <div className="absolute -right-16 -top-16 h-72 w-72 rounded-full bg-white/10" />
          <div className="absolute -bottom-24 -left-10 h-80 w-80 rounded-full bg-primary-900/30" />

          <div className="relative">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-lg font-extrabold text-primary-700">
                K
              </span>
              <div>
                <p className="text-sm font-bold tracking-tight">Koda Store</p>
                <p className="text-xs text-primary-100">Admin control center</p>
              </div>
            </div>

            <h1 className="mt-14 max-w-sm text-3xl font-extrabold leading-tight">
              Run the store from one place.
            </h1>
            <p className="mt-3 max-w-sm text-sm text-primary-100">
              Sign in to track revenue, follow orders and keep the catalogue in shape.
            </p>

            <ul className="mt-10 space-y-5">
              {HIGHLIGHTS.map(({ icon: Icon, title, text }) => (
                <li key={title} className="flex gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/15">
                    <Icon className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="text-sm font-semibold">{title}</p>
                    <p className="mt-0.5 max-w-xs text-xs text-primary-100">{text}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <p className="relative text-xs text-primary-200">
            Training workspace · Koda Store admin dashboard
          </p>
        </div>

        <div className="flex items-center justify-center px-4 py-10 sm:px-8">
          <div className="w-full max-w-md">
            <div className="mb-6 flex items-center gap-3 lg:hidden">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-600 text-lg font-extrabold text-white">
                K
              </span>
              <div>
                <p className="text-sm font-bold text-slate-900 dark:text-white">Koda Store</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">Admin control center</p>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-colors sm:p-8 dark:border-slate-800 dark:bg-slate-900">
              <div className="mb-6">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-primary-50 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-primary-700 dark:bg-primary-500/15 dark:text-primary-300">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Admin access
                </span>
                <h2 className="mt-3 text-2xl font-bold text-slate-900 dark:text-white">
                  Sign in to your dashboard
                </h2>
                <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">
                  Use your administrator email and password.
                </p>
              </div>

              {formError ? (
                <div
                  role="alert"
                  className="mb-5 flex items-start gap-2.5 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-3 text-sm text-rose-700 dark:border-rose-900 dark:bg-rose-950/60 dark:text-rose-200"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <p>{formError}</p>
                </div>
              ) : null}

              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
                <Input
                  label="Email address"
                  type="email"
                  icon={Mail}
                  autoComplete="username"
                  placeholder="admin@koda.com"
                  error={errors.email?.message}
                  {...register('email')}
                />

                <Input
                  label="Password"
                  type="password"
                  icon={LockKeyhole}
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  error={errors.password?.message}
                  {...register('password')}
                />

                <Button
                  type="submit"
                  size="lg"
                  fullWidth
                  loading={isSubmitting}
                  iconRight={ArrowRight}
                  className="mt-2"
                >
                  {isSubmitting ? 'Signing in...' : 'Sign in'}
                </Button>
              </form>

              <div className="mt-6 rounded-lg border border-dashed border-slate-300 bg-slate-50 px-3.5 py-3 text-xs dark:border-slate-700 dark:bg-slate-800/60">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="font-semibold text-slate-700 dark:text-slate-200">
                      Training account
                    </p>
                    <p className="mt-0.5 text-slate-500 dark:text-slate-400">
                      {TEST_EMAIL} · {TEST_PASSWORD}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={fillTestAccount}
                    className="rounded-md bg-white px-2.5 py-1.5 font-semibold text-primary-700 shadow-sm transition-colors hover:bg-primary-50 dark:bg-slate-900 dark:text-primary-300 dark:hover:bg-slate-800"
                  >
                    Fill in
                  </button>
                </div>
              </div>
            </div>

            <p className="mt-5 text-center text-xs text-slate-500 dark:text-slate-400">
              Customers shop on the Koda storefront. This panel is for store administrators.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
