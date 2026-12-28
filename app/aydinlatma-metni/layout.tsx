import type { Metadata } from 'next';
import { pageMetadata } from '@/app/lib/seo';

export const metadata: Metadata = pageMetadata({
  title: 'Aydınlatma Metni',
  description: 'Kişisel verilerinizin hangi amaçla işlendiğine dair KVKK aydınlatma metni.',
  path: '/aydinlatma-metni',
});

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
