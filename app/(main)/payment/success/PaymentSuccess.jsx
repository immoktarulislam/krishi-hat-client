'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { AlertTriangle, CheckCircle2, Download, ShoppingBasket } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/components/AuthProvider';
import { PageLoader, Spinner } from '@/components/ui';
import { StatusBadge } from '@/components/StatusBadge';
import { apiFetch } from '@/lib/api';
import { fmtBDT, fmtDate } from '@/lib/utils';

export const PaymentSuccess = () => {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get('session_id');
  const tranId = searchParams.get('tranId');
  const result = searchParams.get('result');
  const { user, loading: authLoading } = useAuth();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      setLoading(false);
      return;
    }
    if (!sessionId && !tranId) {
      setError('No payment reference was provided.');
      setLoading(false);
      return;
    }
    let alive = true;
    const request = sessionId
      ? apiFetch(`/api/payments/stripe/verify?session_id=${encodeURIComponent(sessionId)}`)
      : apiFetch(`/api/orders/tran/${encodeURIComponent(tranId)}`);
    request
      .then((d) => alive && setOrder(d))
      .catch((err) => alive && setError(err.message || 'Could not confirm this payment'))
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, [sessionId, tranId, user, authLoading]);

  const downloadInvoice = async () => {
    if (!order) return;
    setDownloading(true);
    try {
      const { jsPDF } = await import('jspdf');
      const doc = new jsPDF();
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(22);
      doc.setTextColor(20, 61, 43);
      doc.text('KrishiHaat', 20, 24);
      doc.setFontSize(11);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(95, 111, 99);
      doc.text('Farm-to-Home Harvest Pre-Order Platform', 20, 31);
      doc.setTextColor(30, 42, 34);
      doc.setFontSize(16);
      doc.setFont('helvetica', 'bold');
      doc.text('Payment Invoice', 20, 50);
      doc.setFontSize(10);
      doc.setFont('helvetica', 'normal');
      const lines = [
        ['Transaction ID', order.tranId],
        ['Date', fmtDate(order.createdAt)],
        ['Buyer', `${order.buyerName} (${order.buyerEmail})`],
        ['Phone', order.buyerPhone],
        ['Batch', order.batchTitle],
        ['Farm', order.farmName],
        ['Quantity', `${order.quantityKg} kg`],
        ['Price per kg', fmtBDT(order.pricePerKg)],
        ['Delivery charge', fmtBDT(order.deliveryCharge)],
        ['Total paid', fmtBDT(order.totalAmount)],
        ['Payment status', order.paymentStatus],
        ['Order status', order.status],
        ['Delivery address', `${order.deliveryAddress}, ${order.deliveryDistrict}`],
      ];
      let y = 62;
      lines.forEach(([k, v]) => {
        doc.setFont('helvetica', 'bold');
        doc.text(`${k}:`, 20, y);
        doc.setFont('helvetica', 'normal');
        doc.text(String(v), 70, y, { maxWidth: 115 });
        y += 9;
      });
      doc.setFontSize(9);
      doc.setTextColor(120, 130, 122);
      doc.text('Thank you for supporting Bangladeshi farmer groups directly.', 20, 285);
      doc.save(`KrishiHaat-Invoice-${order.tranId}.pdf`);
      toast.success('Invoice downloaded');
    } catch (err) {
      toast.error(err.message || 'Could not generate invoice');
    } finally {
      setDownloading(false);
    }
  };

  if (authLoading) return <PageLoader label="Loading payment status..." />;

  if (!user) {
    return (
      <div className="container-x flex min-h-[60vh] flex-col items-center justify-center py-16 text-center">
        <h1 className="font-display text-3xl font-semibold text-forest">Login to view your order confirmation</h1>
        <p className="mt-2 max-w-md text-sm text-muted">Your payment was processed. Log in with the buyer account used for this order to see the details.</p>
        <Link href={`/login?redirect=${encodeURIComponent(`/payment/success?${searchParams.toString()}`)}`} className="btn-primary mt-6">Login</Link>
      </div>
    );
  }

  if (loading) return <PageLoader label="Confirming your payment..." />;

  if (error) {
    return (
      <div className="container-x flex min-h-[60vh] flex-col items-center justify-center py-16 text-center">
        <span className="grid h-16 w-16 place-items-center rounded-full bg-amber-100 text-amber-700"><AlertTriangle className="h-8 w-8" /></span>
        <h1 className="mt-5 font-display text-3xl font-semibold text-forest">Order details unavailable</h1>
        <p className="mt-2 max-w-md text-sm text-muted">{error}</p>
        <div className="mt-6 flex gap-3">
          <Link href="/dashboard/user/orders" className="btn-primary">My Orders</Link>
          <Link href="/batches" className="btn-outline">Browse Batches</Link>
        </div>
      </div>
    );
  }

  const refundPending = result === 'refund_pending' || order?.paymentStatus === 'refund_pending';

  return (
    <div className="grain py-12 sm:py-16">
      <div className="card mx-auto max-w-2xl p-6 sm:p-10">
        <div className="text-center">
          <span className={`mx-auto grid h-20 w-20 place-items-center rounded-full ${refundPending ? 'bg-amber-100 text-amber-700' : 'bg-emerald-100 text-emerald-700'}`}>
            {refundPending ? <AlertTriangle className="h-10 w-10" /> : <CheckCircle2 className="h-10 w-10" />}
          </span>
          <p className="eyebrow mt-5">{refundPending ? 'Paid · Refund pending' : 'Payment successful'}</p>
          <h1 className="mt-2 font-display text-3xl font-semibold text-forest sm:text-4xl">
            {refundPending ? 'Sold out — your refund is pending' : 'Your pre-order is confirmed!'}
          </h1>
          <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-muted">
            {refundPending
              ? 'Your payment was received, but another buyer reserved the remaining kg first. Your order has been cancelled and marked Refund Pending — our team will process your refund.'
              : 'Thank you for supporting a farmer group directly. Your kg is now reserved and the operator will prepare your harvest for delivery.'}
          </p>
        </div>

        {order && (
          <div className="mt-8 rounded-2xl border border-line bg-cream p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-4">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-muted">Transaction ID</p>
                <p className="mt-0.5 font-mono text-sm font-bold text-forest">{order.tranId}</p>
              </div>
              <div className="flex gap-2">
                <StatusBadge status={order.status} />
                <StatusBadge status={order.paymentStatus} />
              </div>
            </div>
            <dl className="mt-4 grid gap-4 sm:grid-cols-2">
              {[
                ['Batch', order.batchTitle],
                ['Farm', order.farmName],
                ['Quantity', `${order.quantityKg} kg`],
                ['Harvest date', fmtDate(order.harvestDate)],
                ['Price per kg', fmtBDT(order.pricePerKg)],
                ['Delivery charge', fmtBDT(order.deliveryCharge)],
                ['Total amount', fmtBDT(order.totalAmount)],
                ['Buyer', `${order.buyerName} · ${order.buyerPhone}`],
              ].map(([label, value]) => (
                <div key={label}>
                  <dt className="text-[11px] font-bold uppercase tracking-wider text-muted">{label}</dt>
                  <dd className="mt-0.5 text-sm font-semibold text-ink">{value}</dd>
                </div>
              ))}
            </dl>
          </div>
        )}

        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/dashboard/user/orders" className="btn-primary">
            <ShoppingBasket className="h-4 w-4" /> My Orders
          </Link>
          {order?.paymentStatus === 'paid' && (
            <button type="button" onClick={downloadInvoice} disabled={downloading} className="btn-outline">
              {downloading ? <Spinner className="h-4 w-4" /> : <Download className="h-4 w-4" />} Download Invoice PDF
            </button>
          )}
          <Link href="/batches" className="btn-ghost">Browse More Harvests</Link>
        </div>
      </div>
    </div>
  );
};
