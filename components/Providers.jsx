'use client';

import { Toaster } from 'sonner';
import { AuthProvider } from './AuthProvider';

export const Providers = ({ children }) => (
  <AuthProvider>
    {children}
    <Toaster position="top-right" richColors closeButton toastOptions={{ style: { fontFamily: 'inherit' } }} />
  </AuthProvider>
);
