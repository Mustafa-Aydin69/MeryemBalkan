import { beforeEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';

const revalidateTag = vi.hoisted(() => vi.fn());
const verifyAdminToken = vi.hoisted(() => vi.fn());
const database = vi.hoisted(() => ({ failWrites: false }));

vi.mock('next/cache', () => ({ revalidateTag, unstable_cache: (read: unknown) => read }));
vi.mock('@/app/lib/admin-auth', () => ({ verifyAdminToken, enforceAdminRateLimit: async () => null }));
vi.mock('@aws-sdk/client-s3', () => {
  class Command {}
  return { S3Client: class { send = async () => ({}); }, DeleteObjectCommand: Command, DeleteObjectsCommand: Command };
});
vi.mock('@/app/lib/supabaseAdmin', () => ({
  getSupabaseAdmin: () => ({
    from: () => {
      let writing = false;
      const result = () => writing && database.failWrites
        ? { data: null, error: { message: 'write failed' } }
        : { data: { id: 62, images: ['x.jpg'] }, error: null };
      const query: any = { then: (resolve: (value: unknown) => void) => resolve(result()) };
      for (const read of ['select', 'eq', 'in', 'single']) query[read] = () => query;
      for (const write of ['insert', 'update', 'delete']) query[write] = () => { writing = true; return query; };
      return query;
    },
  }),
}));

for (const name of ['R2_ENDPOINT', 'R2_ACCESS_KEY_ID', 'R2_SECRET_ACCESS_KEY', 'NEXT_PUBLIC_R2_BUCKET_NAME']) vi.stubEnv(name, 'test');
vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', 'http://supabase.test');
vi.stubEnv('NEXT_PUBLIC_SUPABASE_ANON_KEY', 'anon-key');

const products = await import('../app/api/admin/urunler/route');
const status = await import('../app/api/admin/urunler/status/route');
const image = await import('../app/api/admin/delete-product-image/route');

const request = (method: string, body?: unknown) =>
  new NextRequest('http://localhost/api/admin?id=62', { method, body: body && JSON.stringify(body) } as never);

const writes: [string, () => Promise<Response>][] = [
  ['adding a product', () => products.POST(request('POST', { title: 'Yeni' }))],
  ['editing a product', () => products.PUT(request('PUT', { id: 62, updates: { price: '19000' } }))],
  ['deleting a product', () => products.DELETE(request('DELETE'))],
  ['changing the publish status', () => status.PATCH(request('PATCH', { urunIds: [62], status: 'Yayında' }))],
  ['deleting a product image', () => image.POST(request('POST', { productId: 62, imagePath: 'x.jpg' }))],
];

beforeEach(() => {
  revalidateTag.mockReset();
  verifyAdminToken.mockReset().mockResolvedValue({ sub: 'admin' });
  database.failWrites = false;
});

describe.each(writes)('%s', (_name, write) => {
  it('refreshes the public pages at once', async () => {
    expect((await write()).status).toBe(200);
    expect(revalidateTag.mock.calls).toEqual([['catalog', { expire: 0 }]]);
  });

  it('leaves the cache alone when the database refuses', async () => {
    database.failWrites = true;
    expect((await write()).status).toBe(500);
    expect(revalidateTag).not.toHaveBeenCalled();
  });

  it('leaves the cache alone without a valid login', async () => {
    verifyAdminToken.mockResolvedValue(null);
    expect((await write()).status).toBe(401);
    expect(revalidateTag).not.toHaveBeenCalled();
  });
});
