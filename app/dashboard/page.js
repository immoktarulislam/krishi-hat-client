'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/components/AuthProvider';
import { PageLoader } from '@/components/ui';
import { dashboardPath } from '@/lib/utils';

export default function DashboardIndex() {
  const { user, loading } = useAuth();
  const router = useRouter();
  useEffect(() => {
    if (!loading && user) router.replace(dashboardPath(user.role));
  }, [loading, user, router]);
  return <PageLoader label="Opening your dashboard..." />;
}
