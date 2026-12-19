import { readdir } from 'node:fs/promises';
import { relative, join, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const rootFiles = ['index.html','blog.html','style.css','app.js','atlas.js','instrument.js','sculpture.js','journal.js'];
const types = { html:'text/html; charset=utf-8', js:'text/javascript; charset=utf-8', css:'text/css; charset=utf-8',
  svg:'image/svg+xml', woff2:'font/woff2', webp:'image/webp', png:'image/png', txt:'text/plain; charset=utf-8' };

export async function siteFiles() {
  const root = fileURLToPath(new URL('.', import.meta.url));
  const assets = await readdir(join(root, 'assets'), { recursive:true, withFileTypes:true });
  const names = assets.filter(entry => entry.isFile()).map(entry => {
    return relative(root, join(entry.parentPath, entry.name)).split(sep).join('/');
  });
  return [...rootFiles, ...names.sort()].map(name => ({ name, type:types[name.split('.').pop()] }));
}
export function pageRoute(name) {
  if (name === 'index.html') return '/';
  if (name === 'blog.html') return '/blog';
  return '/' + name;
}
