import type { Metadata } from 'next';
import { pageMetadata } from '@/app/lib/seo';

export const metadata: Metadata = pageMetadata({
  title: 'Teslimat ve İade Politikası',
  description: 'Kiralık elbiselerin teslimat, kargo, iade ve iptal koşulları.',
  path: '/teslimat-ve-iade-politikasi',
});

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
