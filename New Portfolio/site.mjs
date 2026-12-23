import { readFile } from 'node:fs/promises';
import { pages, render } from './src/pages.mjs';

export const assets = [
  'app.js', 'greeting.js', 'scatter.js', 'diagram.js', 'points.js', 'portrait.js', 'renderer.js', 'journey.js', 'style.css', 'favicon.svg',
  'fonts/hi.woff2','fonts/ja.woff2','fonts/hi-LICENSE.txt','fonts/ja-LICENSE.txt',
  'fonts/geist.woff2','fonts/geist-mono.woff2','fonts/geist-LICENSE.txt','fonts/geist-mono-LICENSE.txt',
  'media/marks.svg', 'media/Simple-Icons-LICENSE.txt', 'media/Ansh-Badoni-Resume.pdf',
  'media/portrait-dark.webp', 'media/portrait-light.webp', 'media/tone.webp', 'media/travel.webp', 'media/journey.webp', 'media/social.png',
  'media/travel-small.webp','media/journey-small.webp',
  'media/dark-small.webp','media/light-small.webp',
  'media/Devicon-LICENSE.txt','media/LobeHub-LICENSE.txt',
  'media/steve-jobs.jpg','media/subconscious-mind.jpg','media/atomic-habits.jpg','media/bhagavad-gita.webp'
];
const types = {
  js:'text/javascript; charset=utf-8',css:'text/css; charset=utf-8',txt:'text/plain; charset=utf-8',
  pdf:'application/pdf',svg:'image/svg+xml',webp:'image/webp',png:'image/png',jpg:'image/jpeg',woff2:'font/woff2'
};
export const htmlName = route => route==='/'?'index.html':route.slice(1)+'.html';
export async function fileFor(path,origin) {
  if (Object.hasOwn(pages,path)) return [Buffer.from(render(path,origin)),'text/html; charset=utf-8'];
  if (!assets.includes(path.slice(1))) return;
  const data = await readFile(new URL('./public'+path,import.meta.url));
  return [data,types[path.split('.').at(-1)]];
}
export async function site(origin) {
  const paths=[...Object.keys(pages),...assets.map(name=>'/'+name)];
  return Promise.all(paths.map(async path=>[path,...await fileFor(path,origin)]));
}
