const root = document.documentElement;
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const theme = document.querySelector('.theme');
const menu = document.querySelector('.menu');
const nav = document.querySelector('#nav');

function labelTheme() {
  const dark = root.dataset.theme === 'dark';
  theme.setAttribute('aria-label',dark?'Switch to light mode':'Switch to dark mode');
  document.querySelector('meta[name="theme-color"]').content = dark ? '#090909' : '#fafafa';
}
theme.hidden = menu.hidden = false;
labelTheme();
function applyTheme(next) {
  root.classList.add('switching');
  root.dataset.theme = next;
  try { localStorage.setItem('theme',next); } catch {}
  labelTheme();
  requestAnimationFrame(()=>requestAnimationFrame(()=>root.classList.remove('switching')));
}

let transition;
let requestedTheme = root.dataset.theme;
theme.addEventListener('click',()=>{
  const next = requestedTheme = requestedTheme==='dark'?'light':'dark';
  transition?.skipTransition();
  if (reduced.matches || !document.startViewTransition) {
    applyTheme(next);
    return;
  }
  const rect=theme.getBoundingClientRect();
  const x=rect.left+rect.width/2;
  const y=rect.top+rect.height/2;
  // Measure the farthest corner from the icon, even on a narrow screen.
  const range=Math.hypot(Math.max(x,innerWidth-x),Math.max(y,innerHeight-y));
  root.style.setProperty('--theme-center',x+'px '+y+'px');
  root.style.setProperty('--theme-range',Math.ceil(range)+'px');
  const reveal=document.startViewTransition(()=>applyTheme(next));
  transition=reveal;
  // A second click can cancel the snapshot before it is ready. The update
  // still runs and finished still resolves, even when the animation is skipped.
  reveal.ready.catch(()=>{});
  reveal.finished.finally(()=>{
    if (transition!==reveal) return;
    transition=null;
    root.style.removeProperty('--theme-center');
    root.style.removeProperty('--theme-range');
  });
});

function showMenu(open) {
  menu.setAttribute('aria-expanded',String(open));
  menu.setAttribute('aria-label',open?'Close navigation':'Open navigation');
  nav.classList.toggle('open',open);
}
menu.addEventListener('click',()=>{
  const open = !nav.classList.contains('open');
  showMenu(open);
  if (open) nav.querySelector('a').focus({preventScroll:true});
});
document.addEventListener('keydown',event=>{
  if (event.key==='Escape' && nav.classList.contains('open')) { showMenu(false); menu.focus(); }
});
document.addEventListener('click',event=>{ if (!menu.contains(event.target)) showMenu(false); });
document.addEventListener('focusin',event=>{
  if (!nav.contains(event.target) && !menu.contains(event.target)) showMenu(false);
});
matchMedia('(max-width: 700px)').addEventListener('change',()=>showMenu(false));

const copy = document.querySelector('.copy');
if (copy && navigator.clipboard?.writeText) {
  copy.hidden = false;
  let timer;
  copy.addEventListener('click',async()=>{
    const status = copy.nextElementSibling;
    const email = copy.previousElementSibling.textContent.trim();
    try {
      await navigator.clipboard.writeText(email);
      status.textContent = 'Email copied';
    } catch { status.textContent = 'Select the address to copy it.'; }
    clearTimeout(timer);
    timer = setTimeout(()=>{ status.textContent = ''; },2400);
  });
}

// Keep the hit area still. Only the image follows the pointer.
const viewer = document.querySelector('.viewer');
if (viewer && typeof viewer.showModal==='function') {
  const photos = document.querySelectorAll('.photo');
  for (const link of photos) {
    const photo = link.querySelector('img');
    const release = ()=>{
      photo.style.removeProperty('--tilt-x');
      photo.style.removeProperty('--tilt-y');
      photo.style.removeProperty('--shift');
      link.classList.remove('tilting');
    };
    link.addEventListener('pointermove',event=>{
      if (reduced.matches || event.pointerType==='touch') return;
      const rect = link.getBoundingClientRect();
      const x = (event.clientX-rect.left)/rect.width-.5;
      const y = (event.clientY-rect.top)/rect.height-.5;
      photo.style.setProperty('--tilt-x',(-y*7)+'deg');
      photo.style.setProperty('--tilt-y',(x*9)+'deg');
      photo.style.setProperty('--shift',(x*9)+'px');
      link.classList.add('tilting');
    },{passive:true});
    link.addEventListener('pointerleave',release);
    link.addEventListener('pointercancel',release);
    link.addEventListener('click',event=>{
      if(event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      release();
      const enlarged = photo.cloneNode();
      enlarged.removeAttribute('style');
      // Keep the quick preview available when the full photograph is slow.
      enlarged.addEventListener('error',()=>{ enlarged.src=photo.src; },{once:true});
      enlarged.src=link.href;
      viewer.querySelector('img')?.remove();
      viewer.append(enlarged);
      viewer.showModal();
    });
  }
  viewer.addEventListener('click',event=>{
    if(event.target===viewer) viewer.close();
  });
}

const stage = document.querySelector('.portrait');
const clock = document.querySelector('#local-time');
const time = new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Kolkata',hour:'2-digit',minute:'2-digit'});
let lifetime, animated, interval;
function startMotion(entrance) {
  animated?.abort();
  animated = new AbortController();
  const {signal} = animated;
  if (reduced.matches || !stage || !window.IntersectionObserver || !window.ResizeObserver) return;
  import('./greeting.js').then(({greeting})=>{
    if (!signal.aborted) greeting(document.querySelector('.intro'),signal);
  }).catch(()=>{ /* Leave the initial English greeting in place. */ });
  const section=document.querySelector('.journey');
  section.classList.toggle('moving',!matchMedia('(max-height:550px)').matches);
  import('./journey.js').then(({journey})=>{
    if (!signal.aborted) journey(section,signal);
  }).catch(()=>section.classList.remove('moving'));
  if (navigator.connection?.saveData || navigator.deviceMemory <= 1 || !window.WebGLRenderingContext) return;
  const observer = new IntersectionObserver(([entry])=>{
    if (!entry.isIntersecting || signal.aborted) return;
    observer.disconnect();
    import('./portrait.js').then(({portrait})=>portrait(stage,signal,entrance && scrollY<100))
      .catch(()=>{ /* The static halftone remains visible when graphics are unavailable. */ });
  });
  observer.observe(stage);
  signal.addEventListener('abort',()=>observer.disconnect(),{once:true});
}

function init(entrance) {
  lifetime = new AbortController();
  const {signal} = lifetime;
  if (clock) {
    const update = ()=>{ clock.textContent=time.format(new Date())+' IST'; };
    update();
    interval = setInterval(update,15000);
  }
  // Use a brief touch response instead of a sticky emulated hover.
  const skills = document.querySelector('#stack');
  if (skills) {
    let active, timer;
    const reset = ()=>{
      clearTimeout(timer);
      active?.classList.remove('tapped');
      active = null;
    };
    skills.addEventListener('pointerdown',event=>{
      if(event.pointerType==='mouse' || reduced.matches) return;
      reset();
      active=event.target.closest('li');
      active?.classList.add('tapped');
      timer=setTimeout(reset,460);
    },{signal});
    skills.addEventListener('pointercancel',reset,{signal});
    signal.addEventListener('abort',reset,{once:true});
  }
  startMotion(entrance);
  reduced.addEventListener('change',()=>startMotion(false),{signal});
  const diagrams = document.querySelectorAll('.diagram');
  if (!diagrams.length || !window.ResizeObserver || !window.IntersectionObserver) return;
  return import('./diagram.js').then(({initDiagram})=>{
    if (!signal.aborted) diagrams.forEach(figure=>initDiagram(figure,reduced,signal));
  });
}
// Resolve direct links after the controls and fonts have their final dimensions.
const initialHash = location.hash;
const navigation = performance.getEntriesByType('navigation')[0];
Promise.allSettled([init(true),document.fonts.ready]).then(()=>{
  if (initialHash && location.hash===initialHash && navigation?.type==='navigate') {
    document.getElementById(initialHash.slice(1))?.scrollIntoView({behavior:'instant'});
  }
  root.classList.add('interactive');
});
window.addEventListener('pagehide',()=>{
  showMenu(false);
  lifetime.abort();
  animated.abort();
  clearInterval(interval);
});
window.addEventListener('pageshow',event=>{
  if (event.persisted) {
    try { root.dataset.theme = localStorage.getItem('theme')==='light'?'light':'dark'; } catch {}
    requestedTheme=root.dataset.theme;
    labelTheme();
    init(false);
  }
});
