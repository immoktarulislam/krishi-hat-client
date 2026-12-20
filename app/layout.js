import './globals.css';
import { Providers } from '@/components/Providers';

export const metadata = {
  title: 'KrishiHaat — Farm-to-Home Harvest Pre-Orders',
  description:
    'Pre-order this season’s harvest straight from verified farmer groups across Bangladesh. Fresh produce, fair prices, secure payments.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
