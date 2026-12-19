import { createHash } from 'node:crypto';
import { sameOrigin, ownerMatches, makePost } from '../blog-model.mjs';

const postsKey = 'portfolio:journal:posts';
const countFailure = "local n = redis.call('INCR', KEYS[1]); if n == 1 then redis.call('EXPIRE', KEYS[1], 600) end; return n";

async function command(args) {
  const url = new URL(process.env.UPSTASH_REDIS_REST_URL);
  if (url.protocol !== 'https:') throw new Error('Invalid store configuration');
  const result = await fetch(url, {
    method:'POST', redirect:'error', signal:AbortSignal.timeout(5000),
    headers:{ Authorization:'Bearer ' + process.env.UPSTASH_REDIS_REST_TOKEN, 'Content-Type':'application/json' },
    body:JSON.stringify(args),
  });
  if (!result.ok) throw new Error('Store unavailable');
  const data = await result.json();
  if (data.error) throw new Error('Store command failed');
  return data.result;
}

export default async function handler(request, response) {
  response.setHeader('Cache-Control','no-store');
  const fail = (status,error) => response.status(status).json({ error });
  if (!['GET','POST'].includes(request.method)) {
    response.setHeader('Allow','GET, POST');
    return response.status(405).end();
  }
  const configured = process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN;
  try {
    if (request.method === 'GET') {
      if (!configured && !process.env.UPSTASH_REDIS_REST_URL && !process.env.UPSTASH_REDIS_REST_TOKEN)
        return response.status(200).json({ posts:[] });
      if (!configured) return fail(503,'Journal storage is unavailable.');
      const rows = await command(['LRANGE', postsKey, 0, -1]);
      return response.status(200).json({ posts:rows.map(row => JSON.parse(row)) });
    }
    if (!sameOrigin(request.headers)) return fail(403,'Invalid request origin.');
    const password = process.env.BLOG_ADMIN_PASSWORD || '';
    if (!configured || password.length < 12) return fail(503,'Publishing is unavailable on this host.');
    if (!request.headers['content-type']?.startsWith('application/json')) return fail(415,'Send JSON post data.');
    const body = request.body;
    if (!body || typeof body !== 'object' || Array.isArray(body)) return fail(400,'Invalid post data.');
    const client = request.headers['x-vercel-forwarded-for'] || request.socket?.remoteAddress || 'unknown';
    const attemptKey = 'portfolio:journal:attempts:' + createHash('sha256').update(String(client)).digest('hex');
    if (Number(await command(['GET', attemptKey])) >= 8) return fail(429,'Too many attempts. Try again later.');
    if (!ownerMatches(body.password,password)) {
      await command(['EVAL',countFailure,1,attemptKey]);
      return fail(401,'Incorrect owner password.');
    }
    const post = makePost(body);
    if (!post) return fail(400,'Enter a title and post within the length limits.');
    await command(['LPUSH', postsKey, JSON.stringify(post)]);
    return response.status(201).json({ post });
  } catch { return fail(503,'Journal storage is temporarily unavailable.'); }
}
