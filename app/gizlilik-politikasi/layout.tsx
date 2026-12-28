import type { Metadata } from 'next';
import { pageMetadata } from '@/app/lib/seo';

export const metadata: Metadata = pageMetadata({
  title: 'Gizlilik Politikası',
  description: 'Meryem Balkan sitesinde hangi bilgilerin toplandığı, nasıl kullanıldığı ve nasıl korunduğu.',
  path: '/gizlilik-politikasi',
});

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
