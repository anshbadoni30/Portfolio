export function mountInstrument(figure, signal) {
  if (!('WebGLRenderingContext' in window) || !('ResizeObserver' in window) || !('IntersectionObserver' in window)) return;
  const stage = figure.querySelector('.specimen');
  const canvas = stage.querySelector('canvas');
  const controls = figure.querySelector('.instrument-inputs');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const coarse = matchMedia('(pointer: coarse)').matches;
  const options = { signal };
  let renderer, loading, failed = false, active = true;
  let baseYaw = -0.36, basePitch = 0.47;
  let targetYaw = baseYaw, targetPitch = basePitch, targetCut = 0;
  let yaw = baseYaw, pitch = basePitch, cut = 0, frame = 0, last = 0;
  let width = stage.clientWidth, height = stage.clientHeight;
  let dragging = null, previousX = 0, previousY = 0;
  let pointerOrigin = null;
  controls.hidden = false;
  stage.classList.add('turnable');
  function render(time) {
    frame = 0;
    if (!renderer || !active || document.hidden || !width || !height) return;
    const elapsed = last ? Math.min(50,time-last) : 16;
    const ease = reduced.matches ? 1 : 1-Math.exp(-elapsed/95);
    last = time;
    yaw += (targetYaw-yaw)*ease;
    pitch += (targetPitch-pitch)*ease;
    cut += (targetCut-cut)*ease;
    renderer.draw(width,height,yaw,pitch,cut);
    canvas.hidden = false; stage.classList.add('interactive');
    if (Math.abs(yaw-targetYaw)+Math.abs(pitch-targetPitch)+Math.abs(cut-targetCut) > .0007) frame = requestAnimationFrame(render);
    else last = 0;
  }
  function schedule() {
    if (renderer && !frame && active && !document.hidden && !signal.aborted) frame = requestAnimationFrame(render);
  }
  function freeze() {
    failed = true; cancelAnimationFrame(frame); frame = 0;
    renderer?.dispose(); renderer = null;
    canvas.hidden = true; controls.hidden = true;
    stage.classList.remove('interactive','turnable','dragging');
  }
  // The poster and GPU share an initial pose. Cache input while importing
  // the renderer so the very first gesture also changes the sculpture.
  function activate() {
    if (renderer) return schedule();
    if (loading || failed || signal.aborted) return;
    loading = import('./sculpture.js').then(({ createSculpture }) => {
      if (signal.aborted) return;
      renderer = createSculpture(canvas,coarse);
      if (!renderer) return freeze();
      schedule();
    }).catch(freeze);
  }
  const resize = new ResizeObserver(([entry]) => {
    width = entry.contentRect.width; height = entry.contentRect.height; schedule();
  });
  const exposure = new IntersectionObserver(([entry]) => {
    active = entry.isIntersecting;
    if (active) schedule();
    else { cancelAnimationFrame(frame); frame = 0; last = 0; }
  });
  resize.observe(stage); exposure.observe(stage);
  document.addEventListener('visibilitychange',schedule,options);
  controls.querySelector('button').addEventListener('click', () => {
    baseYaw += Math.PI/4; targetYaw = baseYaw; activate();
  }, options);
  controls.querySelector('input').addEventListener('input', event => {
    targetCut = Number(event.target.value)/100; activate();
  },options);
  stage.addEventListener('pointerdown',event=>{
    if (!event.isPrimary || event.button !== 0 || failed) return;
    dragging = event.pointerId; previousX = event.clientX; previousY = event.clientY;
    stage.setPointerCapture(dragging); stage.classList.add('dragging'); activate();
  },options);
  stage.addEventListener('pointermove',event=>{
    if (failed || !event.isPrimary) return;
    if (dragging === event.pointerId) {
      baseYaw += (event.clientX-previousX)*.009;
      basePitch = Math.max(-1.4,Math.min(1.4,basePitch+(event.clientY-previousY)*.006));
      previousX = event.clientX; previousY = event.clientY;
      targetYaw = baseYaw; targetPitch = basePitch;
    } else if (event.pointerType === 'mouse' && !reduced.matches) {
      if (!pointerOrigin) { pointerOrigin=[event.clientX,event.clientY]; return; }
      if (Math.hypot(event.clientX-pointerOrigin[0],event.clientY-pointerOrigin[1]) < 3) return;
      const rect = stage.getBoundingClientRect();
      targetYaw = baseYaw + ((event.clientX-rect.left)/width-.5)*.24;
      targetPitch = basePitch + ((event.clientY-rect.top)/height-.5)*.16;
    } else return;
    activate();
  },options);
  stage.addEventListener('lostpointercapture',()=>{ dragging=null; stage.classList.remove('dragging'); },options);
  stage.addEventListener('pointerleave',()=>{
    pointerOrigin=null;
    if (dragging === null) { targetYaw=baseYaw; targetPitch=basePitch; schedule(); }
  },options);
  canvas.addEventListener('webglcontextlost',freeze,{ once:true, signal });
  signal.addEventListener('abort',()=>{ resize.disconnect(); exposure.disconnect(); freeze(); },{ once:true });
}
