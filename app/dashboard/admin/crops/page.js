'use client';

import { useCallback, useEffect, useState } from 'react';
import { Pencil, Plus, Power, Sprout, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { SmartImage } from '@/components/SmartImage';
import { ConfirmModal, EmptyState, Modal, PageHeader, PageLoader, Spinner } from '@/components/ui';
import { apiFetch } from '@/lib/api';
import { CATEGORIES } from '@/lib/constants';

const EMPTY = { name: '', category: 'Fruit', image: '', season: '', description: '', isActive: true };

export default function AdminCropsPage() {
  const [crops, setCrops] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    try {
      const d = await apiFetch('/api/crops/admin/all');
      setCrops(d || []);
    } catch (err) {
      toast.error(err.message || 'Could not load crops');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const openAdd = () => {
    setEditing(null);
    setForm(EMPTY);
    setErrors({});
    setModalOpen(true);
  };

  const openEdit = (crop) => {
    setEditing(crop);
    setForm({
      name: crop.name,
      category: crop.category,
      image: crop.image || '',
      season: crop.season || '',
      description: crop.description || '',
      isActive: crop.isActive !== false,
    });
    setErrors({});
    setModalOpen(true);
  };

  const save = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!form.name.trim()) errs.name = 'Crop name is required';
    if (!CATEGORIES.includes(form.category)) errs.category = 'Select a category';
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setSaving(true);
    try {
      if (editing) {
        await apiFetch(`/api/crops/${editing._id}`, { method: 'PATCH', body: form });
        toast.success('Crop updated');
      } else {
        await apiFetch('/api/crops', { method: 'POST', body: form });
        toast.success('Crop added');
      }
      setModalOpen(false);
      await load();
    } catch (err) {
      toast.error(err.message || 'Could not save crop');
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (crop) => {
    try {
      await apiFetch(`/api/crops/${crop._id}`, { method: 'PATCH', body: { isActive: !crop.isActive } });
      toast.success(crop.isActive ? 'Crop deactivated' : 'Crop activated');
      await load();
    } catch (err) {
      toast.error(err.message || 'Could not update crop');
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await apiFetch(`/api/crops/${deleteTarget._id}`, { method: 'DELETE' });
      toast.success('Crop deleted');
      setDeleteTarget(null);
      await load();
    } catch (err) {
      toast.error(err.message || 'Could not delete crop');
    } finally {
      setDeleting(false);
    }
  };

  if (loading) return <PageLoader label="Loading crops..." />;

  return (
    <div>
      <PageHeader
        title="Manage Crops"
        subtitle="Master list of crops that harvest batches are created from."
        action={<button type="button" onClick={openAdd} className="btn-primary"><Plus className="h-4 w-4" /> Add Crop</button>}
      />

      {crops.length === 0 ? (
        <EmptyState icon={Sprout} title="No crops yet" text="Add the first crop so verified operators can create harvest batches." action={<button onClick={openAdd} className="btn-primary">Add Crop</button>} />
      ) : (
        <div className="table-wrap">
          <table className="w-full">
            <thead className="border-b border-line bg-cream/60">
              <tr>
                <th className="th">Crop</th>
                <th className="th">Category</th>
                <th className="th">Season</th>
                <th className="th">Status</th>
                <th className="th">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {crops.map((c) => (
                <tr key={c._id} className="hover:bg-cream/40">
                  <td className="td">
                    <div className="flex items-center gap-3">
                      <SmartImage src={c.image} alt={c.name} className="h-11 w-11 shrink-0 rounded-xl" iconClass="h-5 w-5" />
                      <div className="max-w-[260px] whitespace-normal">
                        <p className="text-sm font-bold text-ink">{c.name}</p>
                        {c.description && <p className="line-clamp-1 text-xs text-muted">{c.description}</p>}
                      </div>
                    </div>
                  </td>
                  <td className="td"><span className="badge bg-sand text-forest">{c.category}</span></td>
                  <td className="td text-muted">{c.season || '—'}</td>
                  <td className="td">
                    <span className={`badge ${c.isActive ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-700'}`}>
                      {c.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="td">
                    <div className="flex flex-wrap gap-1.5">
                      <button type="button" onClick={() => openEdit(c)} className="btn-outline btn-sm"><Pencil className="h-3.5 w-3.5" /> Edit</button>
                      <button type="button" onClick={() => toggleActive(c)} className="btn-ghost btn-sm border border-line">
                        <Power className="h-3.5 w-3.5" /> {c.isActive ? 'Deactivate' : 'Activate'}
                      </button>
                      <button type="button" onClick={() => setDeleteTarget(c)} className="btn-sm bg-red-50 text-red-600 hover:bg-red-100"><Trash2 className="h-3.5 w-3.5" /> Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal open={modalOpen} onClose={() => !saving && setModalOpen(false)} title={editing ? 'Edit Crop' : 'Add Crop'}>
        <form onSubmit={save} className="space-y-4" noValidate>
          <div>
            <label className="label">Crop Name *</label>
            <input className={`input ${errors.name ? 'border-red-400' : ''}`} placeholder="e.g. Himsagar Mango" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            {errors.name && <p className="mt-1 text-xs font-medium text-red-600">{errors.name}</p>}
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label">Category *</label>
              <select className="input" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Season</label>
              <input className="input" placeholder="e.g. May to July" value={form.season} onChange={(e) => setForm({ ...form, season: e.target.value })} />
            </div>
          </div>
          <div>
            <label className="label">Image URL</label>
            <input className="input" placeholder="https://..." value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} />
          </div>
          <div>
            <label className="label">Description</label>
            <textarea rows={3} className="input resize-none" placeholder="Short description of the crop" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </div>
          <label className="flex items-center gap-2 text-sm font-semibold text-ink">
            <input type="checkbox" className="h-4 w-4 accent-forest" checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} />
            Active (available for new batches)
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} disabled={saving} className="btn-outline">Cancel</button>
            <button type="submit" disabled={saving} className="btn-primary">
              {saving ? <Spinner className="h-4 w-4" /> : null}
              {saving ? 'Saving...' : editing ? 'Save Changes' : 'Add Crop'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        onClose={() => !deleting && setDeleteTarget(null)}
        onConfirm={confirmDelete}
        loading={deleting}
        title="Delete this crop?"
        message={`“${deleteTarget?.name || ''}” will be permanently removed. Crops used by any batch cannot be deleted — deactivate them instead.`}
        confirmLabel="Delete Crop"
      />
    </div>
  );
}
