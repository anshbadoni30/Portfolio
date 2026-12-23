// Optional build-time photo preparation. Camera files stay outside the site.
const {createCanvas,loadImage} = require('@napi-rs/canvas');
const {readFile,writeFile} = require('node:fs/promises');
const heic = require('heic-convert');
const {join} = require('node:path');
const media = join(__dirname,'../public/media');

async function exportPhoto(image,name,width,quality) {
  const canvas = createCanvas(width,Math.round(width*image.height/image.width));
  const context = canvas.getContext('2d');
  context.imageSmoothingQuality = 'high';
  context.drawImage(image,0,0,canvas.width,canvas.height);
  await writeFile(join(media,name+'.webp'),canvas.toBuffer('image/webp',quality));
}

async function prepare(file) {
  const original = await readFile(file);
  const landscape = await loadImage(Buffer.from(await heic({buffer:original,format:'JPEG',quality:.99})));
  const portrait = await loadImage(join(media,'travel.webp'));
  await exportPhoto(landscape,'journey',1280,87);
  await exportPhoto(landscape,'journey-small',800,80);
  await exportPhoto(portrait,'travel-small',450,80);
}
prepare(process.argv[2]);
