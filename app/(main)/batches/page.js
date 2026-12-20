import { Suspense } from 'react';
import { PageLoader } from '@/components/ui';
import { BatchesClient } from './BatchesClient';

export default function BatchesPage() {
  return (
    <Suspense fallback={<PageLoader label="Loading harvests..." />}>
      <BatchesClient />
    </Suspense>
  );
}
