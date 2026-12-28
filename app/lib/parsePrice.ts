// "2.500", "1.250.000,50": dots group thousands, a comma starts the kuruş.
const TURKISH = /^\d{1,3}(\.\d{3})+(,\d{1,2})?$/;
// "2500", "2500,50", "2500.5": the last one is how the orders API prints a stored price.
const PLAIN = /^\d+([.,]\d{1,2})?$/;

// Reads a price typed by the owner or printed by the API. Returns null instead of
// guessing, so that a caller can never mistake an unreadable price for a free one.
export function parsePrice(raw: unknown): number | null {
  if (typeof raw === 'number') return Number.isFinite(raw) && raw >= 0 ? raw : null;
  if (typeof raw !== 'string') return null;

  const text = raw.trim().replace(/^₺\s*|\s*(TL|₺)$/gi, '');
  if (TURKISH.test(text)) return Number(text.replace(/\./g, '').replace(',', '.'));
  if (PLAIN.test(text)) return Number(text.replace(',', '.'));
  return null;
}
