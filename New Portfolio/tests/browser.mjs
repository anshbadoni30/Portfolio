import {readFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
import {projects} from '../src/projects.mjs';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE || 'playwright-core');
const base='http://127.0.0.1:'+(process.env.PORT || 3210);
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-background-networking']});
const errors=[];
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
async function page(options={}) {
  const p=await browser.newPage(options);
  p.setDefaultTimeout(7500);
  p.on('pageerror',error=>errors.push(error.message));
  p.on('console',message=>{if(message.type()==='error')errors.push(message.text())});
  p.on('response',res=>{if(res.status()>=400)errors.push(res.url())});
  return p;
}
async function journey(p) {
  await p.waitForSelector('.journey.moving .current');
  await p.evaluate(()=>document.fonts.ready);
  for (const position of [0,.5,1,.5,0,1,0,.5]) {
    const expected=['2026','2021','2010'][position*2];
    await p.evaluate(progress=>{
      const section=document.querySelector('.journey');
      scrollTo({top:section.getBoundingClientRect().top+scrollY+
        progress*(section.offsetHeight-section.firstElementChild.offsetHeight),behavior:'instant'});
    },position);
    await p.waitForFunction(year=>document.querySelector('.rail .current')?.dataset.year===year,expected);
    const [digits,year,centered,date]=await p.evaluate(()=>{
      const current=document.querySelector('.rail .current');
      const center=el=>el.getBoundingClientRect().top+el.offsetHeight/2;
      return [[...document.querySelectorAll('.year b')].filter(el=>Math.abs(center(el)-center(el.parentNode))<1).map(el=>el.textContent).join(''),
        current.dataset.year,Math.abs(center(current)-center(document.querySelector('.window')))<2,
        current.querySelector('.mono').textContent===document.querySelector('.period').textContent];
    });
    assert.deepEqual([digits,year,centered,date],[expected,expected,true,true]);
  }
  await p.focus('.progress button:last-child');
  await p.keyboard.press('ArrowRight');
  await p.waitForFunction(()=>document.querySelector('.rail .current')?.dataset.year==='2010');
  assert.equal(await p.getAttribute('.current','data-year'),'2010');
}
async function routes(p,full=false) {
  for (const {id,routes} of projects.filter(project=>full || project.featured)) {
    const section=p.locator('#'+id);
    const edges=await section.locator('[data-edge]').evaluateAll(edges=>edges.map(edge=>edge.getTotalLength()));
    assert.ok(edges.every(n=>n>5));
    for (const [name,steps] of Object.entries(routes)) {
      await section.locator('.paths').getByText(name,{exact:true}).click();
      for (const [i,[key,description]] of steps.entries()) {
        if(i) await section.locator('[data-command=next]').click();
        assert.equal(await section.locator('.caption').textContent(),description);
        assert.equal(await section.locator('.node[aria-pressed=true]').getAttribute('data-key'),key);
      }
      await section.locator('[data-command=prev]').click();
      await section.locator('[data-command=replay]').click();
      assert.equal(await section.locator('.caption').textContent(),steps[0][1]);
    }
  }
}
try {
  const desktop=await page({viewport:{width:1440,height:900},permissions:['clipboard-read','clipboard-write']});
  await desktop.goto(base);
  await desktop.waitForSelector('.portrait.rendered');
  await desktop.waitForSelector('.salute .active[lang=hi]');
  assert.deepEqual(await desktop.locator('.salute span').evaluateAll(words=>words.map(word=>word.lang)),['en','hi','ja','fr','es']);
  await desktop.click('.greeting-toggle');
  assert.equal(await desktop.getAttribute('.greeting-toggle','aria-label'),'Resume greetings');
  await wait(1600);
  const canvas=desktop.locator('.face canvas');
  const before=await canvas.screenshot();
  await canvas.hover();
  await wait(360);
  assert.ok(!before.equals(await canvas.screenshot()));
  await desktop.mouse.move(1,1);
  await desktop.click('.portrait button');
  await wait(550);
  assert.ok(!before.equals(await canvas.screenshot()));
  assert.equal(await desktop.getAttribute('.salute .active','lang'),'hi');
  await desktop.click('.greeting-toggle');
  await desktop.click('.hero .action');
  await desktop.waitForSelector('#events .playing');
  await desktop.waitForSelector('#events .packet[visibility=visible]');
  await desktop.click('#events [data-command=play]');
  const caption=await desktop.textContent('#events .caption');
  await wait(700);
  assert.equal(await desktop.textContent('#events .caption'),caption);
  await desktop.focus('[data-key=duplicate]');
  await desktop.keyboard.press('Enter');
  assert.equal(await desktop.textContent('#events .paths [aria-pressed=true]'),'Repeat');
  await journey(desktop);
  await desktop.click('.copy');
  await desktop.waitForFunction(()=>document.querySelector('.address small').textContent==='Email copied');
  assert.equal(await desktop.evaluate(()=>navigator.clipboard.readText()),'ab.anshbadoni@gmail.com');
  await desktop.goto(base+'/work#insurance');
  await wait(900);
  assert.ok(Math.abs((await desktop.locator('#insurance').boundingBox()).y)<45,'project deep link');
  const [download]=await Promise.all([desktop.waitForEvent('download'),desktop.locator('[download]').first().click()]);
  assert.ok((await readFile(await download.path())).equals(await readFile(new URL('../public/media/Ansh-Badoni-Resume.pdf',import.meta.url))));
  const python=desktop.locator('.skills li').first();
  await python.hover();
  await desktop.waitForFunction(()=>getComputedStyle(document.querySelector('.skills li svg')).transform!=='none');
  await desktop.mouse.move(1,1);
  await python.focus();
  await desktop.keyboard.press('Tab');
  assert.ok(await desktop.locator('.skills li').nth(1).evaluate(el=>el.matches(':focus-visible')));
  console.log('Desktop portrait, greetings, playback, journey, skills, copy and download passed');
  await desktop.goto(base+'/about');
  for(const photo of await desktop.locator('.photo').all()){
    await photo.hover();
    await desktop.waitForSelector('.photo.tilting');
    await photo.focus();
    await desktop.keyboard.press('Enter');
    await desktop.waitForSelector('dialog[open] img');
    await desktop.waitForFunction(()=>document.querySelector('dialog img')?.naturalWidth>800);
    assert.equal(await desktop.getAttribute('dialog img','src'),await photo.evaluate(a=>a.href));
    await desktop.keyboard.press('Escape');
    await desktop.waitForSelector('dialog',{state:'hidden'});
  }
  await desktop.close();

  const mobile=await page({viewport:{width:390,height:844},hasTouch:true,isMobile:true});
  await mobile.goto(base);
  await mobile.waitForSelector('.portrait.rendered');
  await wait(2800);
  const face=mobile.locator('.face canvas');
  const initial=await face.screenshot();
  const box=await face.boundingBox();
  const cdp=await mobile.context().newCDPSession(mobile);
  await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:box.x+box.width/2,y:box.y+box.height/2}]});
  await wait(330);
  assert.ok(!initial.equals(await face.screenshot()));
  await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  await mobile.tap('.theme');
  await mobile.waitForFunction(()=>document.documentElement.dataset.theme==='light');
  await mobile.evaluate(()=>{
    const theme=document.querySelector('.theme');
    theme.click();
    theme.click();
  });
  await mobile.waitForFunction(()=>!document.documentElement.style.getPropertyValue('--theme-range'));
  assert.equal(await mobile.getAttribute('html','data-theme'),'light');
  await mobile.tap('button.menu');
  await mobile.keyboard.press('Escape');
  assert.equal(await mobile.getAttribute('button.menu','aria-expanded'),'false');
  await mobile.tap('button.menu');
  await mobile.tap('#nav a[href="/about"]');
  await mobile.waitForURL(base+'/about');
  await mobile.reload();
  assert.equal(await mobile.getAttribute('html','data-theme'),'light');
  await mobile.goBack();
  await mobile.waitForSelector('.journey.moving .current');
  await mobile.goto(base+'/about');
  await mobile.locator('.photo').last().tap();
  await mobile.waitForSelector('dialog[open] img');
  await mobile.tap('dialog button');
  await mobile.waitForSelector('dialog',{state:'hidden'});
  await mobile.tap('.contact-link');
  await mobile.waitForURL(base+'/#contact');
  await mobile.waitForFunction(()=>document.querySelector('#contact')?.getBoundingClientRect().top<400);
  await journey(mobile);
  await mobile.emulateMedia({reducedMotion:'reduce'});
  await mobile.waitForSelector('.readout',{state:'hidden'});
  assert.equal(await mobile.locator('.rail article').count(),3);
  await routes(mobile);
  await mobile.waitForSelector('.greeting-toggle',{state:'hidden'});
  assert.equal(await mobile.locator('.salute').textContent(),'Hi');
  await mobile.goto(base+'/work');
  await mobile.waitForSelector('html.interactive');
  await routes(mobile,true);
  await mobile.emulateMedia({reducedMotion:'no-preference'});
  await mobile.goto(base+'/work#stack');
  await mobile.waitForSelector('html.interactive');
  const last=mobile.locator('.skills li').last();
  await last.tap();
  assert.ok(await last.evaluate(el=>el.classList.contains('tapped')));
  await mobile.waitForSelector('.skills .tapped',{state:'detached'});
  await mobile.goto(base+'/library');
  assert.equal(await mobile.locator('.book img').count(),4);
  assert.ok(await mobile.locator('.book img').evaluateAll(list=>list.every(img=>img.naturalWidth>0)));
  assert.equal(await mobile.locator('.book img').last().getAttribute('src'),'/media/bhagavad-gita.webp');
  await mobile.close();
  console.log('Touch, theme, keyboard, reverse scrolling and all instant-mode traces passed');

  const fallback=await page({viewport:{width:320,height:650}});
  await fallback.addInitScript(()=>{window.WebGLRenderingContext=undefined});
  await fallback.goto(base);
  await wait(550);
  assert.ok(await fallback.locator('.negative img').isVisible());
  assert.ok(await fallback.locator('.portrait button').isHidden());
  await fallback.close();
  const basic=await page({javaScriptEnabled:false,viewport:{width:320,height:568}});
  await basic.goto(base);
  assert.equal(await basic.locator('.rail article:visible').count(),3);
  assert.equal(await basic.locator('#nav a:visible').count(),4);
  await basic.locator('summary').first().click();
  assert.ok(await basic.locator('ol').first().isVisible());
  for (const path of ['/blog','/api/blog','/journal','/app.mjs','/.env']) {
    assert.equal((await basic.request.get(base+path)).status(),404);
  }
  assert.deepEqual(errors,[]);
  console.log('No-script, graphics fallback, removed paths and browser error checks passed');
} finally { await browser.close() }
