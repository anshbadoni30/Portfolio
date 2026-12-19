import { createHash, randomUUID, timingSafeEqual } from 'node:crypto';

export function sameOrigin(headers) {
  try {
    const origin = new URL(headers.origin);
    return ['https:', 'http:'].includes(origin.protocol) && origin.host === headers.host;
  } catch { return false; }
}

export function ownerMatches(candidate, password) {
  if (typeof candidate !== 'string' || password.length < 12) return false;
  const digest = text => createHash('sha256').update(text).digest();
  return timingSafeEqual(digest(candidate), digest(password));
}

export function makePost(data) {
  const title = typeof data?.title === 'string' ? data.title.trim() : '';
  const body = typeof data?.body === 'string' ? data.body.trim() : '';
  if (!title || title.length > 160 || !body || body.length > 12000) return null;
  return { id:randomUUID(), title, body, createdAt:new Date().toISOString() };
}
