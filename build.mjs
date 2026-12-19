import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { siteFiles, pageRoute } from './site-files.mjs';

const assets = Object.create(null);
for (const { name, type } of await siteFiles()) {
  assets[pageRoute(name)] = [type, await readFile(name, 'base64')];
}
const worker = `const assets = ${JSON.stringify(assets)};
export default {
  async fetch(request) {
    const path = new URL(request.url).pathname;
    if (path === '/api/blog' && request.method === 'POST') return Response.json({error:'Publishing requires the configured blog server.'}, {status:503});
    if (request.method !== 'GET') return new Response(null, {status:405, headers:{Allow:'GET'}});
    if (path === '/api/blog') return Response.json({posts:[]});
    const key = path === '/blog/' ? '/blog' : path;
    if (!Object.hasOwn(assets, key)) return new Response('Not found', {status:404});
    const [type, encoded] = assets[key];
    return new Response(Uint8Array.from(atob(encoded), c => c.charCodeAt(0)), {headers:{'Content-Type':type}});
  }
};\n`;
await mkdir('dist/server', { recursive:true });
await writeFile('dist/server/index.js', worker);
console.log('Built static Worker edition.');
