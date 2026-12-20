'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, BarChart3, Layers, ShieldCheck, TrendingUp, Users, Wallet } from 'lucide-react';
import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { StatusBadge } from '@/components/StatusBadge';
import { EmptyState, PageHeader, PageLoader, StatCard } from '@/components/ui';
import { apiFetch } from '@/lib/api';
import { fmtBDT, fmtDate } from '@/lib/utils';

const BAR_COLORS = ['#143D2B', '#D9772B', '#8FAE8B', '#1F5A41', '#B85F1B', '#5F6F63'];

export default function AdminOverviewPage() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let alive = true;
    apiFetch('/api/admin/stats')
      .then((d) => alive && setStats(d))
      .catch((err) => alive && setError(err.message || 'Could not load analytics'))
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, []);

  if (loading) return <PageLoader label="Loading platform analytics..." />;
  if (error || !stats) return <EmptyState title="Could not load analytics" text={error} />;

  const chartData = stats.revenueByCategory || [];

  return (
    <div>
      <PageHeader
        title="Platform Analytics"
        subtitle="Live marketplace health built from MongoDB aggregation pipelines."
        action={<Link href="/dashboard/admin/transactions" className="btn-outline"><Wallet className="h-4 w-4" /> View Transactions</Link>}
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total Users" value={stats.totalUsers} sub={`${stats.totalBuyers} buyers`} icon={Users} />
        <StatCard
          label="Total Operators"
          value={stats.totalOperators}
          sub={stats.pendingOperators > 0 ? `${stats.pendingOperators} waiting for verification` : 'All verified'}
          icon={ShieldCheck}
          accent={stats.pendingOperators > 0 ? 'bg-amber-100 text-amber-700' : 'bg-emerald-100 text-emerald-700'}
        />
        <StatCard label="Total Batches" value={stats.totalBatches} sub={`${stats.activeCrops} active crops · ${stats.totalOrders} orders`} icon={Layers} accent="bg-clay/15 text-clay-dark" />
        <StatCard label="Total Revenue" value={fmtBDT(stats.totalRevenue)} sub={`${stats.validPayments} valid payments`} icon={Wallet} accent="bg-sky-100 text-sky-700" />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <div className="card p-5 sm:p-6">
          <div className="mb-5 flex items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-2xl font-semibold text-forest">Revenue by Crop Category</h2>
              <p className="mt-0.5 text-xs text-muted">Valid payments grouped by the batch&apos;s crop category</p>
            </div>
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-forest/10 text-forest"><BarChart3 className="h-5 w-5" /></span>
          </div>
          {chartData.length === 0 ? (
            <EmptyState icon={TrendingUp} title="No revenue data yet" text="Paid orders will populate this chart automatically." />
          ) : (
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 8, right: 8, left: 0, bottom: 8 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E4DCCB" vertical={false} />
                  <XAxis dataKey="category" tick={{ fontSize: 11, fill: '#5F6F63' }} interval={0} angle={-12} textAnchor="end" height={56} />
                  <YAxis tick={{ fontSize: 11, fill: '#5F6F63' }} tickFormatter={(v) => `৳${v >= 1000 ? `${Math.round(v / 1000)}k` : v}`} width={52} />
                  <Tooltip formatter={(v) => [fmtBDT(v), 'Revenue']} contentStyle={{ borderRadius: 12, border: '1px solid #E4DCCB', fontSize: 12 }} />
                  <Bar dataKey="revenue" radius={[8, 8, 0, 0]} maxBarSize={52}>
                    {chartData.map((entry, i) => (
                      <Cell key={entry.category} fill={BAR_COLORS[i % BAR_COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="card p-5 sm:p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-xl font-semibold text-forest">Recent Batches</h2>
            <Link href="/dashboard/admin/batches" className="inline-flex items-center gap-1 text-xs font-bold text-clay hover:underline">
              All <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          {stats.recentBatches?.length ? (
            <ul className="divide-y divide-line">
              {stats.recentBatches.map((b) => (
                <li key={b._id} className="flex items-center justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-ink">{b.title}</p>
                    <p className="mt-0.5 text-xs text-muted">{b.cropName} · {b.district} · {fmtDate(b.harvestDate)}</p>
                  </div>
                  <StatusBadge status={b.status} />
                </li>
              ))}
            </ul>
          ) : (
            <p className="py-6 text-center text-sm text-muted">No batches yet.</p>
          )}
          <div className="mt-4 grid grid-cols-2 gap-2 border-t border-line pt-4">
            <Link href="/dashboard/admin/crops" className="btn-outline btn-sm">Manage Crops</Link>
            <Link href="/dashboard/admin/users" className="btn-outline btn-sm">
              Users {stats.pendingOperators > 0 ? `(${stats.pendingOperators})` : ''}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
