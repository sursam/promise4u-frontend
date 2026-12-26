export function adminMediaUrl(path?: string | null): string {
  if (!path) return '';
  if (/^(https?:|blob:|data:)/i.test(path)) return path;
  if (/^\/?(images|videos|fonts)\//.test(path)) return `/${path.replace(/^\//, '')}`;
  if (path.startsWith('/') && !path.startsWith('/uploads/')) return path;
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:4002/api/v1/';
  try { return `${new URL(apiUrl).origin}/${path.replace(/^\//, '')}`; }
  catch { return `/${path.replace(/^\//, '')}`; }
}
