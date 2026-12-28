// A local stand-in for the Supabase REST API, so that builds and page checks
// never touch the live database. Run: node scripts/fake-supabase.mjs
import { createServer } from 'node:http';

const PORT = 54400;

const product = (id, title, category, price, overrides = {}) => ({
  id,
  title,
  category,
  price,
  collection: `${category} Koleksiyonu`,
  year: '2026',
  description: title,
  features: [],
  size: ['36-40'],
  colors: ['Siyah'],
  images: [`${id}.jpeg`],
  status: 'Yayında',
  createdDate: `2026-01-${String(id % 28 + 1).padStart(2, '0')}`,
  ...overrides,
});

const products = [
  product(62, 'Blush Dream', 'Nisanlik', '18000', {
    features: ['Blush Dream, zarif pudra tonu ve ince ışıltılı işlemeleriyle masalsı bir siluet sunan, romantik ruhlu bir couture tasarımdır. Transparan uzun kol yapısı elbiseye hafiflik kazandırır.'],
    colors: ['Pudra'],
    images: ['a b (1).jpeg', 'a b.jpeg'],
  }),
  product(31, 'Lena After', 'After-Party', '15.000', { colors: ['Krem', 'Gümüş'] }),
  product(7, 'Video Only', 'Abiye', 'sorunuz', {
    description: 'Işıltılı abiye </script><b>kalın</b>',
    images: ['x.mp4'],
  }),
  product(8, 'Hidden', 'Abiye', '9000', { status: 'Yayında Değil' }),
];

const instagramPosts = [1, 2, 3].map((id) => ({ id, image_path: `insta-${id}.webp`, instagram_link: null, sort_order: id }));

let failing = false;

const FILTERS = {
  eq: (actual, expected) => String(actual) === expected,
  neq: (actual, expected) => String(actual) !== expected,
};

function queryProducts(params) {
  let rows = [...products];
  for (const [column, condition] of params) {
    const [, operator, value] = /^(eq|neq)\.(.*)$/.exec(condition) ?? [];
    if (operator) rows = rows.filter((row) => FILTERS[operator](row[column], value));
  }
  if (params.get('order') === 'createdDate.desc') {
    rows.sort((a, b) => b.createdDate.localeCompare(a.createdDate));
  }
  return rows.slice(0, Number(params.get('limit') ?? rows.length));
}

const server = createServer((request, response) => {
  const { pathname, searchParams } = new URL(request.url, `http://127.0.0.1:${PORT}`);
  const reply = (status, body) => {
    response.writeHead(status, { 'content-type': 'application/json' });
    response.end(JSON.stringify(body));
  };

  if (pathname === '/__test/price') {
    products.find((row) => String(row.id) === searchParams.get('id')).price = searchParams.get('price');
    return reply(200, { ok: true });
  }
  if (pathname === '/__test/fail') {
    failing = searchParams.get('on') === '1';
    return reply(200, { failing });
  }
  if (failing) return reply(500, { message: 'simulated outage', code: 'XX000' });
  if (pathname === '/rest/v1/urunler') {
    const rows = queryProducts(searchParams);
    // .single() asks for one object instead of a list.
    if (!request.headers.accept?.includes('vnd.pgrst.object')) return reply(200, rows);
    return rows.length === 1 ? reply(200, rows[0]) : reply(406, { message: 'no rows', code: 'PGRST116' });
  }
  if (pathname === '/rest/v1/instagram_feed') return reply(200, instagramPosts);
  if (pathname.startsWith('/rest/v1/')) return reply(200, []);
  return reply(404, { message: 'unknown path' });
});

server.listen(PORT, '127.0.0.1', () => console.log(`fake supabase on http://127.0.0.1:${PORT}`));
