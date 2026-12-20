'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { PlusCircle, Package, ShoppingBasket, TrendingUp, Wallet, Wheat } from 'lucide-react';
import { useAuth } from '@/components/AuthProvider';
import { StatusBadge } from '@/components/StatusBadge';
import { EmptyState, PageHeader, PageLoader, StatCard } from '@/components/ui';
import { apiFetch } from '@/lib/api';
import { fmtBDT, fmtDate } from '@/lib/utils';

export default function OperatorOverviewPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [batches, setBatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let alive = true;
    Promise.all([apiFetch('/api/operator/stats'), apiFetch('/api/operator/batches')])
      .then(([s, b]) => {
        if (!alive) return;
        setStats(s);
        setBatches(b || []);
      })
      .catch((err) => alive && setError(err.message || 'Could not load operator stats'))
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, []);

  if (loading) return <PageLoader label="Loading operator overview..." />;
  if (error) return <EmptyState title="Could not load overview" text={error} />;

  return (
    <div>
      <PageHeader
        title={`Welcome, ${user?.farmName || user?.name || 'Operator'}`}
        subtitle="Overview of your harvest batches, sold kg and revenue."
        action={
          user?.isVerified ? (
            <Link href="/dashboard/operator/add-batch" className="btn-primary"><PlusCircle className="h-4 w-4" /> Add Batch</Link>
          ) : (
            <span className="badge bg-amber-100 px-3 py-1.5 text-amber-800">Awaiting verification</span>
          )
        }
      />

      {!user?.isVerified && (
        <div className="mb-6 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm font-semibold text-amber-900">
          Your account is waiting for admin verification. You can create batches after you are verified.
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total Batches" value={stats?.totalBatches || 0} sub={`${stats?.openBatches || 0} currently open`} icon={Package} />
        <StatCard label="Open Batches" value={stats?.openBatches || 0} sub="Accepting pre-orders" icon={ShoppingBasket} accent="bg-clay/15 text-clay-dark" />
        <StatCard label="Total Kg Sold" value={`${Number(stats?.totalKgSold || 0).toLocaleString()} kg`} sub={`${stats?.paidOrders || 0} paid orders`} icon={Wheat} accent="bg-emerald-100 text-emerald-700" />
        <StatCard label="Total Revenue" value={fmtBDT(stats?.totalRevenue || 0)} sub="Valid payments (BDT)" icon={Wallet} accent="bg-sky-100 text-sky-700" />
      </div>

      <div className="mt-8">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-2xl font-semibold text-forest">Recent Batches</h2>
          <Link href="/dashboard/operator/my-batches" className="inline-flex items-center gap-1 text-sm font-bold text-clay hover:underline">
            Manage all <TrendingUp className="h-4 w-4" />
          </Link>
        </div>
        {batches.length === 0 ? (
          <EmptyState
            icon={Package}
            title="No harvest batches yet"
            text={user?.isVerified ? 'Create your first harvest batch and start collecting pre-orders from city buyers.' : 'Once the admin verifies your account, you can start creating harvest batches.'}
            action={user?.isVerified ? <Link href="/dashboard/operator/add-batch" className="btn-primary">Add Your First Batch</Link> : null}
          />
        ) : (
          <div className="table-wrap">
            <table className="w-full">
              <thead className="border-b border-line bg-cream/60">
                <tr>
                  <th className="th">Batch</th>
                  <th className="th">Harvest Date</th>
                  <th className="th">Sold / Total</th>
                  <th className="th">Price / Kg</th>
                  <th className="th">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {batches.slice(0, 5).map((b) => (
                  <tr key={b._id}>
                    <td className="td">
                      <p className="font-bold text-ink">{b.title}</p>
                      <p className="text-xs text-muted">{b.cropName} · {b.district}</p>
                    </td>
                    <td className="td text-muted">{fmtDate(b.harvestDate)}</td>
                    <td className="td font-semibold">{Number(b.totalKg) - Number(b.availableKg)} / {Number(b.totalKg)} kg</td>
                    <td className="td font-bold text-forest">{fmtBDT(b.pricePerKg)}</td>
                    <td className="td"><StatusBadge status={b.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
