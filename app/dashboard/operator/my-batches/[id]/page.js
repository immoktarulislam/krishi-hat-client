'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { ArrowLeft, PackageCheck, ReceiptText, Users, Wallet, Wheat } from 'lucide-react';
import { StatusBadge } from '@/components/StatusBadge';
import { EmptyState, PageHeader, PageLoader, StatCard } from '@/components/ui';
import { apiFetch } from '@/lib/api';
import { fmtBDT, fmtDate } from '@/lib/utils';

export default function BatchOrdersPage() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let alive = true;
    apiFetch(`/api/batches/${id}/orders`)
      .then((d) => alive && setData(d))
      .catch((err) => alive && setError(err.message || 'Could not load batch orders'))
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, [id]);

  if (loading) return <PageLoader label="Loading buyer list..." />;
  if (error || !data) return <EmptyState title="Could not load batch" text={error} />;

  const { batch, orders } = data;
  const paidOrders = orders.filter((o) => o.paymentStatus === 'paid');
  const totalKgSold = paidOrders.reduce((s, o) => s + Number(o.quantityKg || 0), 0);
  const revenue = paidOrders.reduce((s, o) => s + Number(o.totalAmount || 0), 0);

  return (
    <div>
      <Link href="/dashboard/operator/my-batches" className="mb-4 inline-flex items-center gap-1.5 text-sm font-semibold text-forest hover:text-clay">
        <ArrowLeft className="h-4 w-4" /> Back to My Batches
      </Link>

      <PageHeader
        title={batch.title}
        subtitle={`${batch.cropName} · ${batch.district} · Harvest ${fmtDate(batch.harvestDate)} · ${batch.farmName}`}
        action={<StatusBadge status={batch.status} />}
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total Orders" value={orders.length} sub={`${paidOrders.length} paid`} icon={Users} />
        <StatCard label="Total Kg Sold" value={`${totalKgSold.toLocaleString()} kg`} sub="Paid orders" icon={Wheat} accent="bg-emerald-100 text-emerald-700" />
        <StatCard label="Kg Left" value={`${Number(batch.availableKg).toLocaleString()} kg`} sub={`of ${Number(batch.totalKg).toLocaleString()} kg total`} icon={PackageCheck} accent="bg-clay/15 text-clay-dark" />
        <StatCard label="Revenue" value={fmtBDT(revenue)} sub="From paid orders" icon={Wallet} accent="bg-sky-100 text-sky-700" />
      </div>

      <div className="mt-8">
        <h2 className="mb-4 font-display text-2xl font-semibold text-forest">Buyer List</h2>
        {orders.length === 0 ? (
          <EmptyState
            icon={ReceiptText}
            title="No orders for this batch yet"
            text="When buyers pre-order from this harvest, their contact and delivery details will appear here."
          />
        ) : (
          <div className="table-wrap">
            <table className="w-full">
              <thead className="border-b border-line bg-cream/60">
                <tr>
                  <th className="th">Buyer</th>
                  <th className="th">Phone</th>
                  <th className="th">Delivery</th>
                  <th className="th">Quantity</th>
                  <th className="th">Amount</th>
                  <th className="th">Order Status</th>
                  <th className="th">Payment</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {orders.map((o) => (
                  <tr key={o._id} className="align-top hover:bg-cream/40">
                    <td className="td">
                      <p className="font-bold text-ink">{o.buyerName}</p>
                      <p className="text-xs text-muted">{o.buyerEmail}</p>
                    </td>
                    <td className="td">{o.buyerPhone}</td>
                    <td className="td max-w-[240px] whitespace-normal text-xs text-muted">
                      <span className="font-semibold text-ink">{o.deliveryDistrict}</span> — {o.deliveryAddress}
                    </td>
                    <td className="td font-semibold">{o.quantityKg} kg</td>
                    <td className="td font-bold text-forest">{fmtBDT(o.totalAmount)}</td>
                    <td className="td"><StatusBadge status={o.status} /></td>
                    <td className="td"><StatusBadge status={o.paymentStatus} /></td>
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
