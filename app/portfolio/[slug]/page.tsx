import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import ProductDetail from './ProductDetail';
import { createSlug, parseIdFromSlug } from '../../utils/slugUtils';
import { getProductPageData, getPublishedProducts } from '@/app/lib/catalog';
import { jsonLdHtml, noIndex, productJsonLd, productMetadata } from '@/app/lib/seo';
import { getSupabaseAdmin } from '@/app/lib/supabaseAdmin';

// Müsaitlik tarihleri her istekte taze olsun
export const revalidate = 0;

export async function generateStaticParams() {
  return (await getPublishedProducts()).map(({ slug }) => ({ slug }));
}

// Disabled dates - CACHE YOK, her zaman güncel çekilir
async function getDisabledDates(productTitle: string): Promise<string[]> {
  const supabaseAdmin = getSupabaseAdmin();
  const { data } = await supabaseAdmin
    .from("orders_items")
    .select("event_date")
    .eq("product_name", productTitle)
    .in("status", ["Hazırlanıyor", "Kirada"]);

  if (!data || data.length === 0) return [];

  // event_date'den 7 gün önce ve 7 gün sonrası = toplam 15 gün bloke
  const disabledDates: string[] = [];
  data.forEach(({ event_date: eventDate }) => {
    if (!eventDate) return;
    const event = new Date(eventDate);
    for (let i = -7; i <= 7; i++) {
      const d = new Date(event);
      d.setDate(event.getDate() + i);
      // Local date string kullan (timezone sorunu önlemek için)
      const dateStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      disabledDates.push(dateStr);
    }
  });

  // Tekrarlayan tarihleri kaldır
  return [...new Set(disabledDates)];
}

interface PageProps {
  params: Promise<{
    slug: string;
  }>;
}

async function loadProduct({ params }: PageProps) {
  const { slug } = await params;
  return getProductPageData(parseIdFromSlug(slug));
}

export async function generateMetadata(props: PageProps): Promise<Metadata> {
  const data = await loadProduct(props);
  if (!data) return { title: 'Sayfa bulunamadı', ...noIndex };
  // Built from the product, not from the address: "/portfolio/62-old-name" also
  // opens this page, and Google should count both as one.
  return productMetadata(data.product, createSlug(data.product.id, data.product.title));
}

export default async function ProductPage(props: PageProps) {
  // Ürün bilgileri cache'ten çekilir
  const data = await loadProduct(props);
  if (!data) notFound();
  const { product, relatedProducts } = data;
  
  // Disabled dates HER ZAMAN güncel çekilir (cache yok)
  const disabledDates = await getDisabledDates(product.title);
  
  return (
    <>
      {productJsonLd(product, createSlug(product.id, product.title)).map((block, index) => (
        <script key={index} type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdHtml(block) }} />
      ))}
      <ProductDetail
        product={product}
        relatedProducts={relatedProducts}
        disabledDates={disabledDates}
      />
    </>
  );
}
