// Seed the jitter and the halo so the portrait holds still between frames.
export function sample(pixels, spacing = 1.85) {
  let seed = 7315;
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  const points = [];
  for (let y=0; y<600; y+=spacing) {
    for (let x=0; x<580; x+=spacing) {
      const px = x + random()*spacing;
      const py = y + random()*spacing;
      const offset = (Math.floor(py)*580 + Math.floor(px))*4;
      if (px>=580 || py>=600 || !pixels[offset+3]) continue;
      const tone = pixels[offset]/255;
      const edge = Math.abs(px-293)/290;
      const fade = Math.min(1, (590-py-edge*22)/100, (294-Math.abs(px-293))/100);
      if (fade < random()) continue;
      const scatter = Math.pow(random(),8) * (py>390 ? 45 : 9);
      const brightness = .75 + .5*random();
      const dark = Math.min(1.08,.09 + Math.pow(tone,1.18)*1.43);
      const light = Math.min(1.06,.15 + Math.pow(1-tone,1.28)*1.22);
      points.push((px+10+scatter*(random()-.5))/600,(py+scatter*(random()-.5))/600,
        dark*brightness*fade,light*brightness*fade,spacing*(.73+.49*random()));
    }
  }
  // A spray at the silhouette connects the shoulders and hair to the opening loop.
  for (let i=0; i<3600; i++) {
    const a = random()*Math.PI*2;
    const r = Math.pow(random(),2);
    const y = .39 + Math.sin(a)*(.32+.19*r);
    const spread = .205 + Math.max(0,y-.57)*.64;
    const x = .50 + Math.cos(a)*(spread+.24*r);
    if (y<.015 || y>.98) continue;
    const intensity = random()*(1-r)*.78;
    points.push(x,y,intensity,intensity,spacing*(.48+random()*.55));
  }
  return new Float32Array(points);
}
