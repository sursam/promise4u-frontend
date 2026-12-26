import { cache } from 'react';
import { notFound } from 'next/navigation';

const API_URL = process.env.PUBLIC_SERVER_API_URL || process.env.API_INTERNAL_URL || process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:4002/api/v1/';
export const publicApiUrl = path => new URL(path, API_URL.replace(/\/?$/, '/'));

export const publicApi = cache(async (path) => {
  const response = await fetch(publicApiUrl(path), { cache: 'no-store', signal: AbortSignal.timeout(7000) });
  if (!response.ok) throw Object.assign(new Error('Public API request failed'), { status: response.status });
  return response.json();
});

export async function optionalApi(path, fallback) {
  try { return await publicApi(path); }
  catch { return fallback; }
}

async function publicRecord(path, key) {
  try { return (await publicApi(path))[key]; }
  catch (error) {
    if (error.status === 404) notFound();
    throw error;
  }
}

export async function publicPage(slug) {
  try {
    const { page, customFields } = await publicApi('pages/public/' + encodeURIComponent(slug));
    return { ...page, fields: Object.fromEntries((customFields || []).map(field => [field.name, field.value])) };
  } catch (error) {
    if (error.status === 404) notFound();
    throw error;
  }
}
export const publicService = slug => publicRecord('services/public/' + encodeURIComponent(slug), 'service');

export function pageMetadata(page) {
  return {
    title: page.metaTitle ? { absolute: page.metaTitle } : page.title,
    description: page.metaDescription || page.shortDescription || undefined,
    robots: page.robotsIndex === 'noindex' ? { index: false } : undefined,
    openGraph: page.ogImage ? { images: [page.ogImage] } : undefined,
  };
}
