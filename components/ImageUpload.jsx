'use client';

import { useRef, useState } from 'react';
import { ImagePlus, Link2, Trash2, Upload } from 'lucide-react';
import { toast } from 'sonner';
import { SmartImage } from './SmartImage';
import { Spinner } from './ui';
import { fileToDataUrl } from '@/lib/image';

export const ImageUpload = ({
  value = '',
  onChange,
  shape = 'rect',
  maxWidth = 900,
  maxHeight = 900,
  hint = 'JPG, PNG or WebP · up to 5 MB',
  className = '',
}) => {
  const inputRef = useRef(null);
  const [busy, setBusy] = useState(false);
  const [dragging, setDragging] = useState(false);

  const handleFile = async (file) => {
    if (!file) return;
    setBusy(true);
    try {
      const dataUrl = await fileToDataUrl(file, { maxWidth, maxHeight });
      onChange(dataUrl);
      toast.success('Image uploaded');
    } catch (err) {
      toast.error(err.message || 'Could not upload image');
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  const onDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    handleFile(e.dataTransfer?.files?.[0]);
  };

  const isCircle = shape === 'circle';
  const frame = isCircle ? 'h-28 w-28 rounded-full' : 'h-44 w-full rounded-2xl';
  const urlValue = value && !value.startsWith('data:') ? value : '';

  return (
    <div className={className}>
      <div
        role="button"
        tabIndex={0}
        onClick={() => !busy && inputRef.current?.click()}
        onKeyDown={(e) => {
          if ((e.key === 'Enter' || e.key === ' ') && !busy) {
            e.preventDefault();
            inputRef.current?.click();
          }
        }}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        className={`relative mx-auto cursor-pointer overflow-hidden border-2 border-dashed transition ${frame} ${
          dragging ? 'border-clay bg-clay/10' : 'border-line bg-cream hover:border-clay/60'
        }`}
        aria-label="Upload image"
      >
        {value ? (
          <SmartImage src={value} alt="Preview" className="h-full w-full" iconClass="h-10 w-10" />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 px-3 text-center text-muted">
            <ImagePlus className={isCircle ? 'h-7 w-7 text-forest/50' : 'h-9 w-9 text-forest/50'} />
            {!isCircle && <span className="text-xs font-semibold">Click or drag an image here</span>}
          </div>
        )}
        {busy && (
          <div className="absolute inset-0 grid place-items-center bg-forest-dark/55 text-white">
            <Spinner className="h-6 w-6" />
          </div>
        )}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="hidden"
        onChange={(e) => handleFile(e.target.files?.[0])}
      />

      <div className={`mt-3 flex flex-wrap gap-2 ${isCircle ? 'justify-center' : ''}`}>
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={busy}
          className={`inline-flex items-center gap-1.5 rounded-full border border-line bg-paper px-3 py-1.5 text-xs font-bold text-forest transition hover:border-clay/50 hover:bg-clay/5 disabled:opacity-60 ${isCircle ? 'w-full justify-center' : ''}`}
        >
          {busy ? <Spinner className="h-3.5 w-3.5" /> : <Upload className="h-3.5 w-3.5" />}
          {value ? 'Change Image' : 'Upload Image'}
        </button>
        {value && (
          <button
            type="button"
            onClick={() => onChange('')}
            disabled={busy}
            className="inline-flex items-center gap-1.5 rounded-full border border-line bg-paper px-3 py-1.5 text-xs font-bold text-red-600 transition hover:border-red-300 hover:bg-red-50 disabled:opacity-60"
          >
            <Trash2 className="h-3.5 w-3.5" /> Remove
          </button>
        )}
      </div>

      <p className={`mt-2 text-[11px] text-muted ${isCircle ? 'text-center' : ''}`}>{hint}</p>

      {!isCircle && (
        <div className="relative mt-3">
          <Link2 className="pointer-events-none absolute left-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted" />
          <input
            className="input py-2 pl-9 text-xs"
            placeholder="Or paste an image URL (optional)"
            value={urlValue}
            onChange={(e) => onChange(e.target.value)}
          />
        </div>
      )}
    </div>
  );
};
