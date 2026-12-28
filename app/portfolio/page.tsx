import type { Metadata } from 'next';
import PortfolioClient from './PortfolioClient';
import { getPublishedProducts } from '@/app/lib/catalog';
import { pageMetadata } from '@/app/lib/seo';

export const revalidate = 60;

// "/portfolio?category=..." is the same page with a filter on; the canonical
// address without the parameter keeps Google from counting it six times.
export const metadata: Metadata = pageMetadata({
  title: 'Kiralık Abiye, Gelinlik ve Nişanlık Modelleri',
  description:
    'Meryem Balkan koleksiyonundaki kiralık abiye, gelinlik, nişanlık, kınalık ve after party modellerini fiyatlarıyla inceleyin.',
  path: '/portfolio',
});

export default async function PortfolioPage() {
  return <PortfolioClient products={await getPublishedProducts()} />;
}
