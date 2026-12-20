import { Suspense } from 'react';
import { PageLoader } from '@/components/ui';
import { PaymentResult } from '../PaymentResult';

export default function PaymentCancelPage() {
  return (
    <Suspense fallback={<PageLoader />}>
      <PaymentResult kind="cancel" />
    </Suspense>
  );
}
