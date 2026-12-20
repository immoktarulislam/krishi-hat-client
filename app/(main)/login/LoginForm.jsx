'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Eye, EyeOff, LockKeyhole, Mail, Sprout } from 'lucide-react';
import { toast } from 'sonner';
import { authClient } from '@/lib/auth-client';
import { useAuth } from '@/components/AuthProvider';
import { dashboardPath } from '@/lib/utils';
import { SITE_URL } from '@/lib/constants';

export const LoginForm = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { refreshUser, user } = useAuth();
  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const googleEnabled = process.env.NEXT_PUBLIC_GOOGLE_AUTH === 'true';

  const validate = () => {
    const e = {};
    if (!form.email.trim()) e.email = 'Email is required';
    else if (!/^\S+@\S+\.\S+$/.test(form.email)) e.email = 'Enter a valid email address';
    if (!form.password) e.password = 'Password is required';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const onSubmit = async (ev) => {
    ev.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try {
      const { error } = await authClient.signIn.email({
        email: form.email.trim(),
        password: form.password,
        rememberMe: true,
      });
      if (error) {
        toast.error(error.message || 'Invalid email or password');
        return;
      }
      const dbUser = await refreshUser();
      const redirect = searchParams.get('redirect');
      const safeRedirect = redirect && redirect.startsWith('/') && !redirect.startsWith('//') ? redirect : null;
      toast.success('Welcome back to KrishiHaat!');
      router.push(safeRedirect || dashboardPath(dbUser?.role));
    } catch (err) {
      toast.error(err.message || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const onGoogle = async () => {
    try {
      await authClient.signIn.social({
        provider: 'google',
        callbackURL: `${SITE_URL}/dashboard`,
      });
    } catch (err) {
      toast.error(err.message || 'Google login failed');
    }
  };

  if (user) {
    return (
      <div className="container-x flex min-h-[60vh] flex-col items-center justify-center py-16 text-center">
        <p className="font-display text-2xl text-forest">You are already logged in as {user.name}.</p>
        <Link href={dashboardPath(user.role)} className="btn-primary mt-5">Go to Dashboard</Link>
      </div>
    );
  }

  return (
    <section className="grain min-h-[80vh] py-12 sm:py-16">
      <div className="container-x grid items-center gap-10 lg:grid-cols-2">
        <div className="hidden lg:block">
          <p className="eyebrow">Welcome back</p>
          <h1 className="mt-3 font-display text-5xl font-semibold leading-tight text-forest">
            Fresh harvests are waiting for you.
          </h1>
          <p className="mt-4 max-w-md text-sm leading-relaxed text-muted">
            Log in to track your pre-orders, manage your harvest batches, or run the KrishiHaat marketplace.
          </p>
          <div className="mt-8 rounded-2xl border border-line bg-paper p-5">
            <p className="flex items-center gap-2 text-sm font-bold text-forest"><Sprout className="h-4 w-4" /> Demo accounts</p>
            <div className="mt-3 space-y-1.5 text-xs text-muted">
              <p><span className="font-semibold text-ink">Buyer:</span> buyer@krishihaat.com / Buyer@1234</p>
              <p><span className="font-semibold text-ink">Operator:</span> barind@krishihaat.com / Operator@1234</p>
              <p><span className="font-semibold text-ink">Admin:</span> admin@krishihaat.com / Admin@1234</p>
            </div>
          </div>
        </div>

        <div className="card mx-auto w-full max-w-md p-6 sm:p-8">
          <h2 className="font-display text-3xl font-semibold text-forest">Login</h2>
          <p className="mt-1.5 text-sm text-muted">Enter your account details to continue.</p>

          <form onSubmit={onSubmit} className="mt-6 space-y-4" noValidate>
            <div>
              <label className="label" htmlFor="email">Email</label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
                <input
                  id="email"
                  type="email"
                  className={`input pl-10 ${errors.email ? 'border-red-400' : ''}`}
                  placeholder="you@example.com"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                />
              </div>
              {errors.email && <p className="mt-1 text-xs font-medium text-red-600">{errors.email}</p>}
            </div>

            <div>
              <label className="label" htmlFor="password">Password</label>
              <div className="relative">
                <LockKeyhole className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
                <input
                  id="password"
                  type={showPass ? 'text' : 'password'}
                  className={`input pl-10 pr-10 ${errors.password ? 'border-red-400' : ''}`}
                  placeholder="••••••••"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                />
                <button
                  type="button"
                  onClick={() => setShowPass((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-forest"
                  aria-label="Toggle password visibility"
                >
                  {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {errors.password && <p className="mt-1 text-xs font-medium text-red-600">{errors.password}</p>}
            </div>

            <button type="submit" disabled={loading} className="btn-primary w-full py-3">
              {loading ? 'Signing in...' : 'Login'}
            </button>
          </form>

          {googleEnabled && (
            <>
              <div className="my-5 flex items-center gap-3 text-xs font-semibold text-muted">
                <span className="h-px flex-1 bg-line" /> OR <span className="h-px flex-1 bg-line" />
              </div>
              <button type="button" onClick={onGoogle} className="btn-outline w-full py-2.5">
                Continue with Google
              </button>
            </>
          )}

          <p className="mt-6 text-center text-sm text-muted">
            New to KrishiHaat?{' '}
            <Link href="/register" className="font-bold text-clay hover:underline">Create an account</Link>
          </p>
        </div>
      </div>
    </section>
  );
};
