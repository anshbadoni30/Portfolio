import { copyFile, mkdir, readFile, writeFile, realpath, rm } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { siteFiles } from './site-files.mjs';

const root = await realpath(fileURLToPath(new URL('.', import.meta.url)));
const output = join(root, 'dist', 'vercel');
const files = await siteFiles();
await mkdir(output, { recursive:true });
if (await realpath(output) !== output) throw new Error('Build output must be inside this project.');
await rm(output, { recursive:true });
await Promise.all(files.map(async ({ name }) => {
  const target = join(output, name);
  const source = join(root, name);
  await mkdir(dirname(target), { recursive:true });
  if (name.endsWith('.html') && process.env.VERCEL_ENV === 'preview' && process.env.VERCEL_URL) {
    const html = await readFile(source, 'utf8');
    await writeFile(target, html.replace('https://ansh-badoni-portfolio.vercel.app/assets/social.png',
      'https://' + process.env.VERCEL_URL + '/assets/social.png'));
  } else await copyFile(source, target);
}));
console.log('Built ' + files.length + ' public assets in ' + output);
