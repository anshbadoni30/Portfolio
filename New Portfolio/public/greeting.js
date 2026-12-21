const words=[['en','Hi'],['hi','नमस्ते'],['ja','こんにちは'],['fr','Bonjour'],['es','Hola']];

export function greeting(intro,signal) {
  const windowEl=intro.querySelector('.salute');
  const toggle=intro.querySelector('.greeting-toggle');
  const original=windowEl.firstElementChild;
  let current=0, timer, visible=false;
  let paused=sessionPaused();
  const hold=2750;
  function sessionPaused() {
    try {return sessionStorage.getItem('pauseGreeting')==='yes';} catch {return false;}
  }
  const elements=words.map(([lang,label],i)=>{
    if(!i) return original;
    const word=document.createElement('span');
    word.lang=lang;
    word.textContent=label;
    windowEl.append(word);
    return word;
  });
  // Only move the suffix and its control. The name and body never reflow.
  function measure(){
    const width=elements[current].getBoundingClientRect().width;
    intro.style.setProperty('--word-width',width+'px');
  }
  const size=new ResizeObserver(measure);
  function show(index){
    elements.forEach((el,i)=>{
      el.className=i===index?'active':i===current?'out':'';
    });
    current=index;
    measure();
  }
  function schedule(delay=hold){
    clearTimeout(timer);
    if(paused || document.hidden || !visible || signal.aborted) return;
    timer=setTimeout(()=>{
      show((current+1)%words.length);
      schedule(hold+520);
    },delay);
  }
  function sync(){
    toggle.classList.toggle('paused',paused);
    toggle.title=paused?'Resume greetings':'Pause greetings';
    toggle.setAttribute('aria-label',toggle.title);
    schedule();
  }
  toggle.addEventListener('click',()=>{
    paused=!paused;
    try {sessionStorage.setItem('pauseGreeting',paused?'yes':'no');} catch {}
    sync();
  },{signal});
  toggle.hidden=false;
  elements.forEach(word=>size.observe(word));
  show(0);
  sync();
  const observer=new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting;
    schedule();
  });
  observer.observe(intro);
  document.addEventListener('visibilitychange',()=>schedule(),{signal});
  signal.addEventListener('abort',()=>{
    size.disconnect();
    intro.style.removeProperty('--word-width');
    observer.disconnect();
    clearTimeout(timer);
    toggle.hidden=true;
    original.className='';
    windowEl.replaceChildren(original);
  },{once:true});
}
