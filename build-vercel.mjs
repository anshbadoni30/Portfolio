import { copyFile, mkdir } from 'node:fs/promises';
import { join } from 'node:path';

const output = 'dist/vercel';
const assets = ['index.html', 'blog.html', 'style.css', 'reference.css', 'app.js'];
await mkdir(output, { recursive: true });
await Promise.all(assets.map(file => copyFile(file, join(output, file))));
console.log(`Built ${assets.length} portfolio assets in ${output}`);
