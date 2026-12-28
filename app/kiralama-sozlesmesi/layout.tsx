import type { Metadata } from 'next';
import { pageMetadata } from '@/app/lib/seo';

export const metadata: Metadata = pageMetadata({
  title: 'Kiralama Sözleşmesi',
  description: 'Elbise kiralama koşulları, teslim, iade ve kiracının yükümlülükleri.',
  path: '/kiralama-sozlesmesi',
});

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
