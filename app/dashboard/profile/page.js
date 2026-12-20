'use client';

import { useEffect, useState } from 'react';
import { Save, UserRound } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/components/AuthProvider';
import { SmartImage } from '@/components/SmartImage';
import { PageHeader, PageLoader, Spinner } from '@/components/ui';
import { apiFetch } from '@/lib/api';
import { DISTRICTS, ROLE_LABEL } from '@/lib/constants';

export default function ProfilePage() {
  const { user, refreshUser } = useAuth();
  const [form, setForm] = useState({ name: '', image: '', phone: '', district: '', address: '', farmName: '' });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (user) {
      setForm({
        name: user.name || '',
        image: user.image || '',
        phone: user.phone || '',
        district: user.district || '',
        address: user.address || '',
        farmName: user.farmName || '',
      });
    }
  }, [user]);

  if (!user) return <PageLoader />;

  const save = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) {
      setError('Name cannot be empty');
      return;
    }
    setError('');
    setSaving(true);
    try {
      const body = { ...form };
      if (user.role !== 'operator') delete body.farmName;
      await apiFetch('/api/users/me', { method: 'PATCH', body });
      await refreshUser();
      toast.success('Profile updated successfully');
    } catch (err) {
      toast.error(err.message || 'Could not update profile');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <PageHeader title="My Profile" subtitle="Update your personal details. Changes appear in the navbar and dashboard right away." />

      <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
        <div className="card h-fit p-6 text-center">
          <div className="mx-auto h-28 w-28 overflow-hidden rounded-full border-4 border-cream bg-forest shadow">
            {form.image ? (
              <SmartImage src={form.image} alt={form.name} className="h-full w-full" iconClass="h-10 w-10" />
            ) : (
              <div className="grid h-full w-full place-items-center font-display text-4xl font-semibold text-white">
                {(form.name || 'U').charAt(0).toUpperCase()}
              </div>
            )}
          </div>
          <h2 className="mt-4 font-display text-2xl font-semibold text-forest">{form.name || user.name}</h2>
          <p className="mt-1 break-all text-xs text-muted">{user.email}</p>
          <span className="badge mt-3 bg-forest/10 px-3 py-1 text-forest">{ROLE_LABEL[user.role] || user.role}</span>
          {user.role === 'operator' && (
            <p className={`mt-3 rounded-xl px-3 py-2 text-xs font-semibold ${user.isVerified ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-800'}`}>
              {user.isVerified ? 'Verified operator account' : 'Waiting for admin verification'}
            </p>
          )}
        </div>

        <div className="card p-5 sm:p-6">
          <form onSubmit={save} className="space-y-5" noValidate>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="label">Email (read-only)</label>
                <input className="input" value={user.email} disabled />
              </div>
              <div>
                <label className="label">Role (read-only)</label>
                <input className="input" value={ROLE_LABEL[user.role] || user.role} disabled />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="label">Full Name *</label>
                <input className={`input ${error ? 'border-red-400' : ''}`} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
                {error && <p className="mt-1 text-xs font-medium text-red-600">{error}</p>}
              </div>
              <div>
                <label className="label">Phone</label>
                <input className="input" placeholder="01XXXXXXXXX" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
              </div>
            </div>

            <div>
              <label className="label">Photo URL</label>
              <input className="input" placeholder="https://... (ImgBB, Unsplash, etc.)" value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="label">District</label>
                <select className="input" value={form.district} onChange={(e) => setForm({ ...form, district: e.target.value })}>
                  <option value="">Select district</option>
                  {DISTRICTS.map((d) => <option key={d} value={d}>{d}</option>)}
                </select>
              </div>
              {user.role === 'operator' && (
                <div>
                  <label className="label">Farm / Group Name</label>
                  <input className="input" value={form.farmName} onChange={(e) => setForm({ ...form, farmName: e.target.value })} />
                </div>
              )}
            </div>

            <div>
              <label className="label">{user.role === 'operator' ? 'Farm Address' : 'Delivery Address'}</label>
              <textarea rows={3} className="input resize-none" placeholder="House, road, area, city" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
            </div>

            <div className="flex justify-end">
              <button type="submit" disabled={saving} className="btn-primary px-6">
                {saving ? <Spinner className="h-4 w-4" /> : <Save className="h-4 w-4" />}
                {saving ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
