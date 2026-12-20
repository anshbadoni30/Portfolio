const two = n => String(n).padStart(2,'0');

// Legs follow the grid gutters, including the two branches of the retry loop.
function connection(from,to) {
  const center = node => [node.offsetLeft+node.offsetWidth/2,node.offsetTop+node.offsetHeight/2];
  const [x,y] = center(from);
  const [u,v] = center(to);
  const dx = Math.sign(u-x), dy = Math.sign(v-y);
  if (Math.abs(y-v)<2) return 'M'+(x+dx*from.offsetWidth/2)+' '+y+'H'+(u-dx*(to.offsetWidth/2+3));
  if (Math.abs(x-u)<2) return 'M'+x+' '+(y+dy*from.offsetHeight/2)+'V'+(v-dy*(to.offsetHeight/2+3));
  const mid = (y+v)/2;
  const r = Math.min(9,(Math.abs(y-v)-from.offsetHeight)/4);
  const end = u-dx*to.offsetWidth*.24;
  return 'M'+x+' '+(y+dy*from.offsetHeight/2)+' V'+(mid-dy*r)+
    ' q0 '+(dy*r)+' '+(dx*r)+' '+(dy*r)+' H'+(end-dx*r)+
    ' q'+(dx*r)+' 0 '+(dx*r)+' '+(dy*r)+' V'+(v-dy*(to.offsetHeight/2+3));
}

export function initDiagram(figure,reduced,signal) {
  const get = selector=>figure.querySelector(selector);
  const routes = JSON.parse(get('script').textContent);
  const buttons = [...figure.querySelectorAll('.paths button')];
  const nodes = new Map([...figure.querySelectorAll('.node')].map(node=>[node.dataset.key,node]));
  const edges = new Map([...figure.querySelectorAll('[data-edge]')].map(edge=>[edge.dataset.edge,edge]));
  const packet = get('.packet');
  const map = get('.map');
  const toggle = get('[data-command="play"]');
  const caption = get('.caption');
  let route = Object.keys(routes)[0], step = 0;
  let auto = true, visible = false, playing = false, frame = 0, time = 0, elapsed = 0;
  const hold = 2350, travel = 640;
  const steps = ()=>routes[route];
  const last = ()=>steps().length-1;
  function layout() {
    for (const [key,edge] of edges) {
      const [a,b] = key.split('-');
      edge.setAttribute('d',connection(nodes.get(a),nodes.get(b)));
    }
  }
  function display() {
    const [key,description] = steps()[step];
    buttons.forEach(btn=>btn.setAttribute('aria-pressed',btn.textContent===route));
    for (const [id,node] of nodes) {
      node.setAttribute('aria-pressed',id===key);
      node.classList.toggle('visited',steps().slice(0,step).some(([n])=>n===id));
    }
    for (const [id,edge] of edges) {
      const index = steps().findIndex(([n],i)=>i>0 && id===steps()[i-1][0]+'-'+n);
      edge.classList.toggle('muted',index<0 && !auto);
      edge.classList.toggle('lit',index>0 && index<=step);
    }
    packet.setAttribute('visibility','hidden');
    get('.count').textContent=two(step+1)+' / '+two(last()+1);
    caption.textContent=description;
    get('[data-command="prev"]').disabled=step===0;
    get('[data-command="next"]').disabled=step===last();
  }
  function halt() {
    cancelAnimationFrame(frame);
    frame=time=0;
  }
  function resume() {
    if (!frame && visible && playing && !document.hidden) frame=requestAnimationFrame(tick);
  }
  function play(value) {
    playing=value;
    const label=value?'Pause':'Play';
    toggle.setAttribute('aria-label',label);
    toggle.title=label;
    toggle.classList.toggle('playing',value);
    caption.setAttribute('aria-live',value?'off':'polite');
    if (value) resume();
    else halt();
  }
  function tick(now) {
    frame=0;
    if (time) elapsed+=Math.min(100,now-time);
    time=now;
    if (elapsed>=hold) {
      const t = Math.min(1,(elapsed-hold)/travel);
      const edge=edges.get(steps()[step][0]+'-'+steps()[step+1][0]);
      if (edge && t<1 && !reduced.matches) {
        const point=edge.getPointAtLength(t*t*(3-2*t)*edge.getTotalLength());
        packet.setAttribute('cx',point.x);
        packet.setAttribute('cy',point.y);
        packet.setAttribute('visibility','visible');
      } else {
        elapsed=0;
        step++;
        display();
        if (step===last()) play(false);
      }
    }
    resume();
  }
  function select(index, name=route, run=false) {
    auto=false;
    route=name;
    step=index;
    elapsed=time=0;
    play(run && !reduced.matches);
    display();
  }
  for (const [id,node] of nodes) {
    node.disabled=false;
    node.addEventListener('click',()=>{
      const name=[route,...Object.keys(routes)].find(s=>routes[s].some(([n])=>n===id));
      select(routes[name].findIndex(([n])=>n===id),name);
    },{signal});
  }
  buttons.forEach(button=>button.addEventListener('click',()=>select(0,button.textContent,true),{signal}));
  get('.buttons').addEventListener('click',event=>{
    const command=event.target.closest('button')?.dataset.command;
    auto=false;
    if (command==='next') select(Math.min(last(),step+1));
    if (command==='prev') select(Math.max(0,step-1));
    if (command==='replay' || command==='play' && step===last()) select(0,route,true);
    else if (command==='play') play(!playing);
  },{signal});
  // Start once, then keep the current step through visibility changes.
  const viewport = new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting && entry.intersectionRatio>=.28;
    if (!visible) { halt(); return; }
    if (auto && !reduced.matches) { auto=false; play(true); }
    resume();
  },{threshold:[0,.28]});
  function motionMode() {
    toggle.hidden=reduced.matches;
    if (reduced.matches) select(step);
  }
  get('.paths').hidden=get('.transport').hidden=false;
  layout();
  display();
  motionMode();
  const resize=new ResizeObserver(layout);
  resize.observe(map);
  viewport.observe(map);
  document.addEventListener('visibilitychange',()=>document.hidden?halt():resume(),{signal});
  reduced.addEventListener('change',motionMode,{signal});
  signal.addEventListener('abort',()=>{
    viewport.disconnect();
    resize.disconnect();
    halt();
    play(false);
  },{once:true});
}
