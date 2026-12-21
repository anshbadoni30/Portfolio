// A separate motion field leaves the original portrait samples untouched.
// Distances are in portrait widths. Visit only the cells along the latest
// pointer segment and integrate the particles that are still settling.
const radius = 1/16;
const cells = 16;
const cell = value => Math.max(0, Math.min(cells-1, Math.floor(value*cells)));

export function scatter(field) {
  const count=field.length/5;
  const buckets=Array.from({length:cells*cells},()=>[]);
  const offset=new Float32Array(count*3);
  const velocity=new Float32Array(count*3);
  const direction=new Float32Array(count*3);
  const target=new Float32Array(count*3);
  const rate=new Float32Array(count);
  const active=new Set();
  let seed=8347, last=null, lastStroke=-1;
  const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  for(let i=0;i<count;i++){
    buckets[cell(field[i*5+1])*cells+cell(field[i*5])].push(i);
    const a=rand()*2*Math.PI;
    const amplitude=.14+rand()*.86;
    direction[3*i]=Math.cos(a)*amplitude;
    direction[3*i+1]=Math.sin(a)*amplitude;
    direction[3*i+2]=(rand()-.5)*amplitude;
    rate[i]=13+rand()*15;
  }

  function disturb(pointer) {
    const {x,y,stroke,speed}=pointer;
    const moved=pointer.seq!==last?.seq;
    const trace=moved && stroke===lastStroke;
    const dx=trace?x-last.x:0, dy=trace?y-last.y:0;
    const length=Math.hypot(dx,dy);
    // Scale impulses by the distance covered so high-refresh screens
    // don't inject extra energy for the same gesture.
    const strength=Math.min(1,speed/2.6);
    const impulse=trace ? Math.min(1,length/radius*2.5)*(12+strength*39) : 12;
    const xa=cell(Math.min(x,x-dx)-radius), xb=cell(Math.max(x,x-dx)+radius);
    const ya=cell(Math.min(y,y-dy)-radius), yb=cell(Math.max(y,y-dy)+radius);
    for(let row=ya;row<=yb;row++) for(let col=xa;col<=xb;col++){
      for(const i of buckets[row*cells+col]){
        const u=field[i*5]-x, v=field[i*5+1]-y;
        const t=length?Math.max(0,Math.min(1,-(u*dx+v*dy)/(length*length))):0;
        const distance=Math.hypot(u+t*dx,v+t*dy);
        if(distance>=radius) continue;
        const j=3*i;
        const falloff=1-distance/radius;
        const reach=radius*falloff*(.38+.55*falloff);
        active.add(i);
        // Bias the gust along the stroke. Most motion follows a grain's own
        // seeded direction, so the center stays textured instead of hollow.
        if(moved) {
          const kick=reach*impulse;
          velocity[j]+=kick*(direction[j]+.28*dx/(length+.005));
          velocity[j+1]+=kick*(direction[j+1]+.28*dy/(length+.005));
          velocity[j+2]+=kick*direction[j+2];
        }
        const hold=Math.max(0,1-Math.hypot(u,v)/radius)*radius*1.12;
        for(let k=j;k<j+3;k++) target[k]=direction[k]*hold;
      }
    }
    last=pointer;
    lastStroke=stroke;
  }

  function advance(pointer,dt) {
    if(pointer.down) disturb(pointer);
    else {last=null;lastStroke=-1;}
    let moving=false;
    for(const i of active) {
      // Exact critically damped spring step, independent of frame rate.
      const omega=rate[i], decay=Math.exp(-omega*dt);
      let error=0, held=false;
      for(let j=i*3;j<i*3+3;j++){
        const goal=target[j];
        held ||= goal!==0;
        const diff=offset[j]-goal;
        const c=velocity[j]+omega*diff;
        velocity[j]=(velocity[j]-omega*c*dt)*decay;
        offset[j]=goal+(diff+c*dt)*decay;
        error+=Math.abs(offset[j]-goal)+Math.abs(velocity[j])/omega;
        target[j]=0;
      }
      if(error>.00008) moving=true;
      else if(!held){
        active.delete(i);
        velocity.fill(0,3*i,3*i+3);
        offset.fill(0,3*i,3*i+3);
      }
    }
    return moving;
  }
  return {offset,advance};
}
