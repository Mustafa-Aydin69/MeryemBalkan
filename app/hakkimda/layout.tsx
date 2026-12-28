import type { Metadata } from 'next';
import { pageMetadata } from '@/app/lib/seo';

export const metadata: Metadata = pageMetadata({
  title: 'Hakkımda',
  description: "Meryem Balkan'ın moda tasarımı yolculuğu, Erzincan'daki tasarım atölyesi ve çalışma anlayışı.",
  path: '/hakkimda',
});

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
