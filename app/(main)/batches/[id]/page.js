import { notFound } from 'next/navigation';
import { API_URL } from '@/lib/constants';
import { BatchDetails } from './BatchDetails';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }) {
  const { id } = await params;
  try {
    const res = await fetch(`${API_URL}/api/batches/${id}`, { cache: 'no-store' });
    if (res.ok) {
      const batch = await res.json();
      return { title: `${batch.title} — KrishiHaat`, description: batch.description };
    }
  } catch {
    /* ignore */
  }
  return { title: 'Harvest Batch — KrishiHaat' };
}

export default async function BatchDetailsPage({ params }) {
  const { id } = await params;
  let res = null;
  try {
    res = await fetch(`${API_URL}/api/batches/${id}`, { cache: 'no-store' });
  } catch {
    res = null;
  }
  if (!res || !res.ok) notFound();
  const batch = await res.json();
  return <BatchDetails batch={batch} />;
}
