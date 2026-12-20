'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Clock3, PackageCheck, ShoppingBasket, Wallet, Wheat } from 'lucide-react';
import { useAuth } from '@/components/AuthProvider';
import { StatusBadge } from '@/components/StatusBadge';
import { EmptyState, PageLoader, PageHeader, StatCard } from '@/components/ui';
import { apiFetch } from '@/lib/api';
import { fmtBDT, fmtDate } from '@/lib/utils';

export default function UserOverviewPage() {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    apiFetch('/api/orders/my')
      .then((d) => alive && setOrders(d || []))
      .catch(() => {})
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, []);

  if (loading) return <PageLoader label="Loading your overview..." />;

  const paidOrders = orders.filter((o) => o.paymentStatus === 'paid');
  const activeOrders = orders.filter((o) => ['confirmed', 'dispatched'].includes(o.status));
  const totalKg = paidOrders.reduce((s, o) => s + Number(o.quantityKg || 0), 0);
  const totalSpent = paidOrders.reduce((s, o) => s + Number(o.totalAmount || 0), 0);

  return (
    <div>
      <PageHeader
        title={`Assalamu alaikum, ${user?.name?.split(' ')[0] || 'Buyer'}!`}
        subtitle="Track your pre-orders, payments and fresh harvests on the way."
        action={<Link href="/batches" className="btn-primary"><ShoppingBasket className="h-4 w-4" /> Browse Harvests</Link>}
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total Orders" value={orders.length} sub="All pre-orders placed" icon={ShoppingBasket} />
        <StatCard label="Active Orders" value={activeOrders.length} sub="Confirmed + dispatched" icon={Clock3} accent="bg-clay/15 text-clay-dark" />
        <StatCard label="Total Kg Purchased" value={`${totalKg.toLocaleString()} kg`} sub="From paid orders" icon={Wheat} accent="bg-emerald-100 text-emerald-700" />
        <StatCard label="Total Spent" value={fmtBDT(totalSpent)} sub="BDT via SSLCommerz" icon={Wallet} accent="bg-sky-100 text-sky-700" />
      </div>

      <div className="mt-8">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-2xl font-semibold text-forest">Recent Orders</h2>
          <Link href="/dashboard/user/orders" className="inline-flex items-center gap-1 text-sm font-bold text-clay hover:underline">
            View all <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {orders.length === 0 ? (
          <EmptyState
            icon={ShoppingBasket}
            title="No pre-orders yet"
            text="Your first basket of fresh, farm-direct produce is just a few clicks away."
            action={<Link href="/batches" className="btn-primary">Explore Harvest Batches</Link>}
          />
        ) : (
          <div className="grid gap-4 lg:grid-cols-2">
            {orders.slice(0, 4).map((o) => (
              <div key={o._id} className="card flex flex-wrap items-center justify-between gap-3 p-4">
                <div className="flex min-w-0 items-center gap-3">
                  <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-forest/10 text-forest"><PackageCheck className="h-5 w-5" /></span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-ink">{o.batchTitle}</p>
                    <p className="mt-0.5 text-xs text-muted">{o.quantityKg} kg · {fmtBDT(o.totalAmount)} · Harvest {fmtDate(o.harvestDate)}</p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <StatusBadge status={o.status} />
                  <StatusBadge status={o.paymentStatus} />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
