import { afterEach, describe, expect, it, vi } from 'vitest';

// The cache needs a running Next server; the reads behind it are what is tested here.
vi.mock('next/cache', () => ({ unstable_cache: (read: unknown) => read }));

vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', 'http://supabase.test');
vi.stubEnv('NEXT_PUBLIC_SUPABASE_ANON_KEY', 'anon-key');

// The client keeps the fetch it finds when it is created, so this comes first.
const fetchMock = vi.fn();
vi.stubGlobal('fetch', fetchMock);

const { formatPrice, mediaUrl, getPublishedProducts, getProductPageData } = await import('../app/lib/catalog');

const row = {
  id: 62, title: 'Blush Dream', collection: 'Nisanlik Koleksiyonu', category: 'Nisanlik', year: '2026',
  price: '18000', colors: ['Pudra'], images: ['a b (1).jpeg'], description: 'Blush Dream', features: ['Zarif'], size: ['36-40'],
};

const answer = (body: unknown, status = 200) =>
  Promise.resolve(new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } }));
const requestedUrl = (call: number) => decodeURIComponent(String(fetchMock.mock.calls[call][0])).replace(/\+/g, ' ');

afterEach(() => fetchMock.mockReset());

describe('formatPrice', () => {
  it.each([
    ['18000', '18.000 ₺'],
    ['18.000', '18.000 ₺'],
    [18000, '18.000 ₺'],
    ['sorunuz', 'sorunuz ₺'],
  ])('shows %j as %j', (raw, expected) => {
    expect(formatPrice(raw)).toBe(expected);
  });
});

describe('mediaUrl', () => {
  it('puts the bucket address in front of a file name and leaves full addresses alone', () => {
    expect(mediaUrl('x.jpg')).toBe('https://cdn.meryembalkan.com.tr/urunler/x.jpg');
    expect(mediaUrl('https://example.com/x.jpg')).toBe('https://example.com/x.jpg');
  });
});

describe('getPublishedProducts', () => {
  it('asks only for published products, newest first, and formats them', async () => {
    fetchMock.mockImplementationOnce(() => answer([row]));

    const items = await getPublishedProducts();

    expect(requestedUrl(0)).toContain('status=eq.Yayında');
    expect(requestedUrl(0)).toContain('order=createdDate.desc');
    expect(items).toEqual([{
      id: 62, slug: expect.stringMatching(/^62-blush-dream-/), title: 'Blush Dream', collection: 'Nisanlik Koleksiyonu',
      category: 'Nisanlik', year: '2026', price: '18.000 ₺', priceNum: 18000, colors: ['Pudra'], images: ['a b (1).jpeg'],
    }]);
  });

  it('reads images and colors that are stored as JSON text', async () => {
    fetchMock.mockImplementationOnce(() => answer([{ ...row, images: '["x.jpg"]', colors: '["Mavi"]' }]));
    expect((await getPublishedProducts())[0]).toMatchObject({ images: ['x.jpg'], colors: ['Mavi'] });
  });

  it('marks an unreadable price as unknown', async () => {
    fetchMock.mockImplementationOnce(() => answer([{ ...row, price: 'sorunuz' }]));
    expect((await getPublishedProducts())[0].priceNum).toBeNull();
  });

  it('throws on a database error instead of showing an empty shop', async () => {
    fetchMock.mockImplementation(() => answer({ message: 'down', code: 'XX000' }, 500));
    await expect(getPublishedProducts()).rejects.toThrow('down');
  });
});

describe('getProductPageData', () => {
  it('returns the product with a display price and its related products', async () => {
    fetchMock
      .mockImplementationOnce(() => answer([row]))
      .mockImplementationOnce(() => answer([{ ...row, id: 58, title: 'Mint Aurora ', price: '12000', images: ['m.jpg', 'n.jpg'] }]));

    const data = await getProductPageData('62');

    expect(data?.product).toMatchObject({
      id: 62, price: '18000', priceLabel: '18.000 ₺', priceNum: 18000,
      images: ['https://cdn.meryembalkan.com.tr/urunler/a b (1).jpeg'],
    });
    expect(data?.relatedProducts).toEqual([{
      id: 58, slug: expect.stringMatching(/^58-mint-aurora-/), title: 'Mint Aurora ', collection: 'Nisanlik Koleksiyonu',
      price: '12.000 ₺', images: 'https://cdn.meryembalkan.com.tr/urunler/m.jpg',
    }]);
    expect(requestedUrl(1)).toContain('id=neq.62');
  });

  it('keeps the title exactly as stored, because booked dates are looked up by it', async () => {
    fetchMock
      .mockImplementationOnce(() => answer([{ ...row, title: 'Aurora ' }]))
      .mockImplementationOnce(() => answer([]));
    expect((await getProductPageData('62'))?.product.title).toBe('Aurora ');
  });

  it('fills in the default texts for empty fields', async () => {
    fetchMock
      .mockImplementationOnce(() => answer([{ ...row, description: null, features: [], size: null, colors: [], images: [] }]))
      .mockImplementationOnce(() => answer([]));
    expect((await getProductPageData('62'))?.product).toMatchObject({
      description: 'Size özel tasarlanmış zarif elbise.',
      features: ['Özel tasarım', 'Kaliteli kumaş', 'Profesyonel işçilik'],
      size: ['36', '38', '40', '42'],
      colors: ['Siyah', 'Lacivert'],
      images: ['https://cdn.meryembalkan.com.tr/urunler/1760034813002_Meryem_Balkan_Logo.jpg'],
    });
  });

  it('still shows the product when only its related products cannot be read', async () => {
    fetchMock
      .mockImplementationOnce(() => answer([row]))
      .mockImplementation(() => answer({ message: 'down', code: 'XX000' }, 500));
    const data = await getProductPageData('62');
    expect(data?.product.id).toBe(62);
    expect(data?.relatedProducts).toEqual([]);
  });

  it('returns null for a product that is not published', async () => {
    fetchMock.mockImplementationOnce(() => answer([]));
    expect(await getProductPageData('8')).toBeNull();
  });

  it.each(['abc', '', '9999999999999', '62;drop'])('returns null for the id %j without asking the database', async (id) => {
    expect(await getProductPageData(id)).toBeNull();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('throws on a database error, so that an outage never looks like a removed product', async () => {
    fetchMock.mockImplementation(() => answer({ message: 'down', code: 'XX000' }, 500));
    await expect(getProductPageData('62')).rejects.toThrow('down');
  });
});
