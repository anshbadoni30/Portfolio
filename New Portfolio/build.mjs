import { mkdir, writeFile, rm, lstat } from 'node:fs/promises';
import { join, dirname } from 'node:path';
import { site, htmlName } from './site.mjs';

const url=process.env.SITE_URL || (process.env.VERCEL_URL && 'https://'+process.env.VERCEL_URL) || 'http://127.0.0.1:3210';
const files=await site(new URL(url).origin);
const worker=process.argv.includes('--worker');
const root=join(import.meta.dirname,'dist');
if ((await lstat(root).catch(()=>null))?.isSymbolicLink()) throw Error('Expected a local dist directory');
const output=join(root,worker?'server':'vercel');
await rm(output,{recursive:true,force:true});
await mkdir(output,{recursive:true});

if (worker) {
  // Only the explicit public manifest is bundled, without a filesystem at runtime.
  const manifest=Object.fromEntries(files.map(([path,body,type])=>[path,[body.toString('base64'),type]]));
  const handler=await import('./src/worker.mjs');
  await writeFile(join(output,'index.js'),'const files='+JSON.stringify(manifest)+';\nexport default {fetch(request){return ('+
    handler.serve.toString()+')(request,files)}};\n');
} else {
  for (const [path,body,type] of files) {
    const target=join(output,type.startsWith('text/html')?htmlName(path):path.slice(1));
    await mkdir(dirname(target),{recursive:true});
    await writeFile(target,body);
  }
}
console.log('Built '+files.length+' routes and assets in '+output);
