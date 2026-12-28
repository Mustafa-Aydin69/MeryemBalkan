import { describe, expect, it, vi } from 'vitest';
import type { Metadata } from 'next';
import { FALLBACK_IMAGE } from '../app/utils/parseImages';

vi.mock('next/cache', () => ({ unstable_cache: (read: unknown) => read }));
vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', 'http://supabase.test');
vi.stubEnv('NEXT_PUBLIC_SUPABASE_ANON_KEY', 'anon-key');

const { jsonLdHtml, pageMetadata, productJsonLd, productMetadata } = await import('../app/lib/seo');

const CDN = 'https://cdn.meryembalkan.com.tr/urunler';
const blush = {
  id: 62, title: 'Blush Dream', collection: 'Nisanlik Koleksiyonu', category: 'Nisanlik', year: '2026',
  price: 18000, priceLabel: '18.000 ₺', priceNum: 18000, description: 'Blush Dream',
  features: ['Blush Dream, zarif pudra tonu ve ince ışıltılı işlemeleriyle masalsı bir siluet sunan, romantik ruhlu bir couture tasarımdır. Transparan uzun kol yapısı elbiseye hafiflik kazandırır.'],
  size: ['36-40'], colors: ['Pudra'], images: [`${CDN}/a b (1).jpeg`],
};
const videoOnly = {
  ...blush, id: 7, title: 'Video Only', category: 'Abiye', priceLabel: 'sorunuz ₺', priceNum: null,
  description: 'Işıltılı abiye </script><b>kalın</b>', images: [`${CDN}/x.mp4`],
};
const noImages = { ...blush, images: [`${CDN}/${FALLBACK_IMAGE}`] };
const ogImage = (metadata: Metadata) => ([metadata.openGraph?.images].flat()[0] as string | undefined);

describe('pageMetadata', () => {
  const metadata = pageMetadata({ title: 'Hakkımda', description: 'Metin', path: '/hakkimda' });

  it('points canonical and share data at the page itself', () => {
    expect(metadata.alternates?.canonical).toBe('/hakkimda');
    expect(metadata.openGraph).toMatchObject({ url: '/hakkimda', title: 'Hakkımda | Meryem Balkan', description: 'Metin' });
    expect(metadata.twitter).toMatchObject({ title: 'Hakkımda | Meryem Balkan', description: 'Metin' });
  });

  it('leaves the brand to the layout template unless the title is complete already', () => {
    expect(metadata.title).toBe('Hakkımda');
    const home = pageMetadata({ title: 'Tam Başlık', description: 'Metin', path: '/', absoluteTitle: true });
    expect(home.title).toEqual({ absolute: 'Tam Başlık' });
    expect(home.openGraph?.title).toBe('Tam Başlık');
  });
});

describe('productMetadata', () => {
  const metadata = productMetadata(blush, '62-blush-dream-x');

  it('names the dress and its kind', () => {
    expect(metadata.title).toBe('Blush Dream Kiralık Nişanlık');
    expect(productMetadata({ ...blush, title: 'Aurora ' }, 's').title).toBe('Aurora Kiralık Nişanlık');
    expect(productMetadata({ ...blush, category: 'After-Party' }, 's').title).toBe('Blush Dream Kiralık After Party Elbisesi');
    expect(productMetadata({ ...blush, category: 'Bilinmeyen' }, 's').title).toBe('Blush Dream Kiralık Elbise');
    expect(metadata.alternates?.canonical).toBe('/portfolio/62-blush-dream-x');
  });

  it('uses the real text when the description only repeats the name', () => {
    expect(metadata.description).toMatch(/^Blush Dream, zarif pudra tonu/);
  });

  it('keeps the description short and cuts it between words', () => {
    const description = metadata.description as string;
    expect(description.length).toBeLessThanOrEqual(155);
    expect(description.endsWith('…')).toBe(true);
    expect(blush.features[0].startsWith(`${description.slice(0, -1)} `)).toBe(true);
  });

  it('shares the first photo with a valid address, or the general picture when there is none', () => {
    expect(ogImage(metadata)).toBe(`${CDN}/a%20b%20(1).jpeg`);
    expect(ogImage(productMetadata(videoOnly, 's'))).toBe('/images/paylasim.jpg');
    expect(ogImage(productMetadata(noImages, 's'))).toBe('/images/paylasim.jpg');
  });
});

describe('productJsonLd', () => {
  it('describes a rental offer in lira', () => {
    const [product, breadcrumb] = productJsonLd(blush, '62-x') as any[];
    expect(product).toMatchObject({ '@type': 'Product', name: 'Blush Dream', url: 'https://meryembalkan.com.tr/portfolio/62-x' });
    expect(product.image).toEqual([`${CDN}/a%20b%20(1).jpeg`]);
    expect(product.offers).toMatchObject({
      price: 18000, priceCurrency: 'TRY',
      businessFunction: 'http://purl.org/goodrelations/v1#LeaseOut', availability: 'https://schema.org/InStock',
    });
    expect(breadcrumb['@type']).toBe('BreadcrumbList');
    expect(breadcrumb.itemListElement.map((entry: any) => entry.name)).toEqual(['Anasayfa', 'Elbiseler', 'Blush Dream']);
  });

  it('names no picture when the product has no photo of its own', () => {
    expect(productJsonLd(videoOnly, 's')[0]).not.toHaveProperty('image');
    expect(productJsonLd(noImages, 's')[0]).not.toHaveProperty('image');
  });

  it('makes no offer when the price is unreadable', () => {
    expect((productJsonLd(videoOnly, 's')[0] as any).offers).toBeUndefined();
  });
});

describe('jsonLdHtml', () => {
  it('cannot be closed early by a product text, and still reads back the same', () => {
    const html = jsonLdHtml({ text: videoOnly.description });
    expect(html).not.toContain('</script>');
    expect(JSON.parse(html)).toEqual({ text: videoOnly.description });
  });
});
