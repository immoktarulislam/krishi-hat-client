'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import {
  ArrowLeft, CalendarDays, CheckCircle2, CreditCard, Info, MapPin, PackageCheck, ShieldCheck, Sprout, Store, Truck, UserRound, Wheat,
} from 'lucide-react';
import { toast } from 'sonner';
import { SmartImage } from '@/components/SmartImage';
import { StatusBadge } from '@/components/StatusBadge';
import { Spinner } from '@/components/ui';
import { useAuth } from '@/components/AuthProvider';
import { apiFetch } from '@/lib/api';
import { DISTRICTS } from '@/lib/constants';
import { fmtBDT, fmtDate } from '@/lib/utils';

export const BatchDetails = ({ batch }) => {
  const { user } = useAuth();
  const router = useRouter();
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ buyerPhone: '', deliveryDistrict: '', deliveryAddress: '', quantityKg: '' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) {
      setForm((f) => ({
        ...f,
        buyerPhone: f.buyerPhone || user.phone || '',
        deliveryDistrict: f.deliveryDistrict || user.district || '',
        deliveryAddress: f.deliveryAddress || user.address || '',
      }));
    }
  }, [user]);

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const harvestPassed = new Date(batch.harvestDate) < today;
  const isSoldOut = Number(batch.availableKg) <= 0;
  const notOpen = batch.status !== 'open';
  const soldPct = Math.min(100, Math.round(((Number(batch.totalKg) - Number(batch.availableKg)) / Number(batch.totalKg)) * 100) || 0);

  const qtyNum = Number(form.quantityKg || 0);
  const lineTotal = Number.isFinite(qtyNum) ? qtyNum * Number(batch.pricePerKg) : 0;
  const grandTotal = lineTotal + Number(batch.deliveryCharge || 0);

  const orderBlockReason = useMemo(() => {
    if (notOpen) return `This batch is ${batch.status}.`;
    if (isSoldOut) return 'This harvest batch is sold out.';
    if (harvestPassed) return 'Orders are closed because the harvest date has passed.';
    return '';
  }, [notOpen, isSoldOut, harvestPassed, batch.status]);

  const validateQty = () => {
    const e = {};
    const q = Number(form.quantityKg);
    if (!form.quantityKg || !Number.isInteger(q) || q <= 0) e.quantityKg = 'Enter a whole number of kg';
    else if (q < Number(batch.minOrderKg)) e.quantityKg = `Minimum order is ${batch.minOrderKg} kg`;
    else if (q > Number(batch.availableKg)) e.quantityKg = `Only ${batch.availableKg} kg available`;
    if (!form.buyerPhone.trim()) e.buyerPhone = 'Phone number is required';
    else if (!/^01[3-9]\d{8}$/.test(form.buyerPhone.trim())) e.buyerPhone = 'Enter a valid 11-digit BD mobile number';
    if (!form.deliveryDistrict) e.deliveryDistrict = 'Delivery district is required';
    if (!form.deliveryAddress.trim()) e.deliveryAddress = 'Delivery address is required';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const startOrder = () => {
    if (!user) {
      router.push(`/login?redirect=${encodeURIComponent(`/batches/${batch._id}`)}`);
      return;
    }
    if (user.role !== 'user') {
      toast.error('Only buyers can place orders.');
      return;
    }
    if (orderBlockReason) {
      toast.error(orderBlockReason);
      return;
    }
    setShowForm(true);
  };

  const submitOrder = async (ev) => {
    ev.preventDefault();
    if (!validateQty()) return;
    setLoading(true);
    try {
      const res = await apiFetch('/api/orders', {
        method: 'POST',
        body: {
          batchId: batch._id,
          quantityKg: Number(form.quantityKg),
          buyerPhone: form.buyerPhone.trim(),
          deliveryDistrict: form.deliveryDistrict,
          deliveryAddress: form.deliveryAddress.trim(),
        },
      });
      if (!res.gatewayUrl) throw new Error('Payment gateway did not return a URL');
      toast.success('Order created — redirecting to secure payment...');
      window.location.href = res.gatewayUrl;
    } catch (err) {
      toast.error(err.message || 'Could not place your pre-order');
      setLoading(false);
    }
  };

  return (
    <div className="grain py-8 sm:py-12">
      <div className="container-x">
        <Link href="/batches" className="inline-flex items-center gap-1.5 text-sm font-semibold text-forest hover:text-clay">
          <ArrowLeft className="h-4 w-4" /> Back to Harvest Batches
        </Link>

        <div className="mt-6 grid gap-8 lg:grid-cols-[1.05fr_0.95fr]">
          {/* Left: image + story */}
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45 }}>
            <div className="relative overflow-hidden rounded-3xl border border-line bg-paper shadow-card">
              <SmartImage src={batch.image} alt={batch.title} className="h-[300px] w-full sm:h-[420px]" iconClass="h-16 w-16" />
              <div className="absolute left-4 top-4 flex flex-wrap gap-2">
                <span className="badge bg-paper/95 text-forest shadow-sm">{batch.category}</span>
                {isSoldOut && <span className="badge bg-red-600 text-white shadow-sm">Sold Out</span>}
                {!isSoldOut && <StatusBadge status={batch.status} />}
              </div>
            </div>

            <div className="card mt-6 p-6">
              <h2 className="font-display text-2xl font-semibold text-forest">About this harvest</h2>
              <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-muted">
                {batch.description || 'This farmer group has not added a detailed description for this harvest batch yet.'}
              </p>

              <div className="mt-6 grid grid-cols-2 gap-4 border-t border-line pt-5 sm:grid-cols-3">
                {[
                  { icon: MapPin, label: 'District', value: batch.district },
                  { icon: CalendarDays, label: 'Harvest date', value: fmtDate(batch.harvestDate) },
                  { icon: Wheat, label: 'Minimum order', value: `${batch.minOrderKg} kg` },
                  { icon: Truck, label: 'Delivery charge', value: fmtBDT(batch.deliveryCharge) },
                  { icon: PackageCheck, label: 'Total capacity', value: `${Number(batch.totalKg).toLocaleString()} kg` },
                  { icon: Sprout, label: 'Crop', value: batch.cropName },
                ].map((it) => {
                  const Icon = it.icon;
                  return (
                    <div key={it.label}>
                      <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-muted">
                        <Icon className="h-3.5 w-3.5" /> {it.label}
                      </p>
                      <p className="mt-1 text-sm font-bold text-ink">{it.value}</p>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="card mt-6 flex flex-col gap-4 p-6 sm:flex-row sm:items-center">
              <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-forest text-white">
                <Store className="h-6 w-6" />
              </span>
              <div className="flex-1">
                <p className="text-[11px] font-bold uppercase tracking-wider text-clay">Operator / Farmer group</p>
                <h3 className="mt-0.5 font-display text-xl font-semibold text-forest">{batch.farmName}</h3>
                <p className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-xs font-medium text-muted">
                  <span className="inline-flex items-center gap-1"><UserRound className="h-3.5 w-3.5" /> {batch.operatorName}</span>
                  <span className="inline-flex items-center gap-1"><MapPin className="h-3.5 w-3.5" /> {batch.district}, Bangladesh</span>
                </p>
              </div>
              <span className="badge w-fit bg-emerald-100 text-emerald-800"><ShieldCheck className="h-3 w-3" /> Verified group</span>
            </div>
          </motion.div>

          {/* Right: pricing + order */}
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, delay: 0.1 }}>
            <div className="lg:sticky lg:top-24">
              <div className="card p-6 sm:p-7">
                <p className="text-xs font-bold uppercase tracking-wider text-clay">{batch.cropName}</p>
                <h1 className="mt-1.5 font-display text-3xl font-semibold leading-tight text-forest sm:text-4xl">{batch.title}</h1>

                <div className="mt-5 flex items-end gap-2">
                  <span className="font-display text-4xl font-semibold text-forest">{fmtBDT(batch.pricePerKg)}</span>
                  <span className="pb-1.5 text-sm font-semibold text-muted">/ kg</span>
                </div>

                <div className="mt-5 rounded-2xl bg-cream p-4">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-semibold text-ink">Available now</span>
                    <span className="font-bold text-forest">{Number(batch.availableKg).toLocaleString()} kg <span className="font-medium text-muted">of {Number(batch.totalKg).toLocaleString()} kg</span></span>
                  </div>
                  <div className="mt-2.5 h-2.5 w-full overflow-hidden rounded-full bg-sand">
                    <div className={`h-full rounded-full ${soldPct >= 100 ? 'bg-red-500' : 'bg-forest'}`} style={{ width: `${soldPct}%` }} />
                  </div>
                  <div className="mt-1.5 flex justify-between text-[11px] font-semibold text-muted">
                    <span>{soldPct}% reserved</span>
                    <span>Harvest on {fmtDate(batch.harvestDate)}</span>
                  </div>
                </div>

                {orderBlockReason && (
                  <div className="mt-5 flex gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs font-medium text-amber-900">
                    <Info className="mt-0.5 h-4 w-4 shrink-0" /> {orderBlockReason}
                  </div>
                )}

                {!showForm ? (
                  <div className="mt-6">
                    {user && user.role !== 'user' ? (
                      <>
                        <button type="button" disabled className="btn-primary w-full py-3 text-base">Pre-order Now</button>
                        <p className="mt-2 text-center text-xs font-semibold text-muted">Only buyers can place orders.</p>
                      </>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={startOrder}
                          disabled={Boolean(orderBlockReason) && Boolean(user)}
                          className="btn-primary w-full py-3 text-base"
                        >
                          {!user
                            ? 'Login to Pre-order Now'
                            : isSoldOut
                              ? 'Sold Out'
                              : notOpen
                                ? 'Not Available'
                                : harvestPassed
                                  ? 'Orders Closed'
                                  : 'Pre-order Now'}
                        </button>
                        <p className="mt-3 text-center text-xs text-muted">
                          {!user
                            ? 'You will be sent to login and brought back to this batch.'
                            : canOrderText(user, orderBlockReason)}
                        </p>
                      </>
                    )}
                  </div>
                ) : (
                  <form onSubmit={submitOrder} className="mt-6 space-y-4 border-t border-line pt-5" noValidate>
                    <h3 className="font-display text-xl font-semibold text-forest">Pre-order details</h3>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label className="label">Name</label>
                        <input className="input" value={user?.name || ''} readOnly disabled />
                      </div>
                      <div>
                        <label className="label">Email</label>
                        <input className="input" value={user?.email || ''} readOnly disabled />
                      </div>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label className="label" htmlFor="buyerPhone">Phone</label>
                        <input
                          id="buyerPhone"
                          className={`input ${errors.buyerPhone ? 'border-red-400' : ''}`}
                          placeholder="01XXXXXXXXX"
                          value={form.buyerPhone}
                          onChange={(e) => setForm({ ...form, buyerPhone: e.target.value })}
                        />
                        {errors.buyerPhone && <p className="mt-1 text-xs font-medium text-red-600">{errors.buyerPhone}</p>}
                      </div>
                      <div>
                        <label className="label" htmlFor="deliveryDistrict">Delivery District</label>
                        <select
                          id="deliveryDistrict"
                          className={`input ${errors.deliveryDistrict ? 'border-red-400' : ''}`}
                          value={form.deliveryDistrict}
                          onChange={(e) => setForm({ ...form, deliveryDistrict: e.target.value })}
                        >
                          <option value="">Select district</option>
                          {DISTRICTS.map((d) => <option key={d} value={d}>{d}</option>)}
                        </select>
                        {errors.deliveryDistrict && <p className="mt-1 text-xs font-medium text-red-600">{errors.deliveryDistrict}</p>}
                      </div>
                    </div>

                    <div>
                      <label className="label" htmlFor="deliveryAddress">Delivery Address</label>
                      <textarea
                        id="deliveryAddress"
                        rows={2}
                        className={`input resize-none ${errors.deliveryAddress ? 'border-red-400' : ''}`}
                        placeholder="House, road, area, city"
                        value={form.deliveryAddress}
                        onChange={(e) => setForm({ ...form, deliveryAddress: e.target.value })}
                      />
                      {errors.deliveryAddress && <p className="mt-1 text-xs font-medium text-red-600">{errors.deliveryAddress}</p>}
                    </div>

                    <div>
                      <label className="label" htmlFor="quantityKg">Quantity (kg)</label>
                      <input
                        id="quantityKg"
                        type="number"
                        min={batch.minOrderKg}
                        max={batch.availableKg}
                        step="1"
                        className={`input ${errors.quantityKg ? 'border-red-400' : ''}`}
                        placeholder={`Min ${batch.minOrderKg} kg — max ${batch.availableKg} kg`}
                        value={form.quantityKg}
                        onChange={(e) => setForm({ ...form, quantityKg: e.target.value })}
                      />
                      {errors.quantityKg && <p className="mt-1 text-xs font-medium text-red-600">{errors.quantityKg}</p>}
                    </div>

                    <div className="rounded-2xl bg-forest p-4 text-white">
                      <div className="space-y-1.5 text-sm">
                        <div className="flex justify-between text-white/75">
                          <span>{qtyNum > 0 ? `${qtyNum} kg` : '0 kg'} × {fmtBDT(batch.pricePerKg)}</span>
                          <span>{fmtBDT(lineTotal)}</span>
                        </div>
                        <div className="flex justify-between text-white/75">
                          <span>Delivery charge</span>
                          <span>{fmtBDT(batch.deliveryCharge)}</span>
                        </div>
                        <div className="mt-2 flex justify-between border-t border-white/15 pt-2.5 text-base font-bold">
                          <span>Total payable</span>
                          <span className="text-clay-light">{fmtBDT(grandTotal)}</span>
                        </div>
                      </div>
                    </div>

                    <button type="submit" disabled={loading} className="btn-clay w-full py-3 text-base">
                      {loading ? <Spinner className="h-4 w-4" /> : <CreditCard className="h-4 w-4" />}
                      {loading ? 'Creating order...' : 'Pay Securely with Stripe'}
                    </button>
                    <button type="button" onClick={() => setShowForm(false)} disabled={loading} className="btn-ghost w-full text-sm">
                      Cancel
                    </button>
                    <p className="flex items-start gap-1.5 text-[11px] leading-snug text-muted">
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-forest" />
                      Total is recalculated securely on the server. Your kg is reserved only after payment is validated.
                    </p>
                  </form>
                )}
              </div>

              <div className="card mt-4 p-5">
                <p className="flex items-center gap-2 text-sm font-bold text-forest"><ShieldCheck className="h-4 w-4" /> Buyer protection</p>
                <p className="mt-2 text-xs leading-relaxed text-muted">
                  If this harvest sells out before your payment is validated, your order is marked refund pending and you will not lose your money. Payments are validated with Stripe before any kg is released.
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

const canOrderText = (user, reason) => {
  if (reason) return 'Pre-ordering is currently unavailable for this batch.';
  if (!user) return '';
  return 'No payment is taken until you complete Stripe checkout.';
};
