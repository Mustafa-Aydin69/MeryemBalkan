import type { Metadata } from 'next';
import { FALLBACK_IMAGE } from '../utils/parseImages';
import type { ProductDetailProduct } from './catalog';

export const SITE_URL = 'https://meryembalkan.com.tr';
const SITE_NAME = 'Meryem Balkan';
const SHARE_IMAGE = '/images/paylasim.jpg';
const MAX_DESCRIPTION = 155;

const CATEGORY_NAMES: Record<string, string> = {
  Abiye: 'Abiye',
  Gelinlik: 'Gelinlik',
  Nisanlik: 'Nişanlık',
  Kinalik: 'Kınalık',
  'After-Party': 'After Party Elbisesi',
};

interface PageMetadataOptions {
  title: string;
  description: string;
  path: string;
  image?: string;
  /** The title already contains the brand, so the layout template must not add it */
  absoluteTitle?: boolean;
}

// Next replaces a parent's openGraph as a whole instead of merging it, so every
// page has to state all of its fields. That is why this lives in one place.
export function pageMetadata({ title, description, path, image = SHARE_IMAGE, absoluteTitle = false }: PageMetadataOptions): Metadata {
  const fullTitle = absoluteTitle ? title : `${title} | ${SITE_NAME}`;
  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: { canonical: path },
    openGraph: {
      title: fullTitle, description, url: path, siteName: SITE_NAME, locale: 'tr_TR', type: 'website', images: [image],
    },
    twitter: { card: 'summary_large_image', title: fullTitle, description, images: [image] },
  };
}

export const noIndex: Metadata = { robots: { index: false, follow: true } };

const productPath = (slug: string) => `/portfolio/${slug}`;
const isVideo = (address: string) => /\.(mp4|webm|mov|avi|mkv)$/i.test(address);
// File names from WhatsApp contain spaces; new URL encodes them exactly once.
const photosOf = (product: ProductDetailProduct) =>
  product.images.filter((image) => !isVideo(image) && !image.endsWith(FALLBACK_IMAGE)).map((image) => new URL(image).href);

const nameOf = (product: ProductDetailProduct) => product.title.trim();

function shorten(text: string): string {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= MAX_DESCRIPTION) return clean;
  const cut = clean.slice(0, MAX_DESCRIPTION);
  return `${cut.slice(0, cut.lastIndexOf(' '))}…`;
}

// In the panel the description often only repeats the name, and the real text is
// the first feature.
function productText(product: ProductDetailProduct): string {
  const { description, features } = product;
  return description.trim() === nameOf(product) ? features[0] ?? description : description;
}

export function productMetadata(product: ProductDetailProduct, slug: string): Metadata {
  return pageMetadata({
    title: `${nameOf(product)} Kiralık ${CATEGORY_NAMES[product.category] ?? 'Elbise'}`,
    description: shorten(productText(product)),
    path: productPath(slug),
    image: photosOf(product)[0],
  });
}

export function productJsonLd(product: ProductDetailProduct, slug: string): object[] {
  const url = SITE_URL + productPath(slug);
  const photos = photosOf(product);
  const crumbs = [['Anasayfa', SITE_URL], ['Elbiseler', `${SITE_URL}/portfolio`], [nameOf(product), url]];
  return [
    {
      '@context': 'https://schema.org',
      '@type': 'Product',
      name: nameOf(product),
      description: productText(product),
      // Without a photo the field is left out: Google would show any other picture as this dress.
      ...(photos.length > 0 && { image: photos }),
      url,
      category: CATEGORY_NAMES[product.category] ?? product.category,
      brand: { '@type': 'Brand', name: SITE_NAME },
      ...(product.priceNum !== null && {
        offers: {
          '@type': 'Offer',
          url,
          price: product.priceNum,
          priceCurrency: 'TRY',
          availability: 'https://schema.org/InStock',
          // Rental, not sale.
          businessFunction: 'http://purl.org/goodrelations/v1#LeaseOut',
        },
      }),
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: crumbs.map(([name, item], index) => ({ '@type': 'ListItem', position: index + 1, name, item })),
    },
  ];
}

// Product texts come from the panel. An unescaped "</script>" in one of them
// would end the script block and turn the rest of it into page markup.
export function jsonLdHtml(data: object): string {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}
