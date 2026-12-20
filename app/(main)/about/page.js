import Link from 'next/link';
import { ArrowRight, CalendarCheck, CreditCard, Handshake, Leaf, SearchCheck, ShieldCheck, Sprout, Truck, Users } from 'lucide-react';

const STEPS = [
  { icon: SearchCheck, title: 'Choose a Harvest', text: 'Browse open harvest batches listed by verified farmer groups.' },
  { icon: Leaf, title: 'Pre-order in kg', text: 'Select the quantity you want above the minimum order and see your total instantly.' },
  { icon: CreditCard, title: 'Pay Securely', text: 'Complete payment in BDT with Stripe. Your kg is reserved once payment is validated.' },
  { icon: Truck, title: 'Get It Delivered', text: 'Once harvested, the operator dispatches your lot and it reaches your door fresh.' },
];

export default function AboutPage() {
  return (
    <>
      <section className="grain py-14 sm:py-20">
        <div className="container-x grid items-center gap-12 lg:grid-cols-2">
          <div>
            <p className="eyebrow">About KrishiHaat</p>
            <h1 className="mt-3 font-display text-4xl font-semibold leading-tight text-forest sm:text-5xl">
              A shorter, fairer path from the harvest field to your home.
            </h1>
            <p className="mt-5 text-base leading-relaxed text-muted">
              In Bangladesh, mangoes, lychees, aromatic rice, honey and river fish pass through three to four middlemen before reaching a city buyer. Farmers receive a low price, and buyers pay more for produce they cannot trace.
            </p>
            <p className="mt-3 text-base leading-relaxed text-muted">
              KrishiHaat replaces that chain with pre-orders. Farmer groups list their upcoming harvest, city buyers reserve their kg before picking, and payment is protected end-to-end. Farmers know demand early and get paid before harvest — buyers get fresh, traceable produce at a fair price.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="/batches" className="btn-primary px-6">Browse Harvests <ArrowRight className="h-4 w-4" /></Link>
              <Link href="/register" className="btn-outline px-6">Join as Operator</Link>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {[
              { icon: Users, value: '3 roles', label: 'Buyer, Operator, Admin' },
              { icon: Sprout, value: '8+ crops', label: 'Seasonal Bangladeshi produce' },
              { icon: ShieldCheck, value: 'Verified', label: 'Admin-approved operator groups' },
              { icon: Handshake, value: 'Pre-order', label: 'Paid before harvest' },
            ].map((s) => {
              const Icon = s.icon;
              return (
                <div key={s.label} className="card p-5">
                  <span className="grid h-10 w-10 place-items-center rounded-xl bg-forest/10 text-forest"><Icon className="h-5 w-5" /></span>
                  <p className="mt-4 font-display text-2xl font-semibold text-forest">{s.value}</p>
                  <p className="mt-1 text-xs font-medium text-muted">{s.label}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="bg-paper py-16">
        <div className="container-x">
          <div className="mx-auto max-w-2xl text-center">
            <p className="eyebrow">How it works</p>
            <h2 className="section-title mt-2">From pre-order to doorstep in four clear steps</h2>
          </div>
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((s, i) => {
              const Icon = s.icon;
              return (
                <div key={s.title} className="rounded-2xl border border-line bg-cream p-6">
                  <div className="flex items-center gap-3">
                    <span className="grid h-11 w-11 place-items-center rounded-2xl bg-forest text-white"><Icon className="h-5 w-5" /></span>
                    <span className="font-display text-2xl font-semibold text-forest/20">0{i + 1}</span>
                  </div>
                  <h3 className="mt-4 font-display text-xl font-semibold text-forest">{s.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted">{s.text}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="container-x py-16">
        <div className="mx-auto max-w-2xl text-center">
          <p className="eyebrow">Everyone has a role</p>
          <h2 className="section-title mt-2">Built for buyers, farmer groups and admins</h2>
        </div>
        <div className="mt-10 grid gap-6 lg:grid-cols-3">
          {[
            { title: 'User (Buyer)', icon: Users, points: ['Browse open harvests with live availability', 'Pre-order in kg with transparent pricing', 'Pay securely via Stripe', 'Track orders and payment history', 'Chat with the AI Harvest Assistant'] },
            { title: 'Operator (Farmer group)', icon: Sprout, points: ['Must be verified by admin before posting', 'Create harvest batches from active crops', 'See every buyer and delivery detail', 'Update status: open → dispatched → delivered', 'Cancel a failed harvest — paid orders go to refund pending'] },
            { title: 'Admin', icon: ShieldCheck, points: ['Manage the master crop list', 'Verify and manage operators and users', 'Monitor all batches and transactions', 'View platform analytics built from aggregation', 'Keep the marketplace trustworthy'] },
          ].map((r) => {
            const Icon = r.icon;
            return (
              <div key={r.title} className="card flex flex-col p-6">
                <span className="grid h-12 w-12 place-items-center rounded-2xl bg-clay/15 text-clay-dark"><Icon className="h-6 w-6" /></span>
                <h3 className="mt-4 font-display text-2xl font-semibold text-forest">{r.title}</h3>
                <ul className="mt-4 space-y-2.5 text-sm text-muted">
                  {r.points.map((p) => (
                    <li key={p} className="flex gap-2"><span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-clay" />{p}</li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </section>

      <section className="bg-paper py-16">
        <div className="container-x grid gap-8 lg:grid-cols-3">
          {[
            { icon: CalendarCheck, title: 'Freshness by design', text: 'Orders close on harvest date, so what you receive is picked for you — not stored for weeks.' },
            { icon: ShieldCheck, title: 'No overselling', text: 'Available kg is reduced atomically only after a validated payment. If a lot sells out during payment, your order is refunded.' },
            { icon: CreditCard, title: 'Protected payments', text: 'Every transaction is validated with Stripe and recorded in your payment history.' },
          ].map((v) => {
            const Icon = v.icon;
            return (
              <div key={v.title} className="rounded-2xl border border-line bg-cream p-6">
                <Icon className="h-6 w-6 text-clay" />
                <h3 className="mt-4 font-display text-xl font-semibold text-forest">{v.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{v.text}</p>
              </div>
            );
          })}
        </div>
      </section>
    </>
  );
}
