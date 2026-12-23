import { readFileSync } from 'node:fs';
import { home } from './home.mjs';
import { layout, resume, profileLink } from './layout.mjs';
import { icon } from './icons.mjs';
import { studies } from './studies.mjs';
import { books, certificates, positions, skills } from './data.mjs';

function about() {
  return `<div class="wrap about inner">
    <h1>About me.</h1>
    <p class="bio-intro">I’m Ansh Badoni, a software engineer from Delhi, India. I work at Tata Consultancy Services, and I studied Computer Science Engineering at Graphic Era University.</p>
    <div class="photographs">
      <a class="photo" href="/media/travel.webp" aria-label="Enlarge the photograph at the domed building">
        <img src="/media/travel-small.webp" width="450" height="600" alt="Ansh standing on the grass in front of a white domed building with arched doorways">
      </a>
      <a class="photo" href="/media/journey.webp" aria-label="Enlarge the photograph at the waterfall">
        <img src="/media/journey-small.webp" width="800" height="600" alt="Ansh beside a black motorcycle on a bridge overlooking a forest waterfall">
      </a>
    </div>
    <dialog class="viewer" aria-label="Enlarged photograph">
      <form method="dialog"><button class="round" aria-label="Close photograph" autofocus>${icon('close')}</button></form>
    </dialog>
    <div class="bio">
      <p>I like working on the parts of software you rarely see. How does a service handle a request? How does an AI assistant find the one paragraph that actually answers a question? That curiosity keeps drawing me back to backend engineering and AI.</p>
      <p>Outside work, I read, travel, trek and go on pilgrimages. My playlists tend to alternate between The Weeknd and Arijit Singh. The transition can be a little abrupt.</p>
      <p>I’m calm by nature, quick with a dry remark, and always interested in hearing someone else’s side of the story.</p>
      <div class="actions"><a class="text-link" href="/work">My work ${icon('diagonal')}</a><a class="text-link" href="/library">My library ${icon('diagonal')}</a></div>
    </div>
  </div>`;
}

const logoNames = {
  Python:'python', 'C++':'cplusplus', Go:'go', Java:'java', HTML:'html5', CSS:'css3', JavaScript:'javascript',
  Flask:'flask', 'Node.js':'nodejs-icon', 'REST APIs':'rest', MCP:'mcp', 'Azure SQL Database':'azuresqldatabase',
  LangChain:'langchain', LangGraph:'langgraph', LangSmith:'langsmith', FAISS:'meta-icon', Chroma:'chroma',
  'Hugging Face':'hugging-face-icon', Ollama:'ollama', OpenAI:'openai', Gemini:'gemini', Claude:'claude',
  TensorFlow:'tensorflow', Keras:'keras', YOLOv8:'ultralytics', 'Azure Web App':'app-services',
  'Azure Container Registry':'container-registries', 'AWS EC2':'aws-ec2', 'AWS CloudWatch':'aws-cloudwatch',
  'Amazon S3':'aws-s3', 'Google Cloud':'googlecloud', Docker:'docker-icon', 'GitHub Actions':'githubactions',
  Git:'git', GitHub:'github', Selenium:'selenium', JUnit:'junit', Jenkins:'jenkins'
};
// Inline the trusted local marks at build time. External SVG <use> can lose
// gradient and mask references on mobile. Each mark is used once on /work.
const sprite = readFileSync(new URL('../public/media/marks.svg', import.meta.url), 'utf8');
const marks = new Map(Array.from(
  sprite.matchAll(/<symbol id="([^"]+)" viewBox="([^"]+)">([\s\S]*?)<\/symbol>/g),
  ([,id,viewBox,art])=>[id, `<svg class="icon mark-${id}" aria-hidden="true" viewBox="${viewBox}">${art}</svg>`]
));
function skillMark(skill) {
  const logo = logoNames[skill];
  if (!logo) return icon(skill==='SQL'?'db':'code');
  if (!marks.has(logo)) throw new Error('Missing skill artwork for '+skill);
  return marks.get(logo);
}

function work() {
  return `<div class="wrap inner work">
    <div class="heading"><h1>Work.</h1>${resume}</div>
    <nav class="index" aria-label="On this page">
      ${['Experience','Projects','Certifications','Stack','Résumé'].map((name,i)=>`<a href="#${i===4?'resume':name.toLowerCase()}">${name}</a>`).join('')}
    </nav>
    <section class="record" id="experience"><h2>Experience</h2>
    ${positions.map(job=>`<article class="row">
      <p class="mono">${job.date}</p>
      <div><h3>${job.role}</h3><p class="org">${job.name} · ${job.place}</p>
        ${job.summary?`<p>${job.summary}</p><p>${job.detail}</p>`:''}
        ${job.link?`<a class="text-link" href="${job.link}">View the book ${icon('diagonal')}</a>`:''}
      </div>
    </article>`).join('')}</section>
    <section id="projects" class="record"><h2>Projects</h2>${studies(true)}</section>
    <section id="certifications" class="record"><h2>Certifications</h2>
      ${certificates.map(([name,issuer,date,url])=>`<a class="row credential" href="${url}"><span class="mono">${date}</span><div><h3>${name}</h3><p>${issuer}</p></div>${icon('diagonal')}</a>`).join('')}
    </section>
    <section class="record" id="stack"><h2>Tech stack</h2>
      ${Object.entries(skills).map(([name,items])=>`<div class="row skills">
        <h3>${name}</h3><ul>${items.map(s=>`<li tabindex="0">${skillMark(s)}${s}</li>`).join('')}</ul>
      </div>`).join('')}
    </section>
    <section id="resume" class="record"><div class="heading"><h2>Résumé</h2>${resume}</div>
      <div class="profiles">${profileLink('GitHub')}${profileLink('LinkedIn')}${profileLink('LeetCode')}</div>
    </section>
  </div>`;
}

export function library(collection=books) {
  return `<div class="wrap inner library">
    <h1>Library.</h1>
    <p class="lead">Reading is how I slow down. Here’s what I’ve finished.</p>
    ${collection.length?'':'<p class="empty">I’ll add my first book here soon.</p>'}
    <ul class="shelf">${collection.map(({title,author,cover,finished,takeaway})=>`<li>
      ${cover?`<div class="book"><img src="${cover}" alt="" decoding="async"></div>`:''}
      <h2>${title}</h2>${author?`<p>${author}</p>`:''}
      ${finished?`<time datetime="${finished}">${finished}</time>`:''}
      ${takeaway?`<p>${takeaway}</p>`:''}
    </li>`).join('')}</ul>
  </div>`;
}

export const pages = {
  '/': ['Home', 'Ansh Badoni, software engineer in Delhi, India. Explore backend systems, AI applications and my journey from school to TCS.', home],
  '/about': ['About', 'Meet Ansh Badoni, a software engineer from Delhi who enjoys reading, trekking and travelling.', about],
  '/work': ['Work', 'Explore Ansh Badoni’s experience, interactive system architecture diagrams, certifications, tech stack and downloadable résumé.', work],
  '/library': ['Library', 'Books Ansh Badoni has read, from biographies to philosophy.', library]
};
export function render(route, origin) {
  const [name,description,content] = pages[route];
  return layout(route,name,description,content(),origin);
}
