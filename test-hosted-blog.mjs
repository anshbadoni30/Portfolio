import assert from 'node:assert/strict';
import { mock } from 'node:test';
import handler from './api/blog.js';

// Exercise the serverless handler with an in-memory Redis REST transport.
const fixture = { posts:[], attempts:0 };
const redis = mock.method(globalThis,'fetch', async (url, options) => {
  assert.equal(url.origin, 'https://redis.example.invalid');
  assert.equal(options.headers.Authorization,'Bearer test-token');
  const [command,,value] = JSON.parse(options.body);
  let result;
  switch (command) {
    case 'LRANGE': result = fixture.posts; break;
    case 'LPUSH': result = fixture.posts.unshift(value); break;
    case 'GET': result = fixture.attempts; break;
    case 'EVAL': result = ++fixture.attempts; break;
    default: throw new Error('Unexpected command');
  }
  return Response.json({ result });
});
async function call(method, body, origin = 'https://portfolio.example') {
  const request = { method, body, headers:{ host:'portfolio.example',origin,'content-type':'application/json' } };
  const response = {
    setHeader() {}, status(code) { this.code=code; return this; },
    json(data) { this.data=data; return this; }, end() { return this; },
  };
  await handler(request,response);
  return response;
}
const keys = ['BLOG_ADMIN_PASSWORD','UPSTASH_REDIS_REST_URL','UPSTASH_REDIS_REST_TOKEN'];
const original = keys.map(key=>process.env[key]);
try {
  keys.forEach(key=>delete process.env[key]);
  assert.deepEqual((await call('GET')).data.posts,[]);
  assert.equal((await call('POST',{})).code,503);
  process.env.UPSTASH_REDIS_REST_URL='https://redis.example.invalid';
  process.env.UPSTASH_REDIS_REST_TOKEN='test-token';
  process.env.BLOG_ADMIN_PASSWORD='integration-test-only';
  const entry={ title:'A journal entry', body:'Some notes.', password:process.env.BLOG_ADMIN_PASSWORD };
  assert.equal((await call('POST',entry,'https://elsewhere.example')).code,403);
  assert.equal((await call('POST',{...entry,password:'incorrect'})).code,401);
  assert.equal((await call('POST',{...entry,title:'  '})).code,400);
  const result=await call('POST',entry);
  assert.equal(result.code,201);
  assert.equal((await call('GET')).data.posts[0].id,result.data.post.id);
  assert.equal(fixture.posts[0].includes(entry.password),false);
  fixture.attempts=8;
  assert.equal((await call('POST',entry)).code,429);
  assert.equal((await call('DELETE')).code,405);
  console.log('Hosted journal handler passed with a simulated Redis REST store.');
} finally {
  redis.mock.restore();
  keys.forEach((key,i)=>{ if (original[i] === undefined) delete process.env[key]; else process.env[key]=original[i]; });
}
