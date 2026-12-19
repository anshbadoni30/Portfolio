const clamp = (value, min, max) => Math.max(min, Math.min(value, max));

function mountLoupe(plate, signal) {
  const image = plate.querySelector('img');
  const lens = document.createElement('span');
  lens.className = 'loupe';
  lens.setAttribute('aria-hidden', 'true');
  lens.style.backgroundImage = 'url("' + image.getAttribute('src') + '")';
  plate.append(lens);
  let frame = 0, x = 0, y = 0;
  function position() {
    frame = 0;
    const box = image.getBoundingClientRect();
    if (!box.width || !box.height) return;
    const radius = Math.min(54, box.height * 0.25, box.width * 0.14);
    const px = clamp(x * box.width, radius, box.width - radius);
    const py = clamp(y * box.height, radius, box.height - radius);
    const zoom = 1.75;
    lens.style.width = lens.style.height = radius * 2 + 'px';
    lens.style.transform = 'translate(' + (px-radius) + 'px,' + (image.offsetTop+py-radius) + 'px)';
    lens.style.backgroundSize = box.width * zoom + 'px ' + box.height * zoom + 'px';
    lens.style.backgroundPosition = (radius-px*zoom) + 'px ' + (radius-py*zoom) + 'px';
    lens.classList.add('visible');
  }
  function inspect(fx, fy) {
    x = fx; y = fy;
    if (!frame) frame = requestAnimationFrame(position);
  }
  function clear() { cancelAnimationFrame(frame); frame = 0; lens.classList.remove('visible'); }
  image.addEventListener('pointermove', event => {
    if (event.pointerType !== 'mouse') return;
    inspect(event.offsetX / image.clientWidth, event.offsetY / image.clientHeight);
  }, { signal });
  image.addEventListener('pointerleave', clear, { signal });
  window.addEventListener('resize', clear, { signal });
  signal.addEventListener('abort', () => { clear(); lens.remove(); }, { once: true });
  return inspect;
}

export function mountStudies(index, signal) {
  const studies = [...index.querySelectorAll('.study')];
  const desktop = matchMedia('(min-width:821px)');
  index.classList.add('enhanced');
  studies.forEach(study => {
    const summary = study.querySelector('summary');
    summary.addEventListener('click', event => {
      if (desktop.matches) {
        if (study.open) event.preventDefault();
      } else if (!study.open) {
        // Closing the preceding study can move the tapped title above the screen.
        requestAnimationFrame(() => {
          if (!signal.aborted && study.open && summary.getBoundingClientRect().top < 0) {
            summary.scrollIntoView({ block:'start', behavior:'instant' });
          }
        });
      }
    }, { signal });
    const selector = study.querySelector('.stage-selector');
    const buttons = [...selector.querySelectorAll('button')];
    const notes = [...study.querySelectorAll('.stage-notes section')];
    const plate = study.querySelector('.plate');
    const inspect = mountLoupe(plate, signal);
    const select = (step, magnify) => {
      plate.dataset.phase = String(step);
      buttons.forEach((button, i) => button.setAttribute('aria-pressed', String(i === step)));
      notes.forEach((note, i) => {
        note.hidden = i !== step;
        note.classList.toggle('arrive', i === step && magnify);
      });
      if (magnify) {
        const coordinates = plate.classList.contains('auction') ? [[.26,.53],[.82,.44],[.77,.62]]
          : plate.classList.contains('events') ? [[.21,.5],[.5,.49],[.51,.73]] : [[.21,.52],[.54,.49],[.83,.45]];
        inspect(...coordinates[step]);
      }
    };
    selector.hidden = false;
    buttons.forEach((button, step) => button.addEventListener('click', () => select(step, true), { signal }));
    select(0, false);
  });
  function ensureSelection() {
    if (desktop.matches && !studies.some(study => study.open)) studies[0].open = true;
  }
  ensureSelection();
  desktop.addEventListener('change', ensureSelection, { signal });
}

export function mountHistory(history, signal) {
  const rail = history.querySelector('.history-rail');
  const path = rail.querySelector('path');
  const carriage = rail.querySelector('circle');
  const buttons = [...rail.querySelectorAll('button')];
  const notes = [...history.querySelectorAll('article')];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const length = path.getTotalLength();
  let selected = 0, position = 0, target = 0, frame = 0, last = 0;
  function travel(time) {
    frame = 0;
    const dt = last ? Math.min(time-last, 50) : 16;
    last = time;
    position += (target-position) * (reduced.matches ? 1 : 1-Math.exp(-dt/90));
    if (Math.abs(target-position) < .0008) position = target;
    const point = path.getPointAtLength(length * position);
    carriage.setAttribute('cx', point.x); carriage.setAttribute('cy', point.y);
    if (position !== target) frame = requestAnimationFrame(travel);
    else last = 0;
  }
  function select(next, animate = true) {
    selected = next; target = next / (notes.length - 1);
    buttons.forEach((button,i) => button.setAttribute('aria-pressed', String(i === next)));
    notes.forEach((note,i) => { note.hidden = i !== next; note.classList.toggle('arrive', animate && i === next); });
    if (!frame) frame = requestAnimationFrame(travel);
  }
  rail.hidden = false;
  select(0, false);
  buttons.forEach((button,i) => button.addEventListener('click', () => select(i), { signal }));
  rail.addEventListener('keydown', event => {
    if (!['ArrowLeft','ArrowRight','Home','End'].includes(event.key)) return;
    event.preventDefault();
    const next = event.key === 'Home' ? 0 : event.key === 'End' ? notes.length-1 :
      clamp(selected + (event.key === 'ArrowRight' ? 1 : -1), 0, notes.length-1);
    select(next); buttons[next].focus();
  }, { signal });
  const graph = path.ownerSVGElement;
  function scrub(event) {
    const rect = graph.getBoundingClientRect();
    const next = clamp(Math.round((event.clientX - rect.left) / rect.width * (notes.length-1)), 0, notes.length-1);
    if (selected !== next) select(next);
  }
  graph.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    graph.setPointerCapture(event.pointerId); scrub(event);
  }, { signal });
  graph.addEventListener('pointermove', event => { if (graph.hasPointerCapture(event.pointerId)) scrub(event); }, { signal });
  signal.addEventListener('abort', () => cancelAnimationFrame(frame), { once:true });
}
