export function normalizeMapEmbedInput(value?: string | null) {
  if (!value) return '';
  const trimmed = value.trim();
  if (!trimmed || trimmed === '#') return trimmed;

  const iframeSrc = trimmed.match(/<iframe[^>]+src=["']([^"']+)["']/i)?.[1]?.trim();
  const target = iframeSrc || trimmed;
  return target.startsWith('//') ? `https:${target}` : target;
}

export function getMapEmbedUrl(value?: string | null) {
  const normalized = normalizeMapEmbedInput(value);
  if (!normalized || normalized === '#') return '';

  try {
    const parsed = new URL(normalized);
    if (!['http:', 'https:'].includes(parsed.protocol)) return '';

    const hostname = parsed.hostname.toLowerCase();
    const pathname = parsed.pathname.toLowerCase();
    const isGoogleMaps = (hostname === 'google.com' || hostname.endsWith('.google.com'))
      && pathname.startsWith('/maps');
    const isOpenStreetMap = ['openstreetmap.org', 'www.openstreetmap.org'].includes(hostname)
      && pathname === '/export/embed.html';
    const isBingMaps = ['bing.com', 'www.bing.com'].includes(hostname)
      && pathname.startsWith('/maps/embed');

    return isGoogleMaps || isOpenStreetMap || isBingMaps ? parsed.toString() : '';
  } catch {
    return '';
  }
}

export function isAllowedMapEmbedInput(value?: string | null) {
  const normalized = normalizeMapEmbedInput(value);
  return !normalized || normalized === '#' || Boolean(getMapEmbedUrl(normalized));
}

export function getHomepageMapEmbedUrl(value?: string | null) {
  const configured = typeof value === 'string' ? value.trim() : '';
  return getMapEmbedUrl(configured || 'https://www.google.com/maps?q=Australia&output=embed');
}

export function getLocationBannerMap(location: { iframeUrl?: string | null; title?: string; country?: { name?: string } | null }) {
  const configured = location.iframeUrl?.trim();
  // An explicit disabled/invalid URL keeps the image fallback.
  if (configured) return getMapEmbedUrl(configured);
  const title = location.title?.trim();
  if (!title) return '';
  const query = [title, location.country?.name?.trim()].filter(Boolean).join(', ');
  const url = new URL('https://www.google.com/maps');
  url.searchParams.set('q', query);
  url.searchParams.set('output', 'embed');
  return url.toString();
}
