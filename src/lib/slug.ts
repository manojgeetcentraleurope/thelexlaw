export const cleanSlug = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 40);

export function generateSlugSuggestions(fullName: string, city: string, firmName?: string): string[] {
  const parts = fullName.trim().split(/\s+/);
  const first = parts[0] || '';
  const last = parts.length > 1 ? parts[parts.length - 1] : '';
  const c = cleanSlug(city || '');
  const set = new Set<string>();
  set.add(cleanSlug(`adv-${first}-${last}`));
  if (last && c) set.add(cleanSlug(`${last}-law-${c}`));
  if (firmName) set.add(cleanSlug(firmName));
  set.add(cleanSlug(`${first}-${last}-advocate`));
  return Array.from(set).filter(s => s.length >= 3).slice(0, 3);
}

export function getSubdomainSlug(): string | null {
  if (typeof window === 'undefined') return null;
  const host = window.location.hostname;
  // Path-based fallback: /p/{slug}
  const m = window.location.pathname.match(/^\/p\/([a-z0-9-]{3,40})\/?$/i);
  if (m) return m[1].toLowerCase();
  // Subdomain: {slug}.thelexlaw.com or {slug}.thelexlaw.lovable.app
  const ROOT_DOMAINS = ['thelexlaw.com', 'thelexlaw.lovable.app'];
  for (const root of ROOT_DOMAINS) {
    if (host.endsWith('.' + root)) {
      const sub = host.slice(0, -1 - root.length);
      if (sub && sub !== 'www' && sub !== 'id-preview--33b62509-14bc-475d-9cb7-76bd102159ae' && /^[a-z0-9-]{3,40}$/.test(sub)) {
        return sub;
      }
    }
  }
  return null;
}

export const SUBDOMAIN_ROOT = 'thelexlaw.com';
