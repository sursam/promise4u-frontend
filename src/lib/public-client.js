import { API_URL } from '@/constants/ApplicationUrl';

export async function publicPost(path, data) {
  const response = await fetch(path.startsWith('/') ? path : new URL(path, API_URL), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
    signal: AbortSignal.timeout(20000),
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    const message = Array.isArray(payload.message) ? payload.message.join(' ') : payload.message;
    throw new Error(response.status === 429 ? 'Too many requests. Please try again in a minute.' : message || 'We could not complete your request. Please try again.');
  }
  return payload;
}
