import { assets, mediaUrl } from './content';
import { optionalApi } from '@/lib/public-api';

export const templateAssets = '/careold/assets/';
export const templateImages = templateAssets + 'images/';

export function safeLink(value, fallback = '/') {
  if (typeof value !== 'string') return fallback;
  const link = value.trim();
  if (/^\/(?![\/\\])[^\u0000-\u001f]*$/.test(link) || /^#[\w-]+$/.test(link)) return link;
  try {
    const url = new URL(link);
    if (['http:', 'https:'].includes(url.protocol)) return url.href;
  } catch {}
  return fallback;
}

export function photo(value, fallback = '') {
  return safeLink(mediaUrl(value), fallback);
}

export function background(value, fallback) {
  const url = photo(value, fallback);
  // CSS string escaping keeps uploaded or externally hosted assets inside url().
  return 'background-image:url("' + url.replace(/["\\\n\r\f]/g, character => '%' + character.charCodeAt(0).toString(16).padStart(2, '0')) + '")';
}

export function escapeHtml(value) {
  const chars = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  return String(value ?? '').replace(/[&<>"']/g, character => chars[character]);
}

export function renderTemplate(template, values) {
  return template.replace(/\{\{(\w+)(?::(lines|html))?\}\}/g, (_, key, type) => {
    const value = values[key] ?? '';
    if (type === 'html') return value;
    const text = escapeHtml(value);
    return type === 'lines' ? text.replace(/\r?\n/g, ' <br>') : text;
  });
}

export function plainText(html) {
  return String(html || '').replace(/<[^>]*>/g, ' ').replace(/&(?:nbsp|#160);/g, ' ').replace(/\s+/g, ' ').trim();
}

export function fieldsOf(payload) {
  return Object.fromEntries((payload?.customFields || []).map(field => [field.name, field.value]));
}

export function arrayField(fields, name) {
  return Array.isArray(fields[name]) ? fields[name] : [];
}

export function headingFields(fields, prefix) {
  return { tagline: fields[prefix + '_tagline'], heading: fields[prefix + '_heading'] };
}

export async function publicArticles() {
  const index = await optionalApi('pages/public/articles', null);
  const rows = arrayField(fieldsOf(index), 'care_guide_links');
  const slugs = [...new Set(rows.map(row => String(row.slug || '')).filter(slug => /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) && slug !== 'articles'))];
  const articles = await Promise.all(slugs.map(async slug => (await optionalApi('pages/public/' + encodeURIComponent(slug), null))?.page));
  return articles.filter(Boolean);
}

export function articleCard(article, button) {
  const date = new Date(article.publishedAt);
  const dateLabel = article.publishedAt && Number.isFinite(date.valueOf())
    ? '<span>' + escapeHtml(date.toLocaleDateString('en-IN', { day: '2-digit', timeZone: 'Asia/Kolkata' })) + '</span>' + escapeHtml(date.toLocaleDateString('en-IN', { month: 'short', timeZone: 'Asia/Kolkata' }))
    : '';
  return {
    title: article.title, category: plainText(article.shortDescription) || 'Care Guide', byline: 'Promise4u', date: dateLabel,
    image: photo(article.featureImage, assets + '/about.webp'), imageAlt: '', href: '/' + encodeURIComponent(article.slug), archive: '/articles', button,
  };
}
