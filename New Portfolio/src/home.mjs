import { icon } from './icons.mjs';
import { journey } from './data.mjs';
import { studies } from './studies.mjs';
import { contact } from './layout.mjs';

function hero() {
  return `<section class="hero wrap" aria-labelledby="hello">
    <div class="hero-copy">
      <div class="intro">
        <h1 id="hello" aria-label="Hi, I’m Ansh Badoni."><span class="greeting"><span class="salute" aria-hidden="true"><span lang="en">Hi</span></span><span class="suffix">, I’m</span></span> Ansh Badoni.</h1>
        <button class="greeting-toggle" hidden aria-label="Pause greetings" title="Pause greetings">${icon('pause')}${icon('play')}</button>
      </div>
      <p>I’m a <strong>software engineer</strong> in Delhi, India. <br>I build backend systems and AI applications.</p>
      <div class="actions">
        <a class="action" href="#projects">Selected work ${icon('down')}</a>
        <a class="text-link" href="/about">About me ${icon('diagonal')}</a>
      </div>
    </div>
    <figure class="portrait" aria-label="Point cloud portrait of Ansh Badoni">
      <div class="face">
        <picture class="negative"><source media="(max-width:900px)" srcset="/media/dark-small.webp">
          <img src="/media/portrait-dark.webp" width="1200" height="1200" alt="" fetchpriority="high"></picture>
        <picture class="positive"><source media="(max-width:900px)" srcset="/media/light-small.webp">
          <img src="/media/portrait-light.webp" width="1200" height="1200" alt="" loading="lazy"></picture>
        <canvas aria-hidden="true"></canvas>
      </div>
      <span class="cross tl"></span><span class="cross tr"></span>
      <span class="cross bl"></span><span class="cross br"></span>
      <button class="round" hidden aria-label="Replay portrait animation" title="Replay portrait">${icon('replay')}</button>
    </figure>
    <div class="hero-foot mono">
      <a href="#projects">${icon('down')} Scroll to explore</a>
      <span>${icon('globe')} Delhi, IN <time id="local-time"></time></span>
    </div>
  </section>`;
}

function timeline() {
  const digits = journey[0].year.split('').map(n=>`<span><b>${n}</b><b></b></span>`).join('');
  const ticks = Array.from({length:72},(_,i)=>`<i style="--angle:${i*5}deg"></i>`).join('');
  return `<section class="journey" id="journey" aria-label="Work and education">
    <div class="pinned wrap">
      <div class="dial">
        <div class="ticks" aria-hidden="true">${ticks}</div>
        <p class="mono">My journey</p>
        <h2>Let’s go back in time.</h2>
        <div class="readout" hidden>
          <div class="year" aria-hidden="true">${digits}</div>
          <p class="period mono"></p>
          <div class="progress"><span class="mono"></span><div class="track"><i></i></div>
            <button class="round" aria-label="More recent milestone">${icon('prev')}</button>
            <button class="round" aria-label="Earlier milestone">${icon('next')}</button>
          </div>
        </div>
      </div>
      <div class="window"><div class="rail">
        ${journey.map(item=>`<article data-year="${item.year}">
          <p class="mono">${item.date}</p><h3>${item.name}</h3>
          <p>${item.role}</p><p>${item.place}</p>${item.note?`<p>${item.note}</p>`:''}
        </article>`).join('')}
      </div></div>
    </div>
  </section>`;
}

export function home() {
  return `${hero()}<section id="projects" class="wrap section">
    <div class="heading"><h2>Selected work</h2><a class="text-link" href="/work">All work ${icon('diagonal')}</a></div>
    ${studies()}
  </section>${timeline()}${contact()}`;
}
