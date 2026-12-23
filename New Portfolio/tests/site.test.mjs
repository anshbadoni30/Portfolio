import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { assets, site, htmlName } from '../site.mjs';
import { journey, books, skills } from '../src/data.mjs';
import { pages, library } from '../src/pages.mjs';
import { projects } from '../src/projects.mjs';
import { serve } from '../src/worker.mjs';
import { sample } from '../public/points.js';

const origin='https://portfolio.example';
const bundle=await site(origin);
const files=new Map(bundle);
test('all and only public files are shipped',async()=>{
  const entries=await readdir(new URL('../public/',import.meta.url),{recursive:true,withFileTypes:true});
  assert.deepEqual(entries.filter(x=>x.isFile()).map(x=>x.name).sort(),assets.map(x=>x.split('/').pop()).sort());
  assert.deepEqual(Object.keys(pages),['/','/about','/work','/library']);
  assert.equal(htmlName('/'),'index.html');
  assert.equal(htmlName('/work'),'work.html');
  for(const [path,bytes,type] of bundle) {
    assert.ok(type && bytes.length,path);
    assert.doesNotMatch(path,/\.(heic|jpeg|env|mp4)$/i);
    if (path.endsWith('.jpg')) {
      assert.ok(books.some(book=>book.cover===path));
      assert.equal(type,'image/jpeg');
      assert.equal(bytes.readUInt16BE(0),0xffd8);
    }
  }
  assert.equal(files.get('/media/Ansh-Badoni-Resume.pdf').subarray(0,5).toString(),'%PDF-');
});
test('all internal assets, anchors and menu states resolve',()=>{
  const titles=new Set();
  for (const page of Object.keys(pages)) {
    const html=files.get(page).toString();
    titles.add(html.match(/<title>(.*?)<\/title>/)[1]);
    assert.equal(html.match(/<h1[ >]/g).length,1);
    assert.equal(html.match(/aria-current="page"/g).length,1);
    assert.ok(html.includes('href="'+page+'" aria-current'));
    const ids=[...html.matchAll(/ id="([^"]+)"/g)].map(m=>m[1]);
    assert.equal(new Set(ids).size,ids.length);
    for(const [,href] of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
      const url=new URL(href,origin+page);
      if(url.origin!==origin) continue;
      assert.ok(files.has(url.pathname),href);
      if(url.hash) assert.ok(files.get(url.pathname).toString().includes('id="'+url.hash.slice(1)+'"'),href);
    }
  }
  assert.equal(titles.size,4);
});
test('all packet paths are connected and controls cover every node',()=>{
  for(const {id,routes,nodes,links} of projects) {
    const used=new Set();
    for(const steps of Object.values(routes)) {
      for (const [i,[key,caption]] of steps.entries()) {
        assert.ok(nodes[key] && caption,id);
        used.add(key);
        if (i>0) assert.ok(links.some(([a,b])=>a===steps[i-1][0]&&b===key),key);
      }
    }
    assert.deepEqual(used,new Set(Object.keys(nodes)));
    for(const layout of [3,5]) {
      const cells=Object.values(nodes).map(row=>row.slice(layout,layout+2).join(':'));
      assert.equal(cells.length,new Set(cells).size);
    }
  }
});
test('journey chronology, library variants and skill inventory',()=>{
  assert.deepEqual(journey.map(record=>record.year),['2026','2021','2010']);
  assert.ok(library([]).includes('first book'));
  assert.match(library([{title:'Example',finished:'2025-11',takeaway:'Note'}]),/<time datetime="2025-11">2025-11<\/time>\s*<p>Note/);
  for(const book of books) assert.ok(library().includes(book.title));
  const list=Object.values(skills).flat();
  assert.equal(new Set(list).size,list.length);
});
test('featured projects and full archive have distinct inventories',()=>{
  const home=files.get('/').toString(), work=files.get('/work').toString();
  assert.deepEqual(projects.filter(p=>p.featured).map(p=>p.id),['events','foodbuzzer']);
  assert.deepEqual(projects.map(p=>p.id),['events','foodbuzzer','insurance']);
  for(const {id,repo,featured} of projects){
    assert.equal(home.includes('href="/work#'+id+'"'),featured);
    assert.equal(home.includes('https://github.com/'+repo),featured);
    assert.ok(work.includes('id="'+id+'"') && work.includes('https://github.com/'+repo));
  }
  assert.ok(work.includes('DevOps') && work.includes('Claude Certified Developer'));
  assert.equal(files.get('/about').toString().match(/class="photo"/g).length,2);
});
test('point positions are deterministic',()=>{
  const gradient=new Uint8Array(580*600*4).fill(180);
  assert.deepEqual(sample(gradient,5),sample(gradient,5));
});
test('technology symbols are present in the local sprite',()=>{
  const sprite=files.get('/media/marks.svg').toString();
  const ids=[...sprite.matchAll(/ id="([^"]+)"/g)].map(match=>match[1]);
  assert.equal(ids.length,new Set(ids).size);
  const work=files.get('/work').toString();
  const uses=[...work.matchAll(/<svg class="icon mark-([^"]+)"/g)];
  assert.doesNotMatch(work,/<use href="\/media\/marks.svg/);
  for(const [,paint] of work.matchAll(/url\(#([^)]+)\)/g)) assert.ok(work.includes('id="'+paint+'"'),paint);
  assert.match(work,/mark-python"[^>]*><linearGradient/);
  // SQL uses the generic database glyph, all other skills have brand marks.
  assert.equal(uses.length,Object.values(skills).flat().length-1);
  for (const [,id] of uses) assert.ok(ids.includes(id),id);
});
test('Worker serves exact assets and supports clean routes and HEAD',async()=>{
  const manifest=Object.fromEntries(bundle.map(([name,bytes,type])=>[name,[bytes.toString('base64'),type]]));
  for(const [name,bytes,type] of bundle) {
    const res=serve(new Request(origin+name+'?test'),manifest);
    assert.equal(res.status,200);
    assert.equal(res.headers.get('Content-Type'),type);
    assert.ok(Buffer.from(await res.arrayBuffer()).equals(bytes));
  }
  assert.equal(serve(new Request(origin+'/work/'),manifest).status,200);
  assert.equal(serve(new Request(origin+'/unknown'),manifest).status,404);
  assert.equal(serve(new Request(origin,{method:'POST'}),manifest).status,405);
  assert.equal(serve(new Request(origin,{method:'HEAD'}),manifest).body,null);
});
