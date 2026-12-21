'use client';

import { useMemo, useState } from 'react';
import { Sparkles, Wand2 } from 'lucide-react';
import { toast } from 'sonner';
import { Spinner } from './ui';
import { ImageUpload } from './ImageUpload';
import { apiFetch } from '@/lib/api';
import { DISTRICTS } from '@/lib/constants';

const toDateInput = (d) => {
  if (!d) return '';
  const date = new Date(d);
  if (Number.isNaN(date.getTime())) return '';
  return date.toISOString().slice(0, 10);
};

export const BatchForm = ({ initial, crops = [], onSubmit, submitLabel = 'Publish Harvest Batch', loading = false }) => {
  const [form, setForm] = useState({
    cropId: initial?.cropId || '',
    title: initial?.title || '',
    description: initial?.description || '',
    image: initial?.image || '',
    district: initial?.district || '',
    harvestDate: initial ? toDateInput(initial.harvestDate) : '',
    totalKg: initial?.totalKg ?? '',
    pricePerKg: initial?.pricePerKg ?? '',
    minOrderKg: initial?.minOrderKg ?? '',
    deliveryCharge: initial?.deliveryCharge ?? '',
  });
  const [errors, setErrors] = useState({});
  const [aiDescLoading, setAiDescLoading] = useState(false);
  const [aiPriceLoading, setAiPriceLoading] = useState(false);
  const [priceHint, setPriceHint] = useState('');

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));
  const selectedCrop = useMemo(() => crops.find((c) => c._id === form.cropId), [crops, form.cropId]);
  const minDate = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return d.toISOString().slice(0, 10);
  }, []);

  const validate = () => {
    const e = {};
    if (!form.cropId) e.cropId = 'Select a crop';
    if (!form.title.trim()) e.title = 'Title is required';
    if (!form.district) e.district = 'District is required';
    if (!form.harvestDate) e.harvestDate = 'Harvest date is required';
    if (!initial && form.harvestDate && new Date(form.harvestDate) < new Date(new Date().toDateString()))
      e.harvestDate = 'Harvest date must be in the future';
    const total = Number(form.totalKg);
    if (!form.totalKg || !Number.isFinite(total) || total <= 0) e.totalKg = 'Total kg must be a positive number';
    const price = Number(form.pricePerKg);
    if (!form.pricePerKg || !Number.isFinite(price) || price <= 0) e.pricePerKg = 'Price per kg must be positive';
    const min = Number(form.minOrderKg);
    if (!form.minOrderKg || !Number.isInteger(min) || min <= 0) e.minOrderKg = 'Minimum order must be a whole number';
    else if (Number.isFinite(total) && min > total) e.minOrderKg = 'Minimum order cannot exceed total kg';
    const del = Number(form.deliveryCharge);
    if (form.deliveryCharge === '' || !Number.isFinite(del) || del < 0) e.deliveryCharge = 'Delivery charge cannot be negative';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const submit = (ev) => {
    ev.preventDefault();
    if (!validate()) return;
    onSubmit({
      cropId: form.cropId,
      title: form.title.trim(),
      description: form.description.trim(),
      image: (form.image || '').trim(),
      district: form.district,
      harvestDate: new Date(`${form.harvestDate}T12:00:00`).toISOString(),
      totalKg: Number(form.totalKg),
      pricePerKg: Number(form.pricePerKg),
      minOrderKg: Number(form.minOrderKg),
      deliveryCharge: Number(form.deliveryCharge),
    });
  };

  const aiDescribe = async () => {
    if (!selectedCrop) {
      toast.error('Select a crop first');
      return;
    }
    setAiDescLoading(true);
    try {
      const res = await apiFetch('/api/ai/describe', {
        method: 'POST',
        body: {
          crop: selectedCrop.name,
          district: form.district,
          quality: [form.title, form.description].filter(Boolean).join('. '),
          keywords: form.title,
        },
      });
      if (res.description) {
        set('description', res.description);
        toast.success('AI description generated');
      }
    } catch (err) {
      toast.error(err.message || 'AI description failed');
    } finally {
      setAiDescLoading(false);
    }
  };

  const aiPrice = async () => {
    if (!selectedCrop) {
      toast.error('Select a crop first');
      return;
    }
    setAiPriceLoading(true);
    setPriceHint('');
    try {
      const res = await apiFetch('/api/ai/price', {
        method: 'POST',
        body: { crop: selectedCrop.name, district: form.district, season: selectedCrop.season },
      });
      setPriceHint(res.suggestion || '');
      toast.success('AI price suggestion ready');
    } catch (err) {
      toast.error(err.message || 'AI price suggestion failed');
    } finally {
      setAiPriceLoading(false);
    }
  };

  const field = (key) => (e) => set(key, e.target.value);
  const err = (key) => (errors[key] ? <p className="mt-1 text-xs font-medium text-red-600">{errors[key]}</p> : null);

  return (
    <form onSubmit={submit} className="space-y-5" noValidate>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label">Crop *</label>
          <select className={`input ${errors.cropId ? 'border-red-400' : ''}`} value={form.cropId} onChange={field('cropId')}>
            <option value="">Select an active crop</option>
            {crops.map((c) => (
              <option key={c._id} value={c._id}>{c.name} · {c.category}</option>
            ))}
          </select>
          {err('cropId')}
        </div>
        <div>
          <label className="label">District *</label>
          <select className={`input ${errors.district ? 'border-red-400' : ''}`} value={form.district} onChange={field('district')}>
            <option value="">Select district</option>
            {DISTRICTS.map((d) => <option key={d} value={d}>{d}</option>)}
          </select>
          {err('district')}
        </div>
      </div>

      <div>
        <label className="label">Batch Title *</label>
        <input className={`input ${errors.title ? 'border-red-400' : ''}`} placeholder="e.g. Rajshahi Himsagar Mango, early harvest" value={form.title} onChange={field('title')} />
        {err('title')}
      </div>

      <div>
        <div className="mb-1.5 flex items-center justify-between gap-2">
          <label className="label mb-0">Description</label>
          <button type="button" onClick={aiDescribe} disabled={aiDescLoading} className="inline-flex items-center gap-1.5 rounded-full bg-clay/10 px-3 py-1.5 text-xs font-bold text-clay-dark hover:bg-clay/20 disabled:opacity-60">
            {aiDescLoading ? <Spinner className="h-3.5 w-3.5" /> : <Wand2 className="h-3.5 w-3.5" />}
            AI Describe
          </button>
        </div>
        <textarea rows={3} className="input resize-none" placeholder="Tell buyers about the farm, quality and packing..." value={form.description} onChange={field('description')} />
      </div>

      <div>
        <label className="label">Harvest Image</label>
        <ImageUpload
          value={form.image}
          onChange={(v) => set('image', v)}
          shape="rect"
          maxWidth={1000}
          maxHeight={1000}
          hint="Upload a harvest photo (JPG, PNG or WebP · up to 5 MB) or paste an image URL. Leave empty for a placeholder."
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label">Harvest Date *</label>
          <input type="date" min={initial ? undefined : minDate} className={`input ${errors.harvestDate ? 'border-red-400' : ''}`} value={form.harvestDate} onChange={field('harvestDate')} />
          {err('harvestDate')}
        </div>
        <div>
          <label className="label">Total Kg *</label>
          <input type="number" min="1" step="1" className={`input ${errors.totalKg ? 'border-red-400' : ''}`} placeholder="e.g. 2000" value={form.totalKg} onChange={field('totalKg')} />
          {err('totalKg')}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <div className="mb-1.5 flex items-center justify-between gap-2">
            <label className="label mb-0">Price / Kg (BDT) *</label>
            <button type="button" onClick={aiPrice} disabled={aiPriceLoading} className="inline-flex items-center gap-1 rounded-full bg-clay/10 px-2.5 py-1 text-[11px] font-bold text-clay-dark hover:bg-clay/20 disabled:opacity-60">
              {aiPriceLoading ? <Spinner className="h-3 w-3" /> : <Sparkles className="h-3 w-3" />} AI Price
            </button>
          </div>
          <input type="number" min="1" step="0.01" className={`input ${errors.pricePerKg ? 'border-red-400' : ''}`} placeholder="e.g. 120" value={form.pricePerKg} onChange={field('pricePerKg')} />
          {err('pricePerKg')}
        </div>
        <div>
          <label className="label">Minimum Order (kg) *</label>
          <input type="number" min="1" step="1" className={`input ${errors.minOrderKg ? 'border-red-400' : ''}`} placeholder="e.g. 5" value={form.minOrderKg} onChange={field('minOrderKg')} />
          {err('minOrderKg')}
        </div>
        <div>
          <label className="label">Delivery Charge (BDT) *</label>
          <input type="number" min="0" step="1" className={`input ${errors.deliveryCharge ? 'border-red-400' : ''}`} placeholder="e.g. 150" value={form.deliveryCharge} onChange={field('deliveryCharge')} />
          {err('deliveryCharge')}
        </div>
      </div>

      {priceHint && (
        <div className="rounded-xl border border-clay/25 bg-clay/5 p-4 text-sm leading-relaxed text-ink">
          <p className="mb-1 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-clay-dark"><Sparkles className="h-3.5 w-3.5" /> AI price suggestion</p>
          <p className="whitespace-pre-wrap">{priceHint}</p>
        </div>
      )}

      <button type="submit" disabled={loading} className="btn-primary w-full py-3">
        {loading ? <Spinner className="h-4 w-4" /> : null}
        {loading ? 'Saving...' : submitLabel}
      </button>
    </form>
  );
};
