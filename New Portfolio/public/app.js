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
theme.addEventListener('click',()=>{
  root.classList.add('switching');
  root.dataset.theme = root.dataset.theme==='dark'?'light':'dark';
  try { localStorage.setItem('theme',root.dataset.theme); } catch {}
  labelTheme();
  requestAnimationFrame(()=>requestAnimationFrame(()=>root.classList.remove('switching')));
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

const stage = document.querySelector('.portrait');
const clock = document.querySelector('#local-time');
const time = new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Kolkata',hour:'2-digit',minute:'2-digit'});
let lifetime, animated, interval;
function startMotion(entrance) {
  animated?.abort();
  animated = new AbortController();
  const {signal} = animated;
  if (reduced.matches || !stage || !window.IntersectionObserver || !window.ResizeObserver) return;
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
    labelTheme();
    init(false);
  }
});
