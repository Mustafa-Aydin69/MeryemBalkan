import type { Metadata } from 'next';
import { noIndex } from '@/app/lib/seo';

export const metadata: Metadata = { title: 'Siparişlerim', ...noIndex };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
