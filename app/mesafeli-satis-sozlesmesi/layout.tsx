import type { Metadata } from 'next';
import { pageMetadata } from '@/app/lib/seo';

export const metadata: Metadata = pageMetadata({
  title: 'Mesafeli Satış Sözleşmesi',
  description: 'Online kiralama siparişleri için mesafeli satış sözleşmesi hükümleri.',
  path: '/mesafeli-satis-sozlesmesi',
});

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
