import type { Metadata } from 'next';
import { pageMetadata } from '@/app/lib/seo';

export const metadata: Metadata = pageMetadata({
  title: 'İletişim ve Randevu',
  description: 'Meryem Balkan Tasarım Atölyesi adresi, telefonu ve çalışma saatleri. Randevu ve sorularınız için iletişim formu.',
  path: '/iletisim',
});

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
