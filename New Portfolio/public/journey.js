const clamp = value => Math.max(0,Math.min(1,value));
const smooth = value => value*value*(3-2*value);

export function journey(section,signal) {
  const pin = section.querySelector('.pinned');
  const panel = section.querySelector('.readout');
  const rail = section.querySelector('.rail');
  const items = [...rail.querySelectorAll('article')];
  const digits = [...panel.querySelectorAll('.year span')];
  const date = panel.querySelector('.period');
  const count = panel.querySelector('.progress span');
  const fill = panel.querySelector('.track i');
  const [prev,next] = panel.querySelectorAll('button');
  const ticks = pin.querySelector('.ticks');
  const sizeLimit = matchMedia('(max-height:550px)');
  let active = -1, frame = 0, start, span, stride, previous;
  const last = items.length-1;

  // One scroll range per pair. Hold both endpoints briefly around each transition.
  function draw() {
    frame = 0;
    if (!span) return;
    const raw = clamp((scrollY-start)/span)*last;
    if (raw === previous) return;
    previous = raw;
    const from = Math.min(last-1,Math.floor(raw));
    const amount = smooth(clamp((raw-from-.22)/.56));
    const progress = from+amount;
    const current = Math.round(progress);
    rail.style.transform = 'translate3d(0,'+(-stride*progress)+'px,0)';
    fill.style.transform = 'scaleX('+((1+raw)/items.length)+')';
    ticks.style.transform = 'rotate('+(-raw*42)+'deg)';
    digits.forEach((digit,index)=>{
      const a = items[from].dataset.year[index];
      const b = items[from+1].dataset.year[index];
      const [first,second] = digit.children;
      if (first.textContent!==a) first.textContent=a;
      if (second.textContent!==b) second.textContent=b;
      const offset = a===b ? 0 : amount*100;
      first.style.transform='translateY('+offset+'%)';
      second.style.transform='translateY('+(offset-100)+'%)';
    });
    if (current!==active) {
      active=current;
      items.forEach((item,i)=>item.classList.toggle('current',i===active));
      date.textContent=items[active].querySelector('.mono').textContent;
      count.textContent='0'+(active+1)+' / 0'+items.length;
      prev.disabled=active===0;
      next.disabled=active===last;
    }
  }
  function schedule() { if (!frame && span) frame=requestAnimationFrame(draw); }
  function measure() {
    const enabled = !sizeLimit.matches;
    section.classList.toggle('moving',enabled);
    panel.hidden=!enabled;
    span=0;
    if (!enabled) { rail.style.transform=''; return; }
    start=section.getBoundingClientRect().top+scrollY;
    span=section.offsetHeight-pin.offsetHeight;
    stride=items[1].offsetTop-items[0].offsetTop;
    previous=undefined;
    schedule();
  }
  function seek(index) {
    if (span) window.scrollTo({top:start+span*clamp(index/last),behavior:'smooth'});
  }
  prev.addEventListener('click',()=>seek(active-1),{signal});
  next.addEventListener('click',()=>seek(active+1),{signal});
  panel.addEventListener('keydown',event=>{
    if (!['ArrowLeft','ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    seek(active+(event.key==='ArrowRight'?1:-1));
  },{signal});
  measure();
  const observer = new ResizeObserver(measure);
  observer.observe(document.body);
  observer.observe(pin);
  window.addEventListener('scroll',schedule,{passive:true,signal});
  window.addEventListener('resize',measure,{passive:true,signal});
  signal.addEventListener('abort',()=>{
    observer.disconnect();
    cancelAnimationFrame(frame);
    section.classList.remove('moving');
    rail.style.transform=ticks.style.transform='';
    panel.hidden=true;
  },{once:true});
}
