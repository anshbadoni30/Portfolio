import { spawn } from 'node:child_process';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import assert from 'node:assert/strict';
import { createServer } from 'node:net';

const scratch = await mkdtemp(path.join(tmpdir(), 'portfolio-blog-test-'));
const portProbe = createServer();
await new Promise(resolve => portProbe.listen(0, '127.0.0.1', resolve));
const port = portProbe.address().port;
await new Promise(resolve => portProbe.close(resolve));
const origin = `http://127.0.0.1:${port}`;
const file = path.join(scratch, 'posts.json');
const password = 'test-only-password-123';
let server;
async function start() {
  server = spawn(process.execPath, ['server.mjs'], {cwd:process.cwd(), env:{...process.env, PORT:String(port), BLOG_STORE_PATH:file, BLOG_ADMIN_PASSWORD:password}, stdio:['ignore','pipe','pipe']});
  await new Promise((resolve, reject) => { server.stdout.once('data', resolve); server.once('error', reject); server.once('exit', code => reject(new Error(`Server exited: ${code}`))); });
}
async function stop() { if (server && server.exitCode === null) { server.kill(); await new Promise(resolve => server.once('exit', resolve)); } }
async function post(payload, headers = {Origin:origin}) { return fetch(`${origin}/api/blog`, {method:'POST', headers:{'Content-Type':'application/json', ...headers}, body:JSON.stringify(payload)}); }
try {
  await start();
  assert.deepEqual((await (await fetch(`${origin}/api/blog`)).json()).posts, []);
  assert.equal((await post({title:'Test',body:'Hello',password:'wrong'})).status, 401);
  assert.equal((await post({title:'Test',body:'Hello',password}, {Origin:'https://example.com'})).status, 403);
  assert.equal((await post({title:'Test',body:'Hello',password})).status, 201);
  const saved = JSON.parse(await readFile(file, 'utf8'));
  assert.equal(saved[0].body, 'Hello'); assert.equal(JSON.stringify(saved).includes(password), false);
  await stop(); await start();
  assert.equal((await (await fetch(`${origin}/api/blog`)).json()).posts[0].title, 'Test');
  console.log('Blog API: public reads, protected writes, cross-origin rejection, and persistence passed.');
} finally { await stop(); await rm(scratch, {recursive:true, force:true}); }
