'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Eye, EyeOff, LockKeyhole, Mail, Phone, Sprout, UserRound, Users } from 'lucide-react';
import { toast } from 'sonner';
import { authClient } from '@/lib/auth-client';
import { useAuth } from '@/components/AuthProvider';
import { DISTRICTS } from '@/lib/constants';
import { dashboardPath } from '@/lib/utils';

export default function RegisterPage() {
  const router = useRouter();
  const { refreshUser, user } = useAuth();
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    district: '',
    accountType: 'user',
    farmName: '',
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = 'Full name is required';
    if (!form.email.trim()) e.email = 'Email is required';
    else if (!/^\S+@\S+\.\S+$/.test(form.email)) e.email = 'Enter a valid email address';
    if (!form.password) e.password = 'Password is required';
    else if (form.password.length < 6) e.password = 'Password must be at least 6 characters';
    else if (!/[A-Z]/.test(form.password)) e.password = 'Password must include at least one uppercase letter';
    else if (!/[a-z]/.test(form.password)) e.password = 'Password must include at least one lowercase letter';
    if (!form.phone.trim()) e.phone = 'Phone number is required';
    else if (!/^01[3-9]\d{8}$/.test(form.phone.trim())) e.phone = 'Enter a valid 11-digit BD mobile number';
    if (!form.district) e.district = 'District is required';
    if (form.accountType === 'operator' && !form.farmName.trim()) e.farmName = 'Farm / group name is required';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const onSubmit = async (ev) => {
    ev.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try {
      const payload = {
        name: form.name.trim(),
        email: form.email.trim().toLowerCase(),
        password: form.password,
        role: form.accountType === 'operator' ? 'operator' : 'user',
        phone: form.phone.trim(),
        district: form.district,
        address: '',
        farmName: form.accountType === 'operator' ? form.farmName.trim() : '',
      };
      const { error } = await authClient.signUp.email(payload);
      if (error) {
        toast.error(error.message || 'Registration failed. Email may already be in use.');
        return;
      }
      const dbUser = await refreshUser();
      toast.success('Account created successfully! Welcome to KrishiHaat.');
      router.push(dashboardPath(dbUser?.role || payload.role));
    } catch (err) {
      toast.error(err.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (user) {
    return (
      <div className="container-x flex min-h-[60vh] flex-col items-center justify-center py-16 text-center">
        <p className="font-display text-2xl text-forest">You are already registered and logged in.</p>
        <Link href={dashboardPath(user.role)} className="btn-primary mt-5">Go to Dashboard</Link>
      </div>
    );
  }

  return (
    <section className="grain py-12 sm:py-16">
      <div className="container-x grid items-start gap-10 lg:grid-cols-[0.85fr_1.15fr]">
        <div className="lg:sticky lg:top-28">
          <p className="eyebrow">Join KrishiHaat</p>
          <h1 className="mt-3 font-display text-4xl font-semibold leading-tight text-forest sm:text-5xl">
            Be part of the harvest, from field to home.
          </h1>
          <p className="mt-4 max-w-md text-sm leading-relaxed text-muted">
            Create a buyer account to pre-order fresh harvests, or register as an operator to sell your group&apos;s upcoming crops directly to city buyers.
          </p>
          <div className="mt-6 space-y-3 text-sm">
            <p className="flex items-start gap-2.5 text-muted"><UserRound className="mt-0.5 h-4 w-4 shrink-0 text-forest" /> <span><b className="text-ink">Buyer:</b> browse, pre-order, pay securely and track deliveries.</span></p>
            <p className="flex items-start gap-2.5 text-muted"><Users className="mt-0.5 h-4 w-4 shrink-0 text-forest" /> <span><b className="text-ink">Operator:</b> post harvest batches after admin verification and manage orders.</span></p>
          </div>
        </div>

        <div className="card p-6 sm:p-8">
          <h2 className="font-display text-3xl font-semibold text-forest">Create Account</h2>
          <p className="mt-1.5 text-sm text-muted">Fill in your details below. Admin accounts are created by the platform team only.</p>

          <form onSubmit={onSubmit} className="mt-6 space-y-4" noValidate>
            <div>
              <label className="label" htmlFor="name">Full Name</label>
              <input id="name" className={`input ${errors.name ? 'border-red-400' : ''}`} placeholder="e.g. Nusrat Jahan" value={form.name} onChange={(e) => set('name', e.target.value)} />
              {errors.name && <p className="mt-1 text-xs font-medium text-red-600">{errors.name}</p>}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="label" htmlFor="reg-email">Email</label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
                  <input id="reg-email" type="email" className={`input pl-10 ${errors.email ? 'border-red-400' : ''}`} placeholder="you@example.com" value={form.email} onChange={(e) => set('email', e.target.value)} />
                </div>
                {errors.email && <p className="mt-1 text-xs font-medium text-red-600">{errors.email}</p>}
              </div>
              <div>
                <label className="label" htmlFor="phone">Phone</label>
                <div className="relative">
                  <Phone className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
                  <input id="phone" className={`input pl-10 ${errors.phone ? 'border-red-400' : ''}`} placeholder="01XXXXXXXXX" value={form.phone} onChange={(e) => set('phone', e.target.value)} />
                </div>
                {errors.phone && <p className="mt-1 text-xs font-medium text-red-600">{errors.phone}</p>}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="label" htmlFor="reg-password">Password</label>
                <div className="relative">
                  <LockKeyhole className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
                  <input id="reg-password" type={showPass ? 'text' : 'password'} className={`input pl-10 pr-10 ${errors.password ? 'border-red-400' : ''}`} placeholder="Min 6 chars, Aa" value={form.password} onChange={(e) => set('password', e.target.value)} />
                  <button type="button" onClick={() => setShowPass((v) => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-forest" aria-label="Toggle password">
                    {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                {errors.password ? (
                  <p className="mt-1 text-xs font-medium text-red-600">{errors.password}</p>
                ) : (
                  <p className="mt-1 text-[11px] text-muted">6+ characters with uppercase &amp; lowercase.</p>
                )}
              </div>
              <div>
                <label className="label" htmlFor="district">District</label>
                <select id="district" className={`input ${errors.district ? 'border-red-400' : ''}`} value={form.district} onChange={(e) => set('district', e.target.value)}>
                  <option value="">Select district</option>
                  {DISTRICTS.map((d) => <option key={d} value={d}>{d}</option>)}
                </select>
                {errors.district && <p className="mt-1 text-xs font-medium text-red-600">{errors.district}</p>}
              </div>
            </div>

            <div>
              <span className="label">Account Type</span>
              <div className="grid gap-3 sm:grid-cols-2">
                {[
                  { value: 'user', title: 'User (Buyer)', text: 'Pre-order harvests for home delivery', icon: UserRound },
                  { value: 'operator', title: 'Operator (Farmer group)', text: 'Sell upcoming harvests from your farm', icon: Sprout },
                ].map((opt) => {
                  const Icon = opt.icon;
                  const active = form.accountType === opt.value;
                  return (
                    <button
                      type="button"
                      key={opt.value}
                      onClick={() => set('accountType', opt.value)}
                      className={`flex items-start gap-3 rounded-xl border p-3.5 text-left transition ${
                        active ? 'border-forest bg-forest/5 ring-2 ring-forest/10' : 'border-line bg-white hover:border-forest/30'
                      }`}
                    >
                      <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-lg ${active ? 'bg-forest text-white' : 'bg-sand text-forest'}`}>
                        <Icon className="h-4 w-4" />
                      </span>
                      <span>
                        <span className="block text-sm font-bold text-ink">{opt.title}</span>
                        <span className="mt-0.5 block text-[11px] leading-snug text-muted">{opt.text}</span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {form.accountType === 'operator' && (
              <div>
                <label className="label" htmlFor="farmName">Farm / Group Name</label>
                <input id="farmName" className={`input ${errors.farmName ? 'border-red-400' : ''}`} placeholder='e.g. Barind Mango Growers' value={form.farmName} onChange={(e) => set('farmName', e.target.value)} />
                {errors.farmName && <p className="mt-1 text-xs font-medium text-red-600">{errors.farmName}</p>}
                <p className="mt-1 text-[11px] text-muted">Your operator account will need admin verification before posting batches.</p>
              </div>
            )}

            <button type="submit" disabled={loading} className="btn-primary w-full py-3">
              {loading ? 'Creating account...' : 'Create Account'}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-muted">
            Already have an account?{' '}
            <Link href="/login" className="font-bold text-clay hover:underline">Login here</Link>
          </p>
        </div>
      </div>
    </section>
  );
}
