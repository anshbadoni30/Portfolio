import http from 'node:http';
import { readFile, writeFile, rename } from 'node:fs/promises';
import { timingSafeEqual, randomUUID } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.dirname(fileURLToPath(import.meta.url));
const storePath = process.env.BLOG_STORE_PATH || path.join(root, 'blog-posts.json');
const files = {'/blog': ['blog.html', 'text/html; charset=utf-8'], '/blog/': ['blog.html', 'text/html; charset=utf-8'], '/': ['index.html', 'text/html; charset=utf-8'], '/style.css': ['style.css', 'text/css; charset=utf-8'], '/reference.css': ['reference.css', 'text/css; charset=utf-8'], '/crowd.png': ['crowd.png', 'image/png'], '/people.png': ['people.png', 'image/png'], '/app.js': ['app.js', 'text/javascript; charset=utf-8']};
const password = process.env.BLOG_ADMIN_PASSWORD || '';
let writeQueue = Promise.resolve();
const failedAttempts = new Map();
function sendJson(res, status, data) { res.writeHead(status, {'Content-Type':'application/json; charset=utf-8', 'Cache-Control':'no-store'}); res.end(JSON.stringify(data)); }
async function readPosts() { try { const parsed = JSON.parse(await readFile(storePath, 'utf8')); if (!Array.isArray(parsed)) throw new Error('Invalid blog data'); return parsed; } catch (error) { if (error.code === 'ENOENT') return []; throw error; } }
function passwordMatches(candidate) { const expected = Buffer.from(password); const provided = Buffer.from(candidate); return expected.length === provided.length && timingSafeEqual(expected, provided); }
function allowedOrigin(req) { const origin = req.headers.origin; if (!origin) return false; try { const url = new URL(origin); return (url.protocol === 'http:' || url.protocol === 'https:') && url.host === req.headers.host; } catch { return false; } }
async function readBody(req) { let body = ''; for await (const chunk of req) { body += chunk; if (Buffer.byteLength(body) > 20000) throw new Error('Request too large'); } return JSON.parse(body); }
const server = http.createServer(async (req, res) => {
  const pathname = new URL(req.url, 'http://localhost').pathname;
  if (pathname === '/api/blog' && req.method === 'GET') { try { return sendJson(res, 200, {posts:await readPosts()}); } catch { return sendJson(res, 500, {error:'Could not read posts.'}); } }
  if (pathname === '/api/blog' && req.method === 'POST') {
    if (!allowedOrigin(req)) return sendJson(res, 403, {error:'Invalid request origin.'});
    if (password.length < 12) return sendJson(res, 503, {error:'Set BLOG_ADMIN_PASSWORD to at least 12 characters before posting.'});
    const client = req.socket.remoteAddress || 'unknown'; const attempt = failedAttempts.get(client);
    if (attempt && attempt.count >= 8 && Date.now() - attempt.since < 600000) return sendJson(res, 429, {error:'Too many attempts. Try again later.'});
    let data; try { data = await readBody(req); } catch { return sendJson(res, 400, {error:'Invalid or oversized request.'}); }
    if (typeof data.password !== 'string' || !passwordMatches(data.password)) { const old = failedAttempts.get(client); const recent = old && Date.now() - old.since < 600000 ? old : {count:0, since:Date.now()}; recent.count++; failedAttempts.set(client, recent); return sendJson(res, 401, {error:'Incorrect owner password.'}); }
    failedAttempts.delete(client);
    const title = typeof data.title === 'string' ? data.title.trim() : ''; const body = typeof data.body === 'string' ? data.body.trim() : '';
    if (!title || title.length > 160 || !body || body.length > 12000) return sendJson(res, 400, {error:'Enter a title and post within the length limits.'});
    const post = {id:randomUUID(), title, body, createdAt:new Date().toISOString()};
    const operation = writeQueue.then(async () => { const posts = await readPosts(); posts.unshift(post); const temp = `${storePath}.${randomUUID()}.tmp`; await writeFile(temp, JSON.stringify(posts, null, 2), {mode:0o600}); await rename(temp, storePath); });
    writeQueue = operation.catch(() => {});
    try { await operation; return sendJson(res, 201, {post}); } catch { return sendJson(res, 500, {error:'Could not save post.'}); }
  }
  if (pathname === '/api/blog') { res.writeHead(405, {'Allow':'GET, POST'}); return res.end(); }
  if (req.method !== 'GET') { res.writeHead(405, {'Allow':'GET'}); return res.end(); }
  const file = files[pathname]; if (!file) { res.writeHead(404); return res.end('Not found'); }
  try { const content = await readFile(path.join(root, file[0])); res.writeHead(200, {'Content-Type':file[1]}); res.end(content); } catch { res.writeHead(500); res.end('Server error'); }
});
server.listen(process.env.PORT || 3000, '127.0.0.1', () => console.log(`Portfolio running at http://localhost:${process.env.PORT || 3000}`));
