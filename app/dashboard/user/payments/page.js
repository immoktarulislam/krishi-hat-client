'use client';

import { useEffect, useState } from 'react';
import { CreditCard } from 'lucide-react';
import { StatusBadge } from '@/components/StatusBadge';
import { EmptyState, PageHeader, PageLoader } from '@/components/ui';
import { apiFetch } from '@/lib/api';
import { fmtBDT, fmtDateTime } from '@/lib/utils';

export default function UserPaymentsPage() {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    apiFetch('/api/payments/my')
      .then((d) => alive && setPayments(d || []))
      .catch(() => alive && setPayments([]))
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, []);

  const validTotal = payments.filter((p) => p.status === 'VALID').reduce((s, p) => s + Number(p.amount || 0), 0);

  return (
    <div>
      <PageHeader title="Payment History" subtitle={`All your SSLCommerz transaction records · Total valid payments: ${fmtBDT(validTotal)}`} />

      {loading ? (
        <PageLoader label="Loading payments..." />
      ) : payments.length === 0 ? (
        <EmptyState icon={CreditCard} title="No payment records yet" text="Once you complete (or attempt) a pre-order payment, every transaction appears here." />
      ) : (
        <div className="table-wrap">
          <table className="w-full">
            <thead className="border-b border-line bg-cream/60">
              <tr>
                <th className="th">Batch / Crop</th>
                <th className="th">Amount</th>
                <th className="th">Transaction ID</th>
                <th className="th">Method</th>
                <th className="th">Status</th>
                <th className="th">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {payments.map((p) => (
                <tr key={p._id} className="hover:bg-cream/40">
                  <td className="td">
                    <p className="font-semibold text-ink">{p.cropName}</p>
                    <p className="font-mono text-xs text-muted">{p.tranId}</p>
                  </td>
                  <td className="td font-bold text-forest">{fmtBDT(p.amount)}</td>
                  <td className="td font-mono text-xs text-muted">{p.tranId}</td>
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
