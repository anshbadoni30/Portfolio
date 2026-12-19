import { mountStudies, mountHistory } from './atlas.js';
import { mountInstrument } from './instrument.js';

function mount() {
  const lifetime = new AbortController();
  const { signal } = lifetime;
  const toggle = document.querySelector('.theme-toggle');
  function applyTheme(theme) {
    document.documentElement.dataset.theme = theme;
    const label = theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode';
    toggle.setAttribute('aria-label', label);
    toggle.title = label;
    document.querySelector('meta[name="theme-color"]').content = theme === 'dark' ? '#141513' : '#f1eee5';
  }
  applyTheme(document.documentElement.dataset.theme);
  toggle.addEventListener('click', () => {
    const theme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    applyTheme(theme);
    try { localStorage.setItem('theme', theme); } catch {}
  }, { signal });

  const year = document.querySelector('.year');
  if (year) year.textContent = new Date().getFullYear();
  const links = [...document.querySelectorAll('.dock a[href^="#"]')];
  const sections = links.map(link => document.querySelector(link.hash));
  function trackSection() {
    const marker = window.innerHeight * 0.38;
    let active = 0;
    sections.forEach((section, index) => { if (section.getBoundingClientRect().top <= marker) active = index; });
    links.forEach((link, index) => {
      if (index === active) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  }
  let scrollFrame = 0;
  function scheduleTrack() {
    if (!scrollFrame) scrollFrame = requestAnimationFrame(() => { scrollFrame = 0; trackSection(); });
  }
  if (links.length) {
    trackSection();
    window.addEventListener('hashchange', () => {
      if (location.hash === '#blog') location.replace('/blog');
    }, { signal });
    window.addEventListener('scroll', scheduleTrack, { passive: true, signal });
    window.addEventListener('resize', scheduleTrack, { signal });
  }
  const tools = [...document.querySelectorAll('.tool-row button')];
  for (const button of tools) {
    button.addEventListener('click', () => {
      const selected = !button.classList.contains('selected');
      tools.forEach(item => item.classList.toggle('selected', item === button && selected));
    }, { signal });
    button.addEventListener('blur', () => button.classList.remove('selected'), { signal });
  }

  const studies = document.querySelector('.studies');
  if (studies) mountStudies(studies, signal);
  const history = document.querySelector('.history');
  if (history) mountHistory(history, signal);
  const figure = document.querySelector('.instrument');
  if (figure) mountInstrument(figure, signal);
  if (document.querySelector('#blog-list')) {
    import('./journal.js').then(({ mountJournal }) => {
      if (!signal.aborted) mountJournal(signal);
    });
  }
  window.addEventListener('pagehide', () => {
    cancelAnimationFrame(scrollFrame);
    lifetime.abort();
  }, { once: true });
}
mount();
window.addEventListener('pageshow', event => { if (event.persisted) mount(); });
