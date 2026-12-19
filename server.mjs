import http from 'node:http';
import { readFile, writeFile, rename } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { siteFiles, pageRoute } from './site-files.mjs';
import { sameOrigin, ownerMatches, makePost } from './blog-model.mjs';

const root = path.dirname(fileURLToPath(import.meta.url));
const storePath = process.env.BLOG_STORE_PATH || path.join(root,'blog-posts.json');
const password = process.env.BLOG_ADMIN_PASSWORD || '';
const files = new Map((await siteFiles()).map(({ name, type }) => [pageRoute(name), { name, type }]));
files.set('/blog/', files.get('/blog'));
const attempts = new Map();
let pendingWrite = Promise.resolve();

function json(res, status, data) {
  res.writeHead(status, { 'Content-Type':'application/json; charset=utf-8', 'Cache-Control':'no-store' });
  res.end(JSON.stringify(data));
}
async function readPosts() {
  try {
    const posts = JSON.parse(await readFile(storePath,'utf8'));
    if (!Array.isArray(posts)) throw new Error('Invalid journal data');
    return posts;
  } catch (error) {
    if (error.code === 'ENOENT') return [];
    throw error;
  }
}
async function readBody(req) {
  let size = 0;
  const chunks = [];
  for await (const chunk of req) {
    size += chunk.length;
    if (size > 65536) throw new Error('Request too large');
    chunks.push(chunk);
  }
  return JSON.parse(Buffer.concat(chunks).toString('utf8'));
}
function savePost(post) {
  const operation = pendingWrite.then(async () => {
    const posts = await readPosts();
    posts.unshift(post);
    const temp = storePath + '.' + randomUUID() + '.tmp';
    await writeFile(temp, JSON.stringify(posts, null, 2), { mode:0o600 });
    await rename(temp,storePath);
  });
  pendingWrite = operation.catch(() => {});
  return operation;
}
async function journal(req,res) {
  if (req.method === 'GET') return json(res,200,{ posts:await readPosts() });
  if (req.method !== 'POST') {
    res.writeHead(405,{ Allow:'GET, POST' }); return res.end();
  }
  if (!sameOrigin(req.headers)) return json(res,403,{ error:'Invalid request origin.' });
  if (password.length < 12) return json(res,503,{ error:'Set BLOG_ADMIN_PASSWORD to at least 12 characters before posting.' });
  const client = req.socket.remoteAddress || 'unknown';
  const previous = attempts.get(client);
  const attempt = previous && Date.now()-previous.since < 600000 ? previous : { count:0, since:Date.now() };
  if (attempt.count >= 8) return json(res,429,{ error:'Too many attempts. Try again later.' });
  let data;
  try { data = await readBody(req); }
  catch { return json(res,400,{ error:'Invalid or oversized request.' }); }
  if (!ownerMatches(data?.password,password)) {
    attempt.count++;
    attempts.set(client,attempt);
    return json(res,401,{ error:'Incorrect owner password.' });
  }
  attempts.delete(client);
  const post = makePost(data);
  if (!post) return json(res,400,{ error:'Enter a title and post within the length limits.' });
  await savePost(post);
  return json(res,201,{ post });
}

const server = http.createServer(async (req,res) => {
  try {
    const pathname = new URL(req.url,'http://localhost').pathname;
    if (pathname === '/api/blog') return await journal(req,res);
    if (req.method !== 'GET') { res.writeHead(405,{ Allow:'GET' }); return res.end(); }
    const file = files.get(pathname);
    if (!file) { res.writeHead(404); return res.end('Not found'); }
    const content = await readFile(path.join(root,file.name));
    res.writeHead(200,{ 'Content-Type':file.type }); res.end(content);
  } catch { return json(res,500,{ error:'Unable to complete the request.' }); }
});
server.listen(process.env.PORT || 3000, '127.0.0.1', () => console.log('Portfolio running at http://localhost:' + server.address().port));
