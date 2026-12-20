'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { Eye, Pencil, PlusCircle, Trash2, Truck, XCircle, CheckCircle2 } from 'lucide-react';
import { toast } from 'sonner';
import { SmartImage } from '@/components/SmartImage';
import { StatusBadge } from '@/components/StatusBadge';
import { BatchForm } from '@/components/BatchForm';
import { ConfirmModal, EmptyState, Modal, PageHeader, PageLoader, Spinner } from '@/components/ui';
import { apiFetch } from '@/lib/api';
import { fmtBDT, fmtDate } from '@/lib/utils';

export default function MyBatchesPage() {
  const [batches, setBatches] = useState([]);
  const [crops, setCrops] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editBatch, setEditBatch] = useState(null);
  const [savingEdit, setSavingEdit] = useState(false);
  const [confirm, setConfirm] = useState(null); // { type: 'delete'|'cancel', batch }
  const [actionLoading, setActionLoading] = useState(false);

  const load = useCallback(async () => {
    try {
      const [b, c] = await Promise.all([apiFetch('/api/operator/batches'), apiFetch('/api/crops', { auth: false })]);
      setBatches(b || []);
      setCrops(c || []);
    } catch (err) {
      toast.error(err.message || 'Could not load your batches');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const changeStatus = async (batch, status) => {
    try {
      await apiFetch(`/api/batches/${batch._id}/status`, { method: 'PATCH', body: { status } });
      toast.success(status === 'dispatched' ? 'Batch marked as dispatched. Orders updated.' : 'Batch marked as delivered. Orders updated.');
      await load();
    } catch (err) {
      toast.error(err.message || 'Could not update status');
    }
  };

  const submitEdit = async (payload) => {
    setSavingEdit(true);
    try {
      await apiFetch(`/api/batches/${editBatch._id}`, { method: 'PATCH', body: payload });
      toast.success('Batch updated successfully');
      setEditBatch(null);
      await load();
    } catch (err) {
      toast.error(err.message || 'Could not update batch');
    } finally {
      setSavingEdit(false);
    }
  };

  const runConfirm = async () => {
    if (!confirm) return;
    setActionLoading(true);
    try {
      if (confirm.type === 'delete') {
        await apiFetch(`/api/batches/${confirm.batch._id}`, { method: 'DELETE' });
        toast.success('Batch deleted');
      } else if (confirm.type === 'cancel') {
        await apiFetch(`/api/batches/${confirm.batch._id}/status`, { method: 'PATCH', body: { status: 'cancelled' } });
        toast.success('Batch cancelled. Paid orders are now Refund Pending.');
      }
      setConfirm(null);
      await load();
    } catch (err) {
      toast.error(err.message || 'Action failed');
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) return <PageLoader label="Loading your batches..." />;

  return (
    <div>
      <PageHeader
        title="My Batches"
        subtitle="Edit open batches, update delivery status, view buyers or cancel a failed harvest."
        action={<Link href="/dashboard/operator/add-batch" className="btn-primary"><PlusCircle className="h-4 w-4" /> Add Batch</Link>}
      />

      {batches.length === 0 ? (
        <EmptyState
          title="No batches yet"
          text="Create your first harvest batch so buyers can start pre-ordering."
          action={<Link href="/dashboard/operator/add-batch" className="btn-primary">Add Batch</Link>}
        />
      ) : (
        <div className="table-wrap">
          <table className="w-full">
            <thead className="border-b border-line bg-cream/60">
              <tr>
                <th className="th">Batch</th>
                <th className="th">Harvest Date</th>
                <th className="th">Sold / Total</th>
                <th className="th">Price / Kg</th>
                <th className="th">Status</th>
                <th className="th">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {batches.map((b) => {
                const sold = Number(b.totalKg) - Number(b.availableKg);
                const pct = Math.min(100, Math.round((sold / Number(b.totalKg)) * 100) || 0);
                return (
                  <tr key={b._id} className="align-top hover:bg-cream/40">
                    <td className="td">
                      <div className="flex items-center gap-3">
                        <SmartImage src={b.image} alt={b.title} className="h-12 w-12 shrink-0 rounded-xl" iconClass="h-5 w-5" />
                        <div className="max-w-[230px] whitespace-normal">
                          <p className="text-sm font-bold leading-snug text-ink">{b.title}</p>
                          <p className="mt-0.5 text-xs text-muted">{b.cropName} · {b.district}</p>
                        </div>
                      </div>
                    </td>
                    <td className="td text-muted">{fmtDate(b.harvestDate)}</td>
                    <td className="td">
                      <p className="text-xs font-bold text-ink">{sold} / {Number(b.totalKg)} kg</p>
                      <div className="mt-1.5 h-1.5 w-24 overflow-hidden rounded-full bg-sand">
                        <div className={`h-full rounded-full ${pct >= 100 ? 'bg-red-500' : 'bg-forest'}`} style={{ width: `${pct}%` }} />
                      </div>
                    </td>
                    <td className="td font-bold text-forest">{fmtBDT(b.pricePerKg)}</td>
                    <td className="td"><StatusBadge status={b.status} /></td>
                    <td className="td">
                      <div className="flex flex-wrap gap-1.5">
                        <Link href={`/dashboard/operator/my-batches/${b._id}`} className="btn-outline btn-sm">
                          <Eye className="h-3.5 w-3.5" /> View Orders
                        </Link>
                        {b.status === 'open' && (
                          <>
                            <button type="button" onClick={() => setEditBatch(b)} className="btn-ghost btn-sm border border-line">
                              <Pencil className="h-3.5 w-3.5" /> Edit
                            </button>
                            <button type="button" onClick={() => changeStatus(b, 'dispatched')} className="btn-primary btn-sm">
                              <Truck className="h-3.5 w-3.5" /> Mark Dispatched
                            </button>
                            <button type="button" onClick={() => setConfirm({ type: 'cancel', batch: b })} className="btn-sm bg-amber-100 text-amber-800 hover:bg-amber-200">
                              <XCircle className="h-3.5 w-3.5" /> Cancel Batch
                            </button>
                          </>
                        )}
                        {b.status === 'dispatched' && (
                          <button type="button" onClick={() => changeStatus(b, 'delivered')} className="btn-primary btn-sm">
                            <CheckCircle2 className="h-3.5 w-3.5" /> Mark Delivered
                          </button>
                        )}
                        <button type="button" onClick={() => setConfirm({ type: 'delete', batch: b })} className="btn-sm bg-red-50 text-red-600 hover:bg-red-100">
                          <Trash2 className="h-3.5 w-3.5" /> Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <Modal open={Boolean(editBatch)} onClose={() => !savingEdit && setEditBatch(null)} title="Edit Harvest Batch" maxWidth="max-w-2xl">
        {editBatch && (
          <BatchForm
            key={editBatch._id}
            initial={editBatch}
            crops={crops}
            onSubmit={submitEdit}
            loading={savingEdit}
            submitLabel="Save Changes"
          />
        )}
      </Modal>

      <ConfirmModal
        open={Boolean(confirm)}
        onClose={() => !actionLoading && setConfirm(null)}
        onConfirm={runConfirm}
        loading={actionLoading}
        danger={confirm?.type === 'delete'}
        title={confirm?.type === 'delete' ? 'Delete this batch?' : 'Cancel this harvest batch?'}
        message={
          confirm?.type === 'delete'
            ? 'This permanently removes the batch. Batches with confirmed paid orders cannot be deleted.'
            : 'The batch will be cancelled and removed from the marketplace. All its confirmed paid orders will become Cancelled with payment status Refund Pending.'
        }
        confirmLabel={confirm?.type === 'delete' ? 'Delete Batch' : 'Yes, Cancel Batch'}
      />
    </div>
  );
}
