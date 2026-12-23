import { projects } from './projects.mjs';
import { icon } from './icons.mjs';

function diagram(project) {
  const {id, nodes, links, routes} = project;
  const controls = [['prev','Previous step'],['play','Play'],['next','Next step'],['replay','Replay']];
  const nodeButtons = Object.entries(nodes).map(([key,[name,label,symbol,x,y,u,v]]) =>
    `<button class="node" data-key="${key}" style="--x:${x+1};--y:${y+1};--u:${u+1};--v:${v+1}" disabled>
       ${icon(symbol)}<span>${name}<small>${label}</small></span>
    </button>`).join('');
  const alternatives = Object.entries(routes).map(([name,steps])=>
    `<h4>${name}</h4><ol>${steps.map(([key,caption])=>`<li><strong>${nodes[key][0]}</strong> — ${caption}</li>`).join('')}</ol>`).join('');
  return `<figure class="diagram" aria-label="${project.name} architecture">
    <div class="diagram-top"><figcaption>${project.diagram}</figcaption>
      <div class="paths" hidden>${Object.keys(routes).map(name=>`<button type="button">${name}</button>`).join('')}</div>
    </div>
    <div class="map">
      <svg class="links" aria-hidden="true">
        <defs><marker id="tip-${id}" markerWidth="6" markerHeight="7" refX="5" refY="3" orient="auto"><path d="M0 0 5 3 0 6" fill="none" stroke="currentColor"/></marker></defs>
        ${links.map(([a,b])=>`<path data-edge="${a}-${b}" marker-end="url(#tip-${id})"/>`).join('')}
        <circle class="packet" r="3" visibility="hidden"/>
      </svg>
      ${nodeButtons}
    </div>
    <div class="transport" hidden>
      <div class="buttons">${controls.map(([name,label])=>`<button class="round" data-command="${name}" aria-label="${label}" title="${label}">${icon(name)}${name==='play'?icon('pause'):''}</button>`).join('')}</div>
      <span class="count mono"></span><p class="caption"></p>
    </div>
    <details class="transcript"><summary>Read the steps</summary>
      <p class="example">Example &nbsp; ${project.example}</p>
      ${alternatives}</details>
    <script type="application/json">${JSON.stringify(routes).replaceAll('<','\\u003c')}</script>
  </figure>`;
}

export function studies(full=false) {
  return projects.filter(project=>full || project.featured).map(project=>`
  <article class="case" id="${project.id}">
    <div class="case-intro">
      <div>
        <p class="mono">${project.date}</p>
        <h3>${project.name}</h3>
        <p>${project.intro}</p>
      </div>
      <div>
        <p>${full?project.question:project.decision}</p>
        ${full ? `<a class="text-link" href="https://github.com/${project.repo}">View on GitHub ${icon('diagonal')}</a>` :
          `<a class="text-link" href="/work#${project.id}" aria-label="Read case study for ${project.name}">Read case study ${icon('diagonal')}</a>
          <a class="text-link" href="https://github.com/${project.repo}" aria-label="${project.name} on GitHub">GitHub ${icon('diagonal')}</a>`}
      </div>
    </div>
    <div class="illustration">${diagram(project)}</div>
    ${full ? `<div class="case-details"><p>${project.tools.join(' · ')}</p>
      <div>${project.details.map(([heading,body])=>`<h4>${heading}</h4><p>${body}</p>`).join('')}</div>
    </div>`:''}
  </article>`).join('');
}
