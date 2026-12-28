import type { Metadata } from 'next';
import { pageMetadata } from '@/app/lib/seo';

export const metadata: Metadata = pageMetadata({
  title: 'KVKK',
  description: '6698 sayılı Kişisel Verilerin Korunması Kanunu kapsamındaki haklarınız ve başvuru yolları.',
  path: '/kvkk',
});

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
