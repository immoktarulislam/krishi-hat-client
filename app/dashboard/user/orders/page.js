'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ShoppingBasket } from 'lucide-react';
import { SmartImage } from '@/components/SmartImage';
import { StatusBadge } from '@/components/StatusBadge';
import { EmptyState, PageHeader, PageLoader } from '@/components/ui';
import { apiFetch } from '@/lib/api';
import { fmtBDT, fmtDate } from '@/lib/utils';

const FILTERS = ['all', 'confirmed', 'dispatched', 'delivered', 'cancelled', 'failed'];

export default function UserOrdersPage() {
  const [filter, setFilter] = useState('all');
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    apiFetch(`/api/orders/my?status=${filter}`)
      .then((d) => alive && setOrders(d || []))
      .catch(() => alive && setOrders([]))
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, [filter]);

  return (
    <div>
      <PageHeader
        title="My Orders"
        subtitle="All your harvest pre-orders with live status and payment updates."
        action={
          <select className="input w-48" value={filter} onChange={(e) => setFilter(e.target.value)} aria-label="Filter orders by status">
            {FILTERS.map((f) => (
              <option key={f} value={f}>
                {f === 'all' ? 'All Statuses' : f.charAt(0).toUpperCase() + f.slice(1)}
              </option>
            ))}
          </select>
        }
      />

      {loading ? (
        <PageLoader label="Loading orders..." />
      ) : orders.length === 0 ? (
        <EmptyState
          icon={ShoppingBasket}
          title={filter === 'all' ? 'No orders yet' : `No ${filter} orders`}
          text={filter === 'all' ? 'Pre-order a fresh harvest and it will appear here with live tracking.' : 'Try another status filter to see your other pre-orders.'}
          action={<Link href="/batches" className="btn-primary">Browse Harvest Batches</Link>}
        />
      ) : (
        <>
          {/* Desktop table */}
          <div className="table-wrap hidden md:block">
            <table className="w-full">
              <thead className="border-b border-line bg-cream/60">
                <tr>
                  <th className="th">Batch</th>
                  <th className="th">Farm</th>
                  <th className="th">Quantity</th>
                  <th className="th">Total</th>
                  <th className="th">Harvest Date</th>
                  <th className="th">Order Status</th>
                  <th className="th">Payment</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {orders.map((o) => (
                  <tr key={o._id} className="hover:bg-cream/40">
                    <td className="td">
                      <div className="flex items-center gap-3">
                        <SmartImage src={o.image} alt={o.batchTitle} className="h-12 w-12 shrink-0 rounded-xl" iconClass="h-5 w-5" />
                        <div className="max-w-[240px]">
                          <p className="truncate text-sm font-bold text-ink">{o.batchTitle}</p>
                          <p className="text-xs text-muted">{o.cropName}</p>
                        </div>
                      </div>
                    </td>
                    <td className="td text-muted">{o.farmName}</td>
                    <td className="td font-semibold">{o.quantityKg} kg</td>
                    <td className="td font-bold text-forest">{fmtBDT(o.totalAmount)}</td>
                    <td className="td text-muted">{fmtDate(o.harvestDate)}</td>
                    <td className="td"><StatusBadge status={o.status} /></td>
                    <td className="td"><StatusBadge status={o.paymentStatus} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile cards */}
          <div className="grid gap-4 md:hidden">
            {orders.map((o) => (
              <div key={o._id} className="card p-4">
                <div className="flex gap-3">
                  <SmartImage src={o.image} alt={o.batchTitle} className="h-16 w-16 shrink-0 rounded-xl" iconClass="h-6 w-6" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold text-ink">{o.batchTitle}</p>
                    <p className="mt-0.5 text-xs text-muted">{o.farmName}</p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      <StatusBadge status={o.status} />
                      <StatusBadge status={o.paymentStatus} />
                    </div>
                  </div>
                </div>
                <div className="mt-3 grid grid-cols-3 gap-2 rounded-xl bg-cream p-3 text-xs">
                  <div><p className="text-muted">Qty</p><p className="mt-0.5 font-bold text-ink">{o.quantityKg} kg</p></div>
                  <div><p className="text-muted">Total</p><p className="mt-0.5 font-bold text-forest">{fmtBDT(o.totalAmount)}</p></div>
                  <div><p className="text-muted">Harvest</p><p className="mt-0.5 font-bold text-ink">{fmtDate(o.harvestDate)}</p></div>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
