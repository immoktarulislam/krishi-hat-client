'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { CalendarDays, MapPin, Wheat } from 'lucide-react';
import { SmartImage } from './SmartImage';
import { fmtBDT, fmtDate, soldOut } from '@/lib/utils';

export const BatchCard = ({ batch, index = 0 }) => {
  const isSoldOut = soldOut(batch);
  return (
    <motion.article
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.45, delay: Math.min(index * 0.06, 0.3) }}
      whileHover={{ y: -5 }}
      className="group flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-paper shadow-card transition hover:shadow-soft"
    >
      <div className="relative h-48 w-full overflow-hidden bg-sand">
        <SmartImage
          src={batch.image}
          alt={batch.title}
          className="h-full w-full transition duration-500 group-hover:scale-105"
        />
        <div className="absolute left-3 top-3 flex gap-2">
          <span className="badge bg-paper/95 text-forest shadow-sm">{batch.category}</span>
          {isSoldOut && <span className="badge bg-red-600 text-white shadow-sm">Sold Out</span>}
        </div>
        <div className="absolute bottom-3 right-3 rounded-full bg-forest/95 px-3 py-1 text-xs font-bold text-white shadow">
          {fmtBDT(batch.pricePerKg)}/kg
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <p className="text-[11px] font-bold uppercase tracking-wider text-clay">{batch.cropName}</p>
        <h3 className="mt-1 line-clamp-2 font-display text-xl font-semibold leading-snug text-forest">{batch.title}</h3>

        <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-xs font-medium text-muted">
          <span className="inline-flex items-center gap-1"><MapPin className="h-3.5 w-3.5" /> {batch.district}</span>
          <span className="inline-flex items-center gap-1"><CalendarDays className="h-3.5 w-3.5" /> {fmtDate(batch.harvestDate)}</span>
        </div>

        <div className="mt-4 flex items-center justify-between rounded-xl bg-cream px-3 py-2 text-xs">
          <span className="inline-flex items-center gap-1 text-muted"><Wheat className="h-3.5 w-3.5" /> Available</span>
          <span className="font-bold text-forest">{Number(batch.availableKg).toLocaleString()} / {Number(batch.totalKg).toLocaleString()} kg</span>
        </div>

        <p className="mt-3 truncate text-xs font-semibold text-muted">{batch.farmName}</p>

        <div className="mt-auto pt-4">
          <Link
            href={`/batches/${batch._id}`}
            className={`w-full ${isSoldOut ? 'btn-outline' : 'btn-primary'}`}
          >
            {isSoldOut ? 'View Details' : 'View Details'}
          </Link>
        </div>
      </div>
    </motion.article>
  );
};
