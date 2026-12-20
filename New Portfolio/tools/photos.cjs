// Optional asset preparation. Run with Node, @napi-rs/canvas and heic-convert.
// Coordinates trace the supplied portrait at 579 by 772. Only rendered assets ship.
const { createCanvas, loadImage, Path2D } = require('@napi-rs/canvas');
const { readFile, writeFile } = require('node:fs/promises');
const heic = require('heic-convert');
const path = require('node:path');
const media = path.join(__dirname, '../public/media');

async function prepare(portraitFile, travelFile) {
  const image = await loadImage(portraitFile);
  const canvas = createCanvas(580, 600);
  const ctx = canvas.getContext('2d');
  ctx.translate(0,-84);
  ctx.clip(new Path2D([
    'M 0 616 Q 19 572 126 547 L 198 506 L 212 479 Q 188 457 179 408',
    'Q 168 404 171 377 L 171 329 Q 171 316 180 316 L 175 265',
    'Q 148 240 173 196 Q 159 156 203 124 Q 236 104 261 130',
    'Q 279 86 364 116 Q 398 130 402 177 Q 429 203 418 254 L 414 317',
    'Q 438 309 424 391 Q 423 409 408 409 Q 403 441 390 463',
    'L 414 498 Q 483 541 579 555 L 580 685 L 0 685 Z'
  ].join(' ')));
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(image,0,0,579,772);
  const pixels = ctx.getImageData(0,0,580,600);
  for (let i=0; i<pixels.data.length; i+=4) {
    const [r,g,b] = pixels.data.subarray(i,i+3);
    const luminance = .25*r + .65*g + .10*b;
    pixels.data.fill(luminance,i,i+3);
  }
  ctx.putImageData(pixels,0,0);
  const mask = canvas.toBuffer('image/webp', 94);
  await writeFile(path.join(media,'tone.webp'),mask);

  // Render the same dot field for static browsers and reduced motion.
  const { sample } = await import('../public/points.js');
  const field = sample(pixels.data);
  for (const light of [false,true]) {
    const plate = createCanvas(1200,1200);
    const pen = plate.getContext('2d');
    pen.fillStyle = light ? '#fafafa' : '#090909';
    pen.fillRect(0,0,1200,1200);
    pen.fillStyle = light ? '#000' : '#fff';
    for (let i=0; i<field.length; i+=5) {
      const [x,y,darkTone,lightTone,size] = field.subarray(i,i+5);
      const tone = light ? lightTone : darkTone;
      pen.globalAlpha = Math.min(1,tone);
      pen.beginPath();
      pen.arc(x*1200,y*1200,size*(.72+.58*tone),0,Math.PI*2);
      pen.fill();
    }
    await writeFile(path.join(media,light?'portrait-light.webp':'portrait-dark.webp'),plate.toBuffer('image/webp',91));
    const mobile = createCanvas(720,720);
    mobile.getContext('2d').drawImage(plate,0,0,720,720);
    await writeFile(path.join(media,light?'light-small.webp':'dark-small.webp'),mobile.toBuffer('image/webp',85));
  }
  const travel = await loadImage(Buffer.from(await heic({buffer:await readFile(travelFile),format:'JPEG',quality:.96})));
  const photo = createCanvas(1080,1440);
  const photoCtx = photo.getContext('2d');
  photoCtx.imageSmoothingQuality = 'high';
  photoCtx.filter = 'grayscale(1)';
  photoCtx.drawImage(travel,0,0,1080,1440);
  await writeFile(path.join(media,'travel.webp'),photo.toBuffer('image/webp',86));
}
prepare(process.argv[2],process.argv[3]);
