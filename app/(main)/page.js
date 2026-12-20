'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  ArrowRight, CalendarCheck, CreditCard, Leaf, MapPin, PackageCheck, ShieldCheck, ShoppingBasket, Sprout, Truck, Users,
} from 'lucide-react';
import { BatchCard } from '@/components/BatchCard';
import { SmartImage } from '@/components/SmartImage';
import { apiFetch } from '@/lib/api';
import { fmtBDT } from '@/lib/utils';

const STEPS = [
  { icon: ShoppingBasket, title: 'Choose a Harvest', text: 'Browse open harvest batches from verified farmer groups across Bangladesh.' },
  { icon: Leaf, title: 'Pre-order in kg', text: 'Pick the quantity you need, above the farmer’s minimum order.' },
  { icon: CreditCard, title: 'Pay Securely', text: 'Pay in BDT through SSLCommerz. Your kg is reserved once payment is valid.' },
  { icon: Truck, title: 'Get It Delivered', text: 'We dispatch after harvest and deliver fresh produce to your door.' },
];

const TRUST = [
  { icon: ShieldCheck, title: 'Verified farmer groups', text: 'Every operator is reviewed and verified by the KrishiHaat admin team before posting.' },
  { icon: MapPin, title: 'Traceable to the district', text: 'Know exactly where your mangoes, honey or hilsa were grown or collected.' },
  { icon: CalendarCheck, title: 'Harvest-date freshness', text: 'Pre-orders close on harvest day so produce reaches you fresh, not from cold storage.' },
  { icon: Users, title: 'Fairer for everyone', text: 'Cut out 3–4 middlemen. Farmers get paid early, buyers pay a fair price.' },
];

export default function HomePage() {
  const [batches, setBatches] = useState([]);
  const [crops, setCrops] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    Promise.all([
      apiFetch('/api/batches?sort=latest&limit=6&available=true&openNow=true', { auth: false }),
      apiFetch('/api/crops', { auth: false }),
    ])
      .then(([b, c]) => {
        if (!alive) return;
        setBatches(b.batches || []);
        setCrops((c || []).slice(0, 6));
      })
      .catch(() => {})
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, []);

  return (
    <>
      {/* HERO */}
      <section className="grain relative overflow-hidden">
        <div className="container-x grid items-center gap-12 py-14 lg:grid-cols-[1.05fr_0.95fr] lg:py-24">
          <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            <span className="inline-flex items-center gap-2 rounded-full border border-forest/15 bg-paper px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-forest shadow-sm">
              <Sprout className="h-4 w-4 text-clay" /> Farm-to-Home Harvest Pre-Orders
            </span>
            <h1 className="mt-5 font-display text-4xl font-semibold leading-[1.08] text-forest sm:text-5xl lg:text-[64px]">
              Pre-order This Season&apos;s Harvest, <span className="italic text-clay">Straight From the Farmer</span>
            </h1>
            <p className="mt-6 max-w-xl text-base leading-relaxed text-muted sm:text-lg">
              Reserve fresh mangoes, lychees, aromatic rice, wild honey and more before they are picked. Verified farmer groups across Bangladesh, fair prices, secure online payment.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/batches" className="btn-primary px-7 py-3 text-base">
                Browse Harvests <ArrowRight className="h-4 w-4" />
              </Link>
              <Link href="/register" className="btn-outline px-7 py-3 text-base">
                Sell Your Harvest
              </Link>
            </div>
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-semibold text-muted">
              <span className="inline-flex items-center gap-1.5"><ShieldCheck className="h-4 w-4 text-forest" /> Verified farmer groups</span>
              <span className="inline-flex items-center gap-1.5"><CreditCard className="h-4 w-4 text-forest" /> SSLCommerz secure payment</span>
              <span className="inline-flex items-center gap-1.5"><Truck className="h-4 w-4 text-forest" /> Harvest-date dispatch</span>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, delay: 0.15 }}
            className="relative mx-auto w-full max-w-lg"
          >
            <div className="overflow-hidden rounded-[999px_999px_36px_36px] border-[6px] border-paper bg-sand shadow-soft">
              <SmartImage
                src="https://images.unsplash.com/photo-1553279768-865429fa0078?auto=format&fit=crop&w=1000&q=80"
                alt="Fresh mangoes from a Bangladeshi farm"
                className="h-[420px] w-full sm:h-[500px]"
                iconClass="h-16 w-16"
              />
            </div>
            <motion.div
              animate={{ y: [0, -8, 0] }}
              transition={{ repeat: Infinity, duration: 4, ease: 'easeInOut' }}
              className="absolute -left-2 bottom-8 rounded-2xl border border-line bg-paper/95 p-4 shadow-soft backdrop-blur sm:-left-8"
            >
              <p className="text-[10px] font-bold uppercase tracking-wider text-muted">This week&apos;s harvest</p>
              <p className="mt-1 font-display text-2xl font-semibold text-forest">{batches.length || 6} open lots</p>
              <p className="mt-0.5 text-xs font-medium text-muted">Direct from 64 districts</p>
            </motion.div>
            <div className="absolute -right-1 top-10 rotate-3 rounded-2xl bg-forest px-4 py-3 text-white shadow-soft sm:-right-5">
              <p className="text-[10px] font-bold uppercase tracking-wider text-white/60">Pre-order price</p>
              <p className="font-display text-xl font-semibold">from {fmtBDT(32)}/kg</p>
            </div>
          </motion.div>
        </div>
      </section>

      {/* STATS STRIP */}
      <section className="border-y border-line bg-forest text-white">
        <div className="container-x grid grid-cols-2 gap-6 py-8 text-center sm:grid-cols-4">
          {[
            ['64', 'Districts covered'],
            ['100%', 'Verified operators'],
            ['0', 'Middlemen'],
            ['BDT', 'Secure SSLCommerz payments'],
          ].map(([v, l]) => (
            <div key={l}>
              <p className="font-display text-3xl font-semibold text-clay-light">{v}</p>
              <p className="mt-1 text-xs font-semibold uppercase tracking-wider text-white/60">{l}</p>
            </div>
          ))}
        </div>
      </section>

      {/* OPEN HARVESTS */}
      <section className="container-x py-16 sm:py-20">
        <div className="mb-9 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="eyebrow">Fresh &amp; open for pre-order</p>
            <h2 className="section-title mt-2">Open Harvest Batches</h2>
            <p className="mt-2 max-w-xl text-sm text-muted">
              Hand-picked lots from verified farmer groups. Reserve your kg before harvest day.
            </p>
          </div>
          <Link href="/batches" className="btn-outline shrink-0">
            View All Batches <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {loading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="overflow-hidden rounded-2xl border border-line bg-paper">
                <div className="skeleton h-48 rounded-none" />
                <div className="space-y-3 p-5">
                  <div className="skeleton h-3 w-24" />
                  <div className="skeleton h-6 w-4/5" />
                  <div className="skeleton h-3 w-1/2" />
                  <div className="skeleton h-10 w-full rounded-xl" />
                </div>
              </div>
            ))}
          </div>
        ) : batches.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-line bg-paper py-14 text-center">
            <p className="font-display text-xl text-forest">New harvests are being listed soon.</p>
            <Link href="/batches" className="btn-primary mt-4">Browse Batches</Link>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {batches.map((b, i) => (
              <BatchCard key={b._id} batch={b} index={i} />
            ))}
          </div>
        )}
      </section>

      {/* HOW IT WORKS */}
      <section className="bg-paper py-16 sm:py-20">
        <div className="container-x">
          <div className="mx-auto max-w-2xl text-center">
            <p className="eyebrow">Simple &amp; transparent</p>
            <h2 className="section-title mt-2">How KrishiHaat Works</h2>
            <p className="mt-3 text-sm leading-relaxed text-muted">
              Four steps from the farm field to your family table — with your money protected at every step.
            </p>
          </div>
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((s, i) => {
              const Icon = s.icon;
              return (
                <motion.div
                  key={s.title}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.08, duration: 0.45 }}
                  className="relative rounded-2xl border border-line bg-cream p-6"
                >
                  <span className="absolute right-5 top-4 font-display text-4xl font-semibold text-forest/10">0{i + 1}</span>
                  <span className="grid h-12 w-12 place-items-center rounded-2xl bg-forest text-white">
                    <Icon className="h-5 w-5" />
                  </span>
                  <h3 className="mt-4 font-display text-xl font-semibold text-forest">{s.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted">{s.text}</p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* CROPS IN SEASON */}
      <section className="container-x py-16 sm:py-20">
        <div className="mb-9 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="eyebrow">What&apos;s growing now</p>
            <h2 className="section-title mt-2">Crops in Season</h2>
          </div>
          <Link href="/batches" className="btn-outline shrink-0">Explore by Crop <ArrowRight className="h-4 w-4" /></Link>
        </div>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {(crops.length ? crops : Array.from({ length: 6 })).map((c, i) =>
            c ? (
              <Link
                key={c._id}
                href={`/batches?category=${encodeURIComponent(c.category)}`}
                className="group overflow-hidden rounded-2xl border border-line bg-paper shadow-card transition hover:-translate-y-1 hover:shadow-soft"
              >
                <div className="h-28 overflow-hidden bg-sand">
                  <SmartImage src={c.image} alt={c.name} className="h-full w-full transition duration-500 group-hover:scale-105" />
                </div>
                <div className="p-3">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-clay">{c.category}</p>
                  <p className="mt-1 truncate text-sm font-bold text-forest">{c.name}</p>
                  <p className="mt-0.5 truncate text-[11px] text-muted">{c.season}</p>
                </div>
              </Link>
            ) : (
              <div key={i} className="overflow-hidden rounded-2xl border border-line bg-paper">
                <div className="skeleton h-28 rounded-none" />
                <div className="space-y-2 p-3">
                  <div className="skeleton h-3 w-16" />
                  <div className="skeleton h-4 w-24" />
                </div>
              </div>
            )
          )}
        </div>
      </section>

      {/* WHY BUY FROM FARMERS */}
      <section className="bg-paper py-16 sm:py-20">
        <div className="container-x grid items-center gap-12 lg:grid-cols-2">
          <motion.div
            initial={{ opacity: 0, x: -24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="relative"
          >
            <div className="overflow-hidden rounded-3xl border-[6px] border-cream shadow-soft">
              <SmartImage
                src="https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=1000&q=80"
                alt="Fresh produce and spices from Bangladeshi farms"
                className="h-[360px] w-full sm:h-[420px]"
                iconClass="h-16 w-16"
              />
            </div>
            <div className="absolute -bottom-5 right-4 rounded-2xl border border-line bg-paper px-5 py-4 shadow-soft sm:right-8">
              <p className="font-display text-2xl font-semibold text-forest">Fair price. Full trace.</p>
              <p className="mt-1 text-xs text-muted">From the farm group directly to you.</p>
            </div>
          </motion.div>
          <div>
            <p className="eyebrow">Why buy from farmers</p>
            <h2 className="section-title mt-2">Better for your table, better for the grower</h2>
            <p className="mt-4 text-sm leading-relaxed text-muted">
              Traditional supply chains pass produce through three or four middlemen. KrishiHaat connects you directly with verified farmer cooperatives — so you know the source, the harvest date and the fair price.
            </p>
            <div className="mt-8 grid gap-5 sm:grid-cols-2">
              {TRUST.map((t) => {
                const Icon = t.icon;
                return (
                  <div key={t.title} className="flex gap-3.5">
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-forest/10 text-forest">
                      <Icon className="h-5 w-5" />
                    </span>
                    <div>
                      <h3 className="text-sm font-bold text-ink">{t.title}</h3>
                      <p className="mt-1 text-xs leading-relaxed text-muted">{t.text}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="container-x py-16 sm:py-20">
        <div className="grain overflow-hidden rounded-3xl bg-forest px-6 py-12 text-center text-white sm:px-12 sm:py-16">
          <PackageCheck className="mx-auto h-10 w-10 text-clay-light" />
          <h2 className="mx-auto mt-4 max-w-2xl font-display text-3xl font-semibold leading-tight sm:text-4xl">
            Are you a farmer group or cooperative?
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-white/70">
            List your upcoming harvest, collect pre-orders before picking, and get paid securely. Join as an operator and reach city buyers directly.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Link href="/register" className="btn-clay px-7 py-3">Register as Operator</Link>
            <Link href="/about" className="btn border border-white/25 text-white hover:bg-white/10 px-7 py-3">Learn More</Link>
          </div>
        </div>
      </section>
    </>
  );
}
