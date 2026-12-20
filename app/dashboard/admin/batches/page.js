'use client';

import { useCallback, useEffect, useState } from 'react';
import { Layers } from 'lucide-react';
import { SmartImage } from '@/components/SmartImage';
import { StatusBadge } from '@/components/StatusBadge';
import { EmptyState, PageHeader, PageLoader } from '@/components/ui';
import { apiFetch } from '@/lib/api';
import { fmtBDT, fmtDate } from '@/lib/utils';

const STATUSES = ['all', 'open', 'dispatched', 'delivered', 'cancelled'];

export default function AdminBatchesPage() {
  const [batches, setBatches] = useState([]);
  const [status, setStatus] = useState('all');
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const d = await apiFetch(`/api/admin/batches?status=${status}`);
      setBatches(d || []);
    } catch {
      setBatches([]);
    } finally {
      setLoading(false);
    }
  }, [status]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div>
      <PageHeader
        title="All Batches"
        subtitle="Read-only monitor of every harvest batch on the platform."
        action={
          <select className="input w-44" value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Filter batches by status">
            {STATUSES.map((s) => (
              <option key={s} value={s}>{s === 'all' ? 'All Statuses' : s.charAt(0).toUpperCase() + s.slice(1)}</option>
            ))}
          </select>
        }
      />

      {loading ? (
        <PageLoader label="Loading batches..." />
      ) : batches.length === 0 ? (
        <EmptyState icon={Layers} title="No batches found" text="No harvest batches match this status filter." />
      ) : (
        <div className="table-wrap">
          <table className="w-full">
            <thead className="border-b border-line bg-cream/60">
              <tr>
                <th className="th">Batch</th>
                <th className="th">Operator</th>
                <th className="th">Harvest Date</th>
                <th className="th">Sold / Total</th>
                <th className="th">Price / Kg</th>
                <th className="th">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {batches.map((b) => {
                const sold = Number(b.totalKg) - Number(b.availableKg);
                return (
                  <tr key={b._id} className="hover:bg-cream/40">
                    <td className="td">
                      <div className="flex items-center gap-3">
                        <SmartImage src={b.image} alt={b.title} className="h-11 w-11 shrink-0 rounded-xl" iconClass="h-5 w-5" />
                        <div className="max-w-[240px] whitespace-normal">
                          <p className="text-sm font-bold leading-snug text-ink">{b.title}</p>
                          <p className="text-xs text-muted">{b.cropName} · {b.district}</p>
                        </div>
                      </div>
                    </td>
                    <td className="td">
                      <p className="text-sm font-semibold text-ink">{b.farmName}</p>
                      <p className="text-xs text-muted">{b.operatorEmail}</p>
                    </td>
                    <td className="td text-muted">{fmtDate(b.harvestDate)}</td>
                    <td className="td font-semibold">{sold} / {Number(b.totalKg)} kg</td>
                    <td className="td font-bold text-forest">{fmtBDT(b.pricePerKg)}</td>
                    <td className="td"><StatusBadge status={b.status} /></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
