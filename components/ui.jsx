'use client';

import { X, Inbox, Loader2, AlertTriangle } from 'lucide-react';

export const Spinner = ({ className = 'h-5 w-5' }) => <Loader2 className={`animate-spin ${className}`} />;

export const PageLoader = ({ label = 'Loading...' }) => (
  <div className="flex min-h-[50vh] flex-col items-center justify-center gap-3 text-muted">
    <Spinner className="h-8 w-8 text-forest" />
    <p className="text-sm font-medium">{label}</p>
  </div>
);

export const PageHeader = ({ title, subtitle, action }) => (
  <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
    <div>
      <h1 className="font-display text-2xl font-semibold text-forest sm:text-3xl">{title}</h1>
      {subtitle && <p className="mt-1 text-sm text-muted">{subtitle}</p>}
    </div>
    {action}
  </div>
);

export const StatCard = ({ label, value, sub, icon: Icon, accent = 'bg-forest/10 text-forest' }) => (
  <div className="card p-5">
    <div className="flex items-start justify-between gap-3">
      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-muted">{label}</p>
        <p className="mt-2 font-display text-3xl font-semibold text-forest">{value}</p>
        {sub && <p className="mt-1 text-xs font-medium text-muted">{sub}</p>}
      </div>
      {Icon && (
        <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-2xl ${accent}`}>
          <Icon className="h-5 w-5" />
        </span>
      )}
    </div>
  </div>
);

export const EmptyState = ({ title = 'Nothing here yet', text, icon: Icon = Inbox, action }) => (
  <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-line bg-paper/70 px-6 py-14 text-center">
    <span className="grid h-14 w-14 place-items-center rounded-2xl bg-sand text-forest">
      <Icon className="h-6 w-6" />
    </span>
    <h3 className="mt-4 font-display text-xl font-semibold text-forest">{title}</h3>
    {text && <p className="mt-1.5 max-w-sm text-sm text-muted">{text}</p>}
    {action && <div className="mt-5">{action}</div>}
  </div>
);

export const Modal = ({ open, onClose, title, children, maxWidth = 'max-w-lg' }) => {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center bg-forest-dark/50 p-4 backdrop-blur-sm">
      <div className={`relative max-h-[90vh] w-full ${maxWidth} overflow-y-auto rounded-2xl border border-line bg-paper p-6 shadow-soft`}>
        <div className="mb-4 flex items-center justify-between gap-4">
          <h3 className="font-display text-xl font-semibold text-forest">{title}</h3>
          <button
            type="button"
            onClick={onClose}
            className="grid h-8 w-8 place-items-center rounded-full bg-sand text-muted hover:text-forest"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
};

export const ConfirmModal = ({
  open,
  onClose,
  onConfirm,
  title = 'Are you sure?',
  message,
  confirmLabel = 'Confirm',
  danger = true,
  loading = false,
}) => {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[90] flex items-center justify-center bg-forest-dark/50 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-2xl border border-line bg-paper p-6 shadow-soft">
        <div className="flex items-start gap-3">
          <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-2xl ${danger ? 'bg-red-100 text-red-600' : 'bg-amber-100 text-amber-700'}`}>
            <AlertTriangle className="h-5 w-5" />
          </span>
          <div>
            <h3 className="font-display text-xl font-semibold text-forest">{title}</h3>
            {message && <p className="mt-1.5 text-sm leading-relaxed text-muted">{message}</p>}
          </div>
        </div>
        <div className="mt-6 flex justify-end gap-2">
          <button type="button" onClick={onClose} disabled={loading} className="btn-outline">Cancel</button>
          <button type="button" onClick={onConfirm} disabled={loading} className={danger ? 'btn-danger' : 'btn-primary'}>
            {loading ? <Spinner className="h-4 w-4" /> : null}
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
};
