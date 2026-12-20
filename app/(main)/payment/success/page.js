import { Suspense } from 'react';
import { PageLoader } from '@/components/ui';
import { PaymentSuccess } from './PaymentSuccess';

export default function PaymentSuccessPage() {
  return (
    <Suspense fallback={<PageLoader label="Confirming payment..." />}>
      <PaymentSuccess />
    </Suspense>
  );
}
