'use client';

import { useCallback, useEffect, useState } from 'react';
import { ReceiptText, Wallet } from 'lucide-react';
import { StatusBadge } from '@/components/StatusBadge';
import { EmptyState, PageHeader, PageLoader, StatCard } from '@/components/ui';
import { apiFetch } from '@/lib/api';
import { fmtBDT, fmtDateTime } from '@/lib/utils';

const STATUSES = ['all', 'VALID', 'FAILED', 'CANCELLED'];

export default function AdminTransactionsPage() {
  const [payments, setPayments] = useState([]);
  const [stats, setStats] = useState(null);
  const [status, setStatus] = useState('all');
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [p, s] = await Promise.all([apiFetch(`/api/admin/payments?status=${status}`), apiFetch('/api/admin/stats')]);
      setPayments(p || []);
      setStats(s);
    } catch {
      setPayments([]);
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
        title="Transactions"
        subtitle="Every SSLCommerz transaction record — valid, failed or cancelled."
        action={
          <select className="input w-44" value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Filter transactions by status">
            {STATUSES.map((s) => (
              <option key={s} value={s}>{s === 'all' ? 'All Statuses' : s}</option>
            ))}
          </select>
        }
      />

      <div className="mb-6 grid gap-4 sm:grid-cols-2">
        <StatCard label="Total Valid Revenue" value={fmtBDT(stats?.totalRevenue || 0)} sub={`${stats?.validPayments || 0} valid payments across all time`} icon={Wallet} accent="bg-emerald-100 text-emerald-700" />
        <StatCard label="Records Shown" value={payments.length} sub={status === 'all' ? 'All transaction records' : `Filtered: ${status}`} icon={ReceiptText} accent="bg-clay/15 text-clay-dark" />
      </div>

      {loading ? (
        <PageLoader label="Loading transactions..." />
      ) : payments.length === 0 ? (
        <EmptyState icon={ReceiptText} title="No transactions found" text="No payment records match this status filter." />
      ) : (
        <div className="table-wrap">
          <table className="w-full">
            <thead className="border-b border-line bg-cream/60">
              <tr>
                <th className="th">Transaction ID</th>
                <th className="th">Buyer</th>
                <th className="th">Operator</th>
                <th className="th">Crop</th>
                <th className="th">Amount</th>
                <th className="th">Method</th>
                <th className="th">Status</th>
                <th className="th">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {payments.map((p) => (
                <tr key={p._id} className="hover:bg-cream/40">
                  <td className="td font-mono text-xs font-semibold text-forest">{p.tranId}</td>
                  <td className="td text-muted">{p.buyerEmail}</td>
                  <td className="td text-muted">{p.operatorEmail}</td>
                  <td className="td font-semibold">{p.cropName}</td>
                  <td className="td font-bold text-forest">{fmtBDT(p.amount)}</td>
                  <td className="td">{p.cardType || 'SSLCommerz'}</td>
                  <td className="td"><StatusBadge status={p.status} /></td>
                  <td className="td text-muted">{fmtDateTime(p.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
