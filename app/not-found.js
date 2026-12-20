import Link from 'next/link';
import { Home, Sprout } from 'lucide-react';

export default function NotFound() {
  return (
    <main className="grain flex min-h-screen flex-col items-center justify-center bg-cream px-4 py-16 text-center">
      <div className="relative">
        <div className="mx-auto grid h-32 w-32 place-items-center rounded-full bg-sand">
          <Sprout className="h-16 w-16 text-forest" />
        </div>
        <span className="absolute -right-3 -top-1 rounded-full bg-clay px-3 py-1 font-display text-xl font-bold text-white shadow">
          404
        </span>
      </div>
      <p className="mt-6 eyebrow">Harvest not found</p>
      <h1 className="mt-2 font-display text-4xl font-semibold text-forest sm:text-5xl">
        This field is still empty
      </h1>
      <p className="mt-4 max-w-md text-sm leading-relaxed text-muted">
        The page you are looking for may have been harvested, moved, or never planted. Let&apos;s get you back to fresh harvests.
      </p>
      <Link href="/" className="btn-primary mt-8">
        <Home className="h-4 w-4" /> Back to Home
      </Link>
    </main>
  );
}
