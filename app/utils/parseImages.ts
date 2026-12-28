/** Stands in for a missing photo. It is the logo, not a picture of a dress. */
export const FALLBACK_IMAGE = '1760034813002_Meryem_Balkan_Logo.jpg';

export function parseImages(raw: unknown): string[] {
  if (Array.isArray(raw)) return raw as string[];
  if (typeof raw === 'string') {
    if (!raw.trim()) return [];
    try { return JSON.parse(raw); } catch { return [raw]; }
  }
  return [];
}
