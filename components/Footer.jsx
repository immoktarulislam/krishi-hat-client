import Link from 'next/link';
import { Mail, MapPin, Phone } from 'lucide-react';
import { Logo, XIcon } from './Logo';

const categories = ['Fruit', 'Vegetable', 'Rice & Grain', 'Fish', 'Honey & Dairy', 'Spice'];

export const Footer = () => (
  <footer className="mt-20 bg-forest-dark text-white/80">
    <div className="container-x grid gap-10 py-14 md:grid-cols-2 lg:grid-cols-4">
      <div>
        <Logo dark />
        <p className="mt-4 max-w-xs text-sm leading-relaxed text-white/65">
          Pre-order this season&apos;s harvest straight from verified farmer groups across Bangladesh — fresher produce, fairer prices.
        </p>
        <div className="mt-5 flex items-center gap-2">
          {[
            { label: 'X', icon: <XIcon className="h-4 w-4" />, href: 'https://x.com' },
            { label: 'Facebook', icon: <span className="text-sm font-bold">f</span>, href: 'https://facebook.com' },
            { label: 'Instagram', icon: <span className="text-sm font-bold">ig</span>, href: 'https://instagram.com' },
            { label: 'LinkedIn', icon: <span className="text-sm font-bold">in</span>, href: 'https://linkedin.com' },
          ].map((s) => (
            <a
              key={s.label}
              href={s.href}
              target="_blank"
              rel="noreferrer"
              aria-label={s.label}
              className="grid h-9 w-9 place-items-center rounded-full bg-white/10 text-white transition hover:bg-clay"
            >
              {s.icon}
            </a>
          ))}
        </div>
      </div>

      <div>
        <h4 className="font-display text-lg font-semibold text-white">Quick Links</h4>
        <ul className="mt-4 space-y-2.5 text-sm">
          {[
            ['Home', '/'],
            ['Harvest Batches', '/batches'],
            ['AI Assistant', '/ai'],
            ['About / How it Works', '/about'],
            ['Login', '/login'],
            ['Register', '/register'],
          ].map(([label, href]) => (
            <li key={href}>
              <Link href={href} className="transition hover:text-clay-light">{label}</Link>
            </li>
          ))}
        </ul>
      </div>

      <div>
        <h4 className="font-display text-lg font-semibold text-white">Crop Categories</h4>
        <ul className="mt-4 space-y-2.5 text-sm">
          {categories.map((c) => (
            <li key={c}>
              <Link href={`/batches?category=${encodeURIComponent(c)}`} className="transition hover:text-clay-light">
                {c}
              </Link>
            </li>
          ))}
        </ul>
      </div>

      <div>
        <h4 className="font-display text-lg font-semibold text-white">Contact</h4>
        <ul className="mt-4 space-y-3 text-sm">
          <li className="flex gap-2.5">
            <Mail className="mt-0.5 h-4 w-4 shrink-0 text-clay-light" /> hello@krishihaat.com
          </li>
          <li className="flex gap-2.5">
            <Phone className="mt-0.5 h-4 w-4 shrink-0 text-clay-light" /> +880 1700-000000
          </li>
          <li className="flex gap-2.5">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-clay-light" /> Level 4, Green Tower, Dhanmondi, Dhaka 1205, Bangladesh
          </li>
        </ul>
      </div>
    </div>
    <div className="border-t border-white/10">
      <div className="container-x flex flex-col items-center justify-between gap-2 py-5 text-xs text-white/50 sm:flex-row">
        <p>© {new Date().getFullYear()} KrishiHaat. All rights reserved.</p>
        <p>Farm-to-Home Harvest Pre-Order Platform · Bangladesh</p>
      </div>
    </div>
  </footer>
);
