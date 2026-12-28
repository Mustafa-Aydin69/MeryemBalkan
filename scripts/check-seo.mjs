// Checks what a reader without JavaScript (Google's first pass, WhatsApp) gets.
// Run: node scripts/check-seo.mjs http://localhost:3100
const SITE = 'https://meryembalkan.com.tr';
const base = (process.argv[2] ?? 'http://localhost:3100').replace(/\/$/, '');

const LANDING = ['gelinlik', 'abiye', 'nisanlik'].flatMap((name) => [`/${name}-kiralama`, `/erzincan-${name}-kiralama`]);
const INFO = ['/hakkimda', '/iletisim', '/gizlilik-politikasi', '/kvkk', '/aydinlatma-metni',
  '/kiralama-sozlesmesi', '/mesafeli-satis-sozlesmesi', '/teslimat-ve-iade-politikasi'];
const PRIVATE = ['/sepet', '/checkout', '/siparisler', '/odeme-sonuc'];
const MISSING = ['/portfolio/99999999-yok', '/boyle-bir-sayfa-yok'];

const ENTITIES = { '&amp;': '&', '&#x27;': "'", '&quot;': '"', '&lt;': '<', '&gt;': '>' };
const decode = (text) => text.replace(/&(amp|#x27|quot|lt|gt);/g, (entity) => ENTITIES[entity]);

async function load(path) {
  const response = await fetch(base + path, { signal: AbortSignal.timeout(30_000) });
  return { path, status: response.status, html: await response.text() };
}

function readPage({ html }) {
  const headEnd = html.indexOf('</head>');
  const head = html.slice(0, headEnd);
  const body = html.slice(headEnd).replace(/<(script|style)\b[\s\S]*?<\/\1>/g, '');
  const attribute = (tag, key, name, value) => {
    const found = (head.match(new RegExp(`<${tag}\\b[^>]*>`, 'g')) ?? []).find((element) => element.includes(`${key}="${name}"`));
    return decode(found?.match(new RegExp(`${value}="([^"]*)"`))?.[1] ?? '');
  };
  return {
    body,
    titles: [...head.matchAll(/<title>([\s\S]*?)<\/title>/g)].map((match) => decode(match[1])),
    description: attribute('meta', 'name', 'description', 'content'),
    robots: attribute('meta', 'name', 'robots', 'content'),
    canonical: attribute('link', 'rel', 'canonical', 'href'),
    ogUrl: attribute('meta', 'property', 'og:url', 'content'),
    ogImage: attribute('meta', 'property', 'og:image', 'content'),
  };
}

function indexableProblems(response, page) {
  const ownUrl = SITE + (response.path === '/' ? '' : response.path);
  const problems = [];
  if (response.status !== 200) problems.push(`status ${response.status}`);
  if (page.titles.length !== 1) problems.push(`${page.titles.length} titles in <head>`);
  if ((page.titles[0]?.match(/Meryem Balkan/g) ?? []).length > 1) problems.push('brand twice in title');
  if (!page.description) problems.push('no description');
  if (page.canonical !== ownUrl) problems.push(`canonical "${page.canonical}"`);
  if (page.ogUrl !== ownUrl) problems.push(`og:url "${page.ogUrl}"`);
  if (!page.ogImage) problems.push('no og:image');
  if (page.robots.includes('noindex')) problems.push('noindex');
  return problems;
}

function contentProblems(response, page, productCount) {
  if (response.path === '/') return page.body.includes('Hayalinizdeki') ? [] : ['no text in the first HTML'];
  if (response.path === '/portfolio') {
    const linked = new Set([...page.body.matchAll(/href="\/portfolio\/(\d+)-/g)].map((match) => match[1])).size;
    return [
      ...(linked >= productCount ? [] : [`${linked} of ${productCount} products`]),
      ...(page.body.includes('₺') ? [] : ['no price']),
    ];
  }
  if (response.path.startsWith('/portfolio/')) {
    return response.html.includes('"@type":"Product"') ? [] : ['no product data'];
  }
  return [];
}

const [sitemap, robotsTxt] = await Promise.all([load('/sitemap.xml'), load('/robots.txt')]);
const productPaths = [...sitemap.html.matchAll(/<loc>[^<]*?(\/portfolio\/[^<]+)<\/loc>/g)].map((match) => match[1]);
const indexablePaths = ['/', '/portfolio', ...productPaths.slice(0, 3), ...LANDING, ...INFO];

const responses = await Promise.all([...indexablePaths, ...PRIVATE, ...MISSING].map(load));
const seen = { title: new Map(), description: new Map() };
const report = responses.map((response) => {
  const page = readPage(response);
  if (PRIVATE.includes(response.path)) {
    return [response.path, page.robots.includes('noindex') ? [] : ['not marked noindex']];
  }
  if (MISSING.includes(response.path)) {
    return [response.path, [
      ...(response.status === 404 ? [] : [`status ${response.status}`]),
      // The title, not the text: for a missing product Next sends the text only to the browser.
      ...(page.titles[0]?.startsWith('Sayfa bulunamadı') ? [] : ['no Turkish 404 title']),
    ]];
  }

  const problems = [...indexableProblems(response, page), ...contentProblems(response, page, productPaths.length)];
  for (const [field, value] of [['title', page.titles[0]], ['description', page.description]]) {
    if (value && seen[field].has(value)) problems.push(`same ${field} as ${seen[field].get(value)}`);
    else seen[field].set(value, response.path);
  }
  return [response.path, problems];
});

report.push(['/sitemap.xml', productPaths.length > 0 ? [] : ['no products']]);
report.push(['/robots.txt', robotsTxt.html.includes(`Sitemap: ${SITE}/sitemap.xml`) ? [] : ['no sitemap line']]);

for (const [path, problems] of report) {
  console.log(`${problems.length ? 'FAIL' : 'ok  '} ${path}${problems.length ? `: ${problems.join('; ')}` : ''}`);
}
const failed = report.filter(([, problems]) => problems.length > 0).length;
console.log(`${report.length - failed}/${report.length} passed`);
process.exitCode = failed ? 1 : 0;
