import { DASHBOARD_PATH } from './constants';

export const fmtBDT = (n) => `৳ ${Number(n || 0).toLocaleString('en-IN')}`;

export const fmtDate = (d) => {
  if (!d) return '—';
  const date = new Date(d);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
};

export const fmtDateTime = (d) => {
  if (!d) return '—';
  const date = new Date(d);
  return `${fmtDate(d)}, ${date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}`;
};

export const dashboardPath = (role) => DASHBOARD_PATH[role] || '/dashboard/user';

export const daysLeft = (d) => {
  const diff = Math.ceil((new Date(d) - new Date()) / (1000 * 60 * 60 * 24));
  if (diff < 0) return 0;
  return diff;
};

export const STATUS_STYLES = {
  // batch
  open: 'bg-emerald-100 text-emerald-800',
  dispatched: 'bg-sky-100 text-sky-800',
  delivered: 'bg-forest text-white',
  cancelled: 'bg-red-100 text-red-700',
  // order
  pending: 'bg-amber-100 text-amber-800',
  confirmed: 'bg-blue-100 text-blue-800',
  failed: 'bg-red-100 text-red-700',
  // payment
  unpaid: 'bg-amber-100 text-amber-800',
  paid: 'bg-emerald-100 text-emerald-800',
  refund_pending: 'bg-orange-100 text-orange-800',
  VALID: 'bg-emerald-100 text-emerald-800',
  FAILED: 'bg-red-100 text-red-700',
  CANCELLED: 'bg-slate-200 text-slate-700',
};

export const statusLabel = (s) =>
  String(s || '')
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());

export const soldOut = (batch) => Number(batch.availableKg) <= 0;
