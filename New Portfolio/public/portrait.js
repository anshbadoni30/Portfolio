// Acknowledge every frame. A slower GPU cannot accumulate a draw queue.
export function portrait(stage, signal, replayEntrance) {
  if (signal.aborted || !window.OffscreenCanvas || !HTMLCanvasElement.prototype.transferControlToOffscreen) return;
  const canvas = stage.querySelector('canvas');
  const renderer = new Worker(new URL('./renderer.js',import.meta.url),{type:'module'});
  const coarse = matchMedia('(pointer:coarse)').matches;
  let ready=false, busy=false, pending=false;
  const replay = stage.querySelector('button');
  let visible = false, paused = false, frame = 0, last = 0, size = 0;
  let progress = replayEntrance ? 0 : 1;
  const pointer = {x:.5,y:.5,speed:0,stroke:0,seq:0,down:false};
  let sampleTime=0;
  function tick(time) {
    frame = 0;
    if (!visible || paused || document.hidden || !size) return;
    const elapsed = last ? Math.min(60,time-last) : 16;
    last = time;
    progress = Math.min(1,progress+elapsed/2050);
    busy=true;
    renderer.postMessage({progress,size,pointer,dt:elapsed/1000,light:document.documentElement.dataset.theme==='light'});
    if (progress<1) schedule();
  }
  function schedule() {
    if (!ready || busy) { pending=true; return; }
    pending=false;
    if (!frame && visible && !document.hidden && !paused && !signal.aborted) frame = requestAnimationFrame(tick);
  }
  function suspend() {
    cancelAnimationFrame(frame);
    frame = last = 0;
    pointer.down=false;
  }
  const observer = new IntersectionObserver(([entry])=>{
    visible = entry.isIntersecting;
    if (visible) schedule();
    else suspend();
  });
  observer.observe(stage);
  const resize = new ResizeObserver(([entry])=>{
    const ratio = Math.max(1.75,Math.min(devicePixelRatio || 1,coarse?2:2.5));
    size = Math.round(Math.min(1500,entry.contentRect.width*ratio));
    schedule();
  });
  resize.observe(canvas);
  const theme = new MutationObserver(schedule);
  theme.observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
  document.addEventListener('visibilitychange',()=>document.hidden?suspend():schedule(),{signal});
  function disturb(event) {
    const rect = canvas.getBoundingClientRect();
    const x=(event.clientX-rect.left)/rect.width;
    const y=(event.clientY-rect.top)/rect.height;
    const ms=Math.max(4,event.timeStamp-sampleTime);
    if (!pointer.down) pointer.stroke++;
    pointer.speed=pointer.down?1000*Math.hypot(x-pointer.x,y-pointer.y)/ms:0;
    sampleTime=event.timeStamp;
    pointer.x=x;
    pointer.y=y;
    pointer.down=true;
    pointer.seq++;
    schedule();
  }
  function relax() { pointer.down=false; schedule(); }
  canvas.addEventListener('pointermove',disturb,{passive:true,signal});
  canvas.addEventListener('pointerdown',disturb,{passive:true,signal});
  for (const type of ['pointerleave','pointercancel','pointerup']) canvas.addEventListener(type,relax,{signal});
  renderer.onmessage=({data})=>{
    if (data==='fallback') return dispose();
    if (data==='ready') {
      ready=true;
      replay.hidden=false;
    }
    if (data==='painted'||data==='moving') stage.classList.add('rendered');
    busy=false;
    if (pending || data==='ready' || data==='moving') schedule();
    else last=0;
  };
  renderer.onerror=dispose;
  replay.addEventListener('click',()=>{ progress=0; schedule(); },{signal});
  function dispose() {
    if (paused) return;
    paused = true;
    suspend();
    resize.disconnect();
    theme.disconnect();
    observer.disconnect();
    stage.classList.remove('rendered');
    replay.hidden = true;
    renderer.terminate();
    canvas.replaceWith(canvas.cloneNode(false));
  }
  const surface=canvas.transferControlToOffscreen();
  renderer.postMessage({canvas:surface,coarse},[surface]);
  signal.addEventListener('abort',dispose,{once:true});
}
