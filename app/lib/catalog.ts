// Published products, read on the server. Uses the anon key on purpose: this
// data is public, so there is no reason to bypass row level security for it.
import { createClient } from '@supabase/supabase-js';
import { unstable_cache } from 'next/cache';
import { FALLBACK_IMAGE, parseImages } from '../utils/parseImages';
import { createSlug } from '../utils/slugUtils';
import { parsePrice } from './parsePrice';

// Panel routes expire this tag after every change to a product, with expire: 0
// so that not even the next visitor sees the old price.
export const CATALOG_TAG = 'catalog';
const CACHE_OPTIONS = { revalidate: 60, tags: [CATALOG_TAG] };

const LIST_FIELDS = 'id, title, collection, category, year, price, colors, images';

export interface CatalogItem {
  id: number;
  slug: string;
  title: string;
  collection: string;
  category: string;
  year: string;
  /** Ready to show, for example "18.000 ₺" */
  price: string;
  priceNum: number | null;
  colors: string[];
  /** File names in the bucket */
  images: string[];
}

export interface ProductDetailProduct {
  id: number;
  /** As stored, spaces included: booked dates are looked up by this exact name */
  title: string;
  collection: string;
  category: string;
  year: string;
  /** As stored; this is the value that goes into the cart */
  price: number;
  priceLabel: string;
  priceNum: number | null;
  description: string;
  features: string[];
  size: string[];
  colors: string[];
  /** Full addresses */
  images: string[];
}

export interface RelatedProduct {
  id: number;
  slug: string;
  title: string;
  collection: string;
  price: string;
  images: string;
}

export interface ProductPageData {
  product: ProductDetailProduct;
  relatedProducts: RelatedProduct[];
}

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
);

export function formatPrice(raw: unknown): string {
  const price = parsePrice(raw);
  return `${price === null ? raw : price.toLocaleString('tr-TR')} ₺`;
}

export function mediaUrl(file: string | undefined): string {
  if (file?.startsWith('http')) return file;
  const base = process.env.NEXT_PUBLIC_R2_PUBLIC_BASE_URL || 'https://cdn.meryembalkan.com.tr';
  const bucket = process.env.NEXT_PUBLIC_R2_BUCKET_NAME || 'urunler';
  return `${base.replace(/\/$/, '')}/${bucket.replace(/^\//, '')}/${file || FALLBACK_IMAGE}`;
}

const orDefault = (values: string[] | null | undefined, fallback: string[]) =>
  values && values.length > 0 ? values : fallback;

// A failed read must not look like "no products": the cache would keep an empty
// shop, and removed-looking products would drop out of Google.
function rowsOrThrow({ data, error }: { data: any[] | null; error: { message: string } | null }): any[] {
  if (error) throw new Error(`Catalog read failed: ${error.message}`);
  return data ?? [];
}

function toCatalogItem(row: any): CatalogItem {
  return {
    id: row.id,
    slug: createSlug(row.id, row.title),
    title: row.title,
    collection: row.collection,
    category: row.category,
    year: row.year,
    price: formatPrice(row.price),
    priceNum: parsePrice(row.price),
    colors: parseImages(row.colors),
    images: parseImages(row.images),
  };
}

export const getPublishedProducts = unstable_cache(
  async (): Promise<CatalogItem[]> => {
    const rows = rowsOrThrow(await supabase
      .from('urunler')
      .select(LIST_FIELDS)
      .eq('status', 'Yayında')
      .order('createdDate', { ascending: false }));
    return rows.map(toCatalogItem);
  },
  ['published-products'],
  CACHE_OPTIONS,
);

const readProductPageData = unstable_cache(
  async (id: string): Promise<ProductPageData | null> => {
    const [row] = rowsOrThrow(await supabase
      .from('urunler')
      .select(`${LIST_FIELDS}, description, features, size`)
      .eq('id', id)
      .eq('status', 'Yayında')
      .limit(1));
    if (!row) return null;

    // Only an extra below the product: when it cannot be read, the product must
    // still be shown, so the error is not thrown here.
    const { data: related } = await supabase
      .from('urunler')
      .select('id, title, collection, price, images')
      .eq('category', row.category)
      .eq('status', 'Yayında')
      .neq('id', id)
      .limit(4);

    return {
      product: {
        id: row.id,
        title: row.title,
        collection: row.collection,
        category: row.category,
        year: row.year,
        price: row.price,
        priceLabel: formatPrice(row.price),
        priceNum: parsePrice(row.price),
        description: row.description || 'Size özel tasarlanmış zarif elbise.',
        features: orDefault(row.features, ['Özel tasarım', 'Kaliteli kumaş', 'Profesyonel işçilik']),
        size: orDefault(row.size, ['36', '38', '40', '42']),
        colors: orDefault(row.colors, ['Siyah', 'Lacivert']),
        images: orDefault(row.images?.map(mediaUrl), [mediaUrl(undefined)]),
      },
      relatedProducts: (related ?? []).map((item) => ({
        id: item.id,
        slug: createSlug(item.id, item.title),
        title: item.title,
        collection: item.collection,
        price: formatPrice(item.price),
        images: mediaUrl(item.images?.[0]),
      })),
    };
  },
  ['product-page'],
  CACHE_OPTIONS,
);

/** Null when there is no published product with this id. */
export async function getProductPageData(id: string): Promise<ProductPageData | null> {
  // The id comes from the address bar; anything else would be a database error.
  return /^\d{1,9}$/.test(id) ? readProductPageData(id) : null;
}
