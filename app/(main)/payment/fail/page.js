import { Suspense } from 'react';
import { PageLoader } from '@/components/ui';
import { PaymentResult } from '../PaymentResult';

export default function PaymentFailPage() {
  return (
    <Suspense fallback={<PageLoader />}>
      <PaymentResult kind="fail" />
    </Suspense>
  );
}
