const toggle = document.querySelector('.theme-toggle');
function setThemeLabel() { const dark = document.documentElement.dataset.theme === 'dark'; toggle.setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode'); toggle.title = dark ? 'Switch to light mode' : 'Switch to dark mode'; }
setThemeLabel();
toggle.addEventListener('click', () => { const theme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'; document.documentElement.dataset.theme = theme; try { localStorage.setItem('theme', theme); } catch (_) {} setThemeLabel(); });
const year = document.querySelector('#year');
if (year) year.textContent = new Date().getFullYear();

// Keep each hover target stationary while its letter animates.
for (const snippet of document.querySelectorAll('.code-texture > span')) {
  for (const node of [...snippet.childNodes]) {
    if (node.nodeType !== Node.TEXT_NODE) continue;
    const letters = document.createDocumentFragment();
    for (const character of node.textContent) {
      if (/\s/u.test(character)) {
        letters.append(character);
        continue;
      }
      const target = document.createElement('i');
      const glyph = document.createElement('b');
      glyph.textContent = character;
      target.append(glyph);
      letters.append(target);
    }
    node.replaceWith(letters);
  }
}
// One portrait travels between its two layout slots as the visitor scrolls.
const portrait = document.querySelector('.portrait');
const portraitHome = document.querySelector('.portrait-home-slot');
const portraitIntro = document.querySelector('.portrait-intro-slot');
if (portrait && portraitHome && portraitIntro) {
  document.body.append(portrait);
  portrait.classList.add('shared-portrait');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let portraitFrame = 0;
  let displayedProgress = null;
  let lastFrameTime = null;
  function updatePortrait(time) {
    portraitFrame = 0;
    const from = portraitHome.getBoundingClientRect();
    const to = portraitIntro.getBoundingClientRect();
    const destinationScroll = window.scrollY + to.top + to.height / 2 - window.innerHeight / 2;
    const targetProgress = Math.max(0, Math.min(1, window.scrollY / Math.max(1, destinationScroll)));
    if (displayedProgress === null || reducedMotion.matches) displayedProgress = targetProgress;
    else {
      const elapsed = Math.min(50, lastFrameTime === null ? 16 : time - lastFrameTime);
      displayedProgress += (targetProgress - displayedProgress) * (1 - Math.exp(-elapsed / 140));
      if (Math.abs(targetProgress - displayedProgress) < 0.001) displayedProgress = targetProgress;
    }
    lastFrameTime = time;
    const eased = displayedProgress * displayedProgress * (3 - 2 * displayedProgress);
    const mix = (a, b) => a + (b - a) * eased;
    portrait.style.left = `${mix(from.left, to.left)}px`;
    portrait.style.top = `${mix(from.top, to.top)}px`;
    portrait.style.width = `${mix(from.width, to.width)}px`;
    portrait.style.height = `${mix(from.height, to.height)}px`;
    portrait.style.transform = `perspective(1100px) rotateY(${reducedMotion.matches ? 0 : eased * 360}deg)`;
    portrait.style.visibility = mix(from.bottom, to.bottom) < 0 || mix(from.top, to.top) > window.innerHeight ? 'hidden' : 'visible';
    if (displayedProgress !== targetProgress) portraitFrame = requestAnimationFrame(updatePortrait);
    else lastFrameTime = null;
  }
  function schedulePortrait() { if (!portraitFrame) portraitFrame = requestAnimationFrame(updatePortrait); }
  window.addEventListener('scroll', schedulePortrait, { passive: true });
  window.addEventListener('resize', schedulePortrait);
  reducedMotion.addEventListener?.('change', schedulePortrait);
  portraitFrame = requestAnimationFrame(updatePortrait);
}
// Reveal content only when motion is enabled and the observer is available.
if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const targets = document.querySelectorAll('.section-heading, .about-copy, .about-monogram, .section-top, .stack-col, .project-card, .timeline-item, .contact > *');
  const observer = new IntersectionObserver((entries, currentObserver) => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        currentObserver.unobserve(entry.target);
      }
    }
  }, { threshold: 0.12 });
  for (const [index, target] of targets.entries()) {
    target.classList.add('reveal');
    if (target.classList.contains('skill') || target.classList.contains('project-card')) target.style.setProperty('--reveal-delay', `${(index % 3) * 75}ms`);
    observer.observe(target);
  }
}
const timeline = document.querySelector('.timeline');
if (timeline && 'IntersectionObserver' in window) {
  const timelineObserver = new IntersectionObserver(([entry]) => {
    timeline.classList.toggle('timeline-in-view', entry.isIntersecting);
  }, { threshold: 0.15 });
  timelineObserver.observe(timeline);
}
const blogList = document.querySelector('#blog-list');
const blogForm = document.querySelector('#blog-form');
const blogStatus = document.querySelector('#blog-status');
// Re-run the left-to-right reveal whenever blog text enters the viewport.
const blogTextObserver = 'IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches
  ? new IntersectionObserver(entries => { for (const entry of entries) entry.target.classList.toggle('blog-text-visible', entry.isIntersecting); }) : null;
function observeBlogText() {
  if (!blogTextObserver) return;
  for (const element of blogList.querySelectorAll('.blog-empty, .blog-post h3, .blog-post time, .blog-post p')) { element.classList.add('blog-text-reveal'); blogTextObserver.observe(element); }
}
function displayPosts(posts) {
  blogTextObserver?.disconnect();
  blogList.replaceChildren();
  if (!posts.length) { const empty = document.createElement('p'); empty.className = 'blog-empty'; empty.textContent = 'New writing will appear here soon.'; blogList.append(empty); observeBlogText(); return; }
  for (const post of posts) {
    const article = document.createElement('article'); article.className = 'blog-post';
    const title = document.createElement('h3'); title.textContent = post.title;
    const date = document.createElement('time'); date.dateTime = post.createdAt; date.textContent = new Date(post.createdAt).toLocaleDateString(undefined, {year:'numeric',month:'long',day:'numeric'});
    const body = document.createElement('p'); body.textContent = post.body;
    article.append(title, date, body); blogList.append(article);
  }
  observeBlogText();
}
async function loadPosts() { const response = await fetch('/api/blog', {cache:'no-store'}); if (!response.ok) throw new Error('Could not load posts.'); const data = await response.json(); displayPosts(Array.isArray(data.posts) ? data.posts : []); }
if (blogList) {
  observeBlogText();
  loadPosts().catch(() => { blogList.textContent = 'Posts are temporarily unavailable.'; });
}
blogForm?.addEventListener('submit', async event => {
  event.preventDefault(); const button = blogForm.querySelector('button'); button.disabled = true; blogStatus.textContent = 'Posting…';
  try {
    const response = await fetch('/api/blog', {method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({title:blogForm.elements.title.value, body:blogForm.elements.body.value, password:blogForm.elements.password.value})});
    const result = await response.json(); if (!response.ok) throw new Error(result.error || 'Could not publish post.');
    blogForm.reset(); await loadPosts(); blogStatus.textContent = 'Post published.';
  } catch (error) { blogStatus.textContent = error.message || 'Could not publish post.'; }
  finally { button.disabled = false; }
});
