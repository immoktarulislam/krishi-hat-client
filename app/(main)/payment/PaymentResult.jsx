'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { ArrowLeft, ShieldCheck, XCircle } from 'lucide-react';
import { useAuth } from '@/components/AuthProvider';
import { apiFetch } from '@/lib/api';

export const PaymentResult = ({ kind }) => {
  const searchParams = useSearchParams();
  const tranId = searchParams.get('tranId');
  const sessionId = searchParams.get('session_id');
  const { user, loading } = useAuth();
  const [order, setOrder] = useState(null);

  useEffect(() => {
    if (loading || !user || (!tranId && !sessionId)) return;
    let alive = true;
    const request = sessionId
      ? apiFetch('/api/payments/stripe/cancel', {
          method: 'POST',
          body: { session_id: sessionId, status: kind === 'fail' ? 'FAILED' : 'CANCELLED' },
        })
      : apiFetch(`/api/orders/tran/${encodeURIComponent(tranId)}`);
    request
      .then((d) => alive && setOrder(d))
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [loading, user, tranId, sessionId, kind]);

  const isCancel = kind === 'cancel';
  const backHref = order?.batchId ? `/batches/${order.batchId}` : '/batches';

  return (
    <div className="grain py-12 sm:py-16">
      <div className="card mx-auto max-w-xl p-8 text-center sm:p-10">
        <span className={`mx-auto grid h-20 w-20 place-items-center rounded-full ${isCancel ? 'bg-slate-200 text-slate-700' : 'bg-red-100 text-red-600'}`}>
          <XCircle className="h-10 w-10" />
        </span>
        <p className="eyebrow mt-5">{isCancel ? 'Payment cancelled' : 'Payment failed'}</p>
        <h1 className="mt-2 font-display text-3xl font-semibold text-forest sm:text-4xl">
          {isCancel ? 'You cancelled the payment' : 'Your payment could not be completed'}
        </h1>
        <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-muted">
          {isCancel
            ? 'No money was charged and your pre-order was not confirmed. You can return to the harvest batch and try again whenever you are ready.'
            : 'No money was taken from your account for this attempt. Please check your payment details or try a different method.'}
        </p>
        {tranId && (
          <p className="mt-4 rounded-xl bg-cream px-3 py-2 font-mono text-xs text-muted">
            Reference: <span className="font-bold text-ink">{tranId}</span>
          </p>
        )}
        <div className="mt-6 flex items-start gap-2 rounded-xl border border-line bg-cream p-3.5 text-left text-xs text-muted">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-forest" />
          <span>This order was marked failed. You can create a fresh pre-order from the batch page — availability is updated live.</span>
        </div>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link href={backHref} className="btn-primary">
            <ArrowLeft className="h-4 w-4" /> Back to Batch
          </Link>
          <Link href="/dashboard/user/orders" className="btn-outline">My Orders</Link>
        </div>
      </div>
    </div>
  );
};
