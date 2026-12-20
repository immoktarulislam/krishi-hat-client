'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Lock, Store } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/components/AuthProvider';
import { BatchForm } from '@/components/BatchForm';
import { EmptyState, PageHeader, PageLoader } from '@/components/ui';
import { apiFetch } from '@/lib/api';

export default function AddBatchPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [crops, setCrops] = useState([]);
  const [loadingCrops, setLoadingCrops] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (user && !user.isVerified) {
      setLoadingCrops(false);
      return;
    }
    let alive = true;
    apiFetch('/api/crops', { auth: false })
      .then((d) => alive && setCrops(d || []))
      .catch((err) => toast.error(err.message || 'Could not load crops'))
      .finally(() => alive && setLoadingCrops(false));
    return () => {
      alive = false;
    };
  }, [user]);

  if (loadingCrops) return <PageLoader label="Loading crops..." />;

  if (!user?.isVerified) {
    return (
      <div>
        <PageHeader title="Add a Batch" subtitle="Only verified operators can post harvest batches." />
        <div className="card mx-auto max-w-xl p-8 text-center">
          <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-amber-100 text-amber-700"><Lock className="h-8 w-8" /></span>
          <h2 className="mt-4 font-display text-2xl font-semibold text-forest">Verification required</h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted">
            Your account is waiting for admin verification. You can create batches after you are verified.
          </p>
          <Link href="/dashboard/operator" className="btn-primary mt-6">Back to Overview</Link>
        </div>
      </div>
    );
  }

  const submit = async (payload) => {
    setSaving(true);
    try {
      await apiFetch('/api/batches', { method: 'POST', body: payload });
      toast.success('Harvest batch published successfully!');
      router.push('/dashboard/operator/my-batches');
    } catch (err) {
      toast.error(err.message || 'Could not create batch');
      setSaving(false);
    }
  };

  return (
    <div>
      <PageHeader title="Add a Harvest Batch" subtitle="List an upcoming harvest for city buyers to pre-order." />

      <div className="grid gap-6 lg:grid-cols-[1fr_300px]">
        <div className="card p-5 sm:p-6">
          {crops.length === 0 ? (
            <EmptyState title="No active crops available" text="The admin has not activated any crops yet. Please check back soon." />
          ) : (
            <BatchForm crops={crops} onSubmit={submit} loading={saving} submitLabel="Publish Harvest Batch" />
          )}
        </div>

        <div className="space-y-4">
          <div className="card p-5">
            <p className="flex items-center gap-2 text-sm font-bold text-forest"><Store className="h-4 w-4" /> Operator details</p>
            <p className="mt-1 text-xs text-muted">Taken automatically from your verified account.</p>
            <dl className="mt-4 space-y-3 text-sm">
              {[
                ['Name', user.name],
                ['Farm / Group', user.farmName || '—'],
                ['Email', user.email],
                ['District', user.district || '—'],
              ].map(([k, v]) => (
                <div key={k}>
                  <dt className="text-[11px] font-bold uppercase tracking-wider text-muted">{k}</dt>
                  <dd className="mt-0.5 break-words font-semibold text-ink">{v}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="rounded-2xl border border-clay/25 bg-clay/5 p-5 text-xs leading-relaxed text-muted">
            <p className="font-bold text-clay-dark">Tips for a strong listing</p>
            <ul className="mt-2 space-y-1.5">
              <li>• Use a clear title with district and harvest timing.</li>
              <li>• Set total kg realistically for your upcoming harvest.</li>
              <li>• Try the AI Describe and AI Price buttons for help.</li>
              <li>• Delivery charge is added once per order.</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
