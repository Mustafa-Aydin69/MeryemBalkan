import { MetadataRoute } from 'next'
import { getPublishedProducts } from './lib/catalog'
import { SITE_URL as BASE } from './lib/seo'

// 1 saatte bir yeniden üret — yeni ürünler otomatik girer
export const revalidate = 3600

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticUrls: MetadataRoute.Sitemap = [
    // Ana sayfalar
    { url: `${BASE}`, changeFrequency: 'weekly',  priority: 1.0 },
    { url: `${BASE}/portfolio`, changeFrequency: 'weekly',  priority: 0.9 },
    { url: `${BASE}/hakkimda`, changeFrequency: 'monthly', priority: 0.6 },
    { url: `${BASE}/iletisim`, changeFrequency: 'monthly', priority: 0.6 },

    // SEO landing sayfaları
    { url: `${BASE}/erzincan-gelinlik-kiralama`, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${BASE}/erzincan-abiye-kiralama`, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${BASE}/erzincan-nisanlik-kiralama`, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${BASE}/gelinlik-kiralama`, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${BASE}/abiye-kiralama`, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${BASE}/nisanlik-kiralama`, changeFrequency: 'monthly', priority: 0.8 },

    // Yasal/kurumsal sayfalar
    { url: `${BASE}/gizlilik-politikasi`, changeFrequency: 'yearly', priority: 0.3 },
    { url: `${BASE}/kvkk`, changeFrequency: 'yearly', priority: 0.3 },
    { url: `${BASE}/aydinlatma-metni`, changeFrequency: 'yearly', priority: 0.3 },
    { url: `${BASE}/kiralama-sozlesmesi`, changeFrequency: 'yearly', priority: 0.3 },
    { url: `${BASE}/mesafeli-satis-sozlesmesi`, changeFrequency: 'yearly', priority: 0.3 },
    { url: `${BASE}/teslimat-ve-iade-politikasi`, changeFrequency: 'yearly', priority: 0.3 },
  ]

  // Hata yutulmaz: Next son sağlam sitemap'i sunmaya devam eder
  const productUrls: MetadataRoute.Sitemap = (await getPublishedProducts()).map(({ slug }) => ({
    url: `${BASE}/portfolio/${slug}`,
    changeFrequency: 'weekly' as const,
    priority: 0.7,
  }))

  return [...staticUrls, ...productUrls]
}
