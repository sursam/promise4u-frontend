export const assets = '/promise4u/images';
export const area = 'Kolkata, Sonarpur & nearby areas';
export const defaultNav = [
  ['Home', '/'], ['About Us', '/about-us'], ['Services', '/services'],
  ['Care Plans', '/care-plans'], ['FAQ', '/faq'], ['Contact', '/contact-us'],
].map(([title, url]) => ({ title, url, id: url, children: [] }));

export function mediaUrl(value) {
  if (typeof value !== 'string' || !value) return '';
  if (value.startsWith('/uploads/')) {
    const api = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:4002/api/v1/';
    return new URL(value, api).href;
  }
  return (value.startsWith('/') && !value.startsWith('//')) || /^https?:\/\//i.test(value) ? value : '';
}
