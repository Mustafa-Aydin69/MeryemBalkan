import type { Metadata } from 'next';
import HomeClient from './HomeClient';
import { pageMetadata } from '@/app/lib/seo';

export const metadata: Metadata = pageMetadata({
  title: 'Erzincan Gelinlik ve Abiye Kiralama | Meryem Balkan',
  absoluteTitle: true,
  description:
    "Erzincan'da gelinlik kiralama ve abiye kiralama hizmeti sunan Meryem Balkan Tasarım Atölyesi, özel dikim gelinlik ve nişanlık tasarımlarıyla düğün ve özel günleriniz için zarif ve kişiye özel çözümler sunar.",
  path: '/',
});

export default function HomePage() {
  return <HomeClient />;
}
