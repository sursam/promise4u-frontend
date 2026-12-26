import { brotliCompressSync, brotliDecompressSync, constants, inflateRawSync } from 'node:zlib';

const PREFIX = 'rjh-b1:';
const LEGACY_PREFIX = 'rjh-z1:';

// NextAuth encrypts this value in its session cookie. Compression prevents large
// legacy permission-bearing JWTs from producing oversized Set-Cookie headers.
// The original signed token is restored unchanged before any API request.
export function packAccessToken(value: string): string {
  if (value.startsWith(PREFIX)) return value;
  return PREFIX + brotliCompressSync(Buffer.from(value, 'utf8'), { params: { [constants.BROTLI_PARAM_QUALITY]: 5 } }).toString('base64url');
}

export function unpackAccessToken(value?: string | null): string | null {
  if (!value) return null;
  if (!value.startsWith(PREFIX) && !value.startsWith(LEGACY_PREFIX)) return value; // Existing sessions remain valid.
  try {
    const unpack = value.startsWith(PREFIX) ? brotliDecompressSync : inflateRawSync;
    return unpack(Buffer.from(value.slice(PREFIX.length), 'base64url'), { maxOutputLength: 256000 }).toString('utf8');
  } catch { return null; }
}

export function authApiUrl(path: string) {
  const base = process.env.API_INTERNAL_URL || process.env.AUTH_API_URL || process.env.NEXT_PUBLIC_API_URL;
  if (!base) throw new Error('Authentication service is not configured.');
  return `${base.replace(/\/+$/, '')}/${path.replace(/^\/+/, '')}`;
}

export function signInError(message: string, status: number) {
  return new Error(JSON.stringify({ message, status }));
}

export async function authenticateCredentials(email?: string, password?: string) {
  if (!email?.trim() || !password) throw signInError('Enter your email and password.', 401);
  let response: Response;
  try {
    response = await fetch(authApiUrl('auth/signin'), {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      signal: AbortSignal.timeout(15000), cache: 'no-store',
      body: JSON.stringify({ email: email.trim(), password }),
    });
  } catch { throw signInError('The sign-in service is unavailable. Please try again shortly.', 503); }
  let body: any;
  try { body = await response.json(); }
  catch { throw signInError('The sign-in service returned an invalid response. Please try again shortly.', 502); }
  if (!response.ok || body?.status !== 200) {
    const status = response.status >= 400 ? response.status : Number(body?.status) || 401;
    const message = status >= 500 ? 'The sign-in service is unavailable. Please try again shortly.'
      : typeof body?.message === 'string' ? body.message : 'Unable to sign in with these credentials.';
    throw signInError(message, status);
  }
  const accessToken = body?.data?.token?.accessToken ?? body?.data?.user?.accessToken ?? body?.data?.accessToken;
  if (!body?.data?.user?.id || typeof accessToken !== 'string') throw signInError('The sign-in service returned an incomplete session. Please try again.', 502);
  const user = body.data.user;
  return { data: { id: String(user.id), uuid: user.uuid, name: user.name, status: user.status, accessToken } };
}

// Permissions travel in a response body, not the JWT/cookie or request headers.
export async function fetchAccessProfile(accessToken: string) {
  const response = await fetch(authApiUrl('auth/access-profile'), {
    headers: { Authorization: `Bearer ${accessToken}` }, cache: 'no-store',
    signal: AbortSignal.timeout(15000),
  });
  if (!response.ok) throw new Error('Access profile unavailable');
  const profile = await response.json();
  if (!Array.isArray(profile.permissions) || !profile.permissions.every((value: unknown) => typeof value === 'string') ||
      !Array.isArray(profile.roles) || !profile.roles.every((value: unknown) => typeof value === 'string') || typeof profile.roleSlug !== 'string') throw new Error('Invalid access profile');
  return profile as { permissions: string[]; roles: string[]; roleSlug: string };
}
