import { icon } from './icons.mjs';
import { email, profiles } from './data.mjs';

const navigation = { '/':'Home', '/about':'About', '/work':'Work', '/library':'Library' };
export const profileLink = label => `<a class="text-link" href="${profiles[label]}">${label} ${icon('diagonal')}</a>`;
export const resume = `<a class="action" download="Ansh-Badoni-Resume.pdf" href="/media/Ansh-Badoni-Resume.pdf">Download résumé ${icon('download')}</a>`;

function header(route) {
  return `<header class="mast wrap" id="top">
    <div class="identity">
      <button class="theme round" aria-label="Switch to light mode" hidden>${icon('moon')}${icon('sun')}</button>
      <a class="brand" href="/" aria-label="ab. Ansh Badoni home">ab<span>.</span></a>
    </div>
    <nav aria-label="Main" id="nav">${Object.entries(navigation).map(([url,name])=>
      `<a href="${url}" ${route===url?'aria-current="page"':''}>${name}</a>`).join('')}</nav>
    <div class="mast-actions">
      <a class="contact-link" href="/#contact">Get in touch ${icon('diagonal')}</a>
      <button hidden class="menu round" aria-controls="nav" aria-expanded="false" aria-label="Open navigation">${icon('menu')}${icon('close')}</button>
    </div>
  </header>`;
}

export function contact() {
  return `<section id="contact" class="wrap contact" aria-labelledby="contact-title">
    <h2 id="contact-title">Get in touch.</h2>
    <p>Have a project in mind or a question about my work?</p>
    <div class="address">
      <a href="mailto:${email}">${email} ${icon('diagonal')}</a>
      <button class="copy round" hidden aria-label="Copy email address">${icon('copy')}</button>
      <small role="status"></small>
    </div>
    <div class="profiles">${profileLink('GitHub')}${profileLink('LinkedIn')}</div>
  </section>`;
}

export function layout(route, title, description, body, origin) {
  const pageTitle = route==='/' ? 'Ansh Badoni — Software Engineer' : title+' — Ansh Badoni';
  return `<!doctype html>
<html lang="en" data-theme="dark">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <meta name="theme-color" content="#090909">
  <title>${pageTitle}</title>
  <meta name="description" content="${description}">
  <meta property="og:type" content="website">
  <meta property="og:title" content="${pageTitle}">
  <meta property="og:description" content="${description}">
  <meta property="og:image" content="${origin}/media/social.png">
  <meta property="og:image:alt" content="Ansh Badoni, software engineer, in monochrome dots">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="icon" href="/favicon.svg">
  <link rel="preload" href="/fonts/geist.woff2" as="font" type="font/woff2" crossorigin>
  <script>document.documentElement.classList.add('js');try { if (localStorage.getItem('theme')==='light') document.documentElement.dataset.theme='light' } catch {}</script>
  <link rel="stylesheet" href="/style.css">
  <script type="module" src="/app.js"></script>
</head>
<body>
  <a href="#main" class="skip">Skip to content</a>
  ${header(route)}
  <main id="main">${body}</main>
  <footer class="wrap"><span>© ${new Date().getFullYear()} Ansh Badoni</span><a href="#top">Back to top ${icon('down')}</a></footer>
</body>
</html>`;
}
