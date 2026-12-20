const symbols = {
  moon: '<path d="M20.5 14A9 9 0 0 1 10 3.4 9 9 0 1 0 20.5 14Z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 1v2m0 18v2M1 12h2m18 0h2M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2"/>',
  menu: '<path d="M2 8h20M2 16h20"/>',
  close: '<path d="m5 5 14 14M5 19 19 5"/>',
  arrow: '<path d="M4 12h16m-7-7 7 7-7 7"/>',
  diagonal: '<path d="M5 19 19 5M6 5h13v13"/>',
  down: '<path d="M12 3v18m-7-7 7 7 7-7"/>',
  copy: '<rect x="8" y="8" width="12" height="13" rx="2"/><path d="M15 5V3H3v13h2"/>',
  download: '<path d="M12 2v14m-5-5 5 5 5-5M4 16v5h16v-5"/>',
  replay: '<path d="M4 10a8 8 0 1 1 1 7M4 4v6h6"/>',
  play: '<path d="m7 5 11 7-11 7Z" fill="currentColor"/>',
  pause: '<path d="M8 5v14m8-14v14" stroke-width="3"/>',
  prev: '<path d="m15 5-7 7 7 7"/>',
  next: '<path d="m9 5 7 7-7 7"/>',
  globe: '<circle cx="12" cy="12" r="9.5"/><ellipse cx="12" cy="12" rx="4.5" ry="9.5"/><path d="M3 12h18M4.5 6.5q7.5 3 15 0M4.5 17.5q7.5-3 15 0"/>',
  file: '<path d="M5 2h9l5 5v15H5ZM13 2v6h6M9 12h6m-6 4h6"/>',
  db: '<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 4 16 4 16 0V5M4 12c0 4 16 4 16 0"/>',
  spark: '<path d="M12 2q1 9 10 10-9 1-10 10-1-9-10-10 9-1 10-10Z"/>',
  chat: '<path d="M5 17a3 3 0 0 1-2-3V7a3 3 0 0 1 3-3h12a3 3 0 0 1 3 3v7a3 3 0 0 1-3 3h-7l-6 4zM8 9h8m-8 4h4"/>',
  search: '<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/>',
  check: '<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',
  edit: '<path d="m4 15 12-12 5 5-12 12H4Zm9-9 5 5"/>',
  screen: '<rect x="2" y="4" width="20" height="14" rx="2"/><path d="M9 21h6M12 18v3"/>',
  server: '<rect x="3" y="3" width="18" height="7" rx="1"/><rect x="3" y="14" width="18" height="7" rx="1"/><path d="M6 6h2m-2 11h2"/>',
  git: '<circle cx="6" cy="5" r="2"/><circle cx="6" cy="19" r="2"/><circle cx="18" cy="5" r="2"/><path d="M6 7v10m0 0C6 10 18 14 18 7"/>',
  box: '<path d="m12 2 9 5v10l-9 5-9-5V7zM3 7l9 5 9-5m-9 5v10"/>',
  cloud: '<path d="M6 19a5 5 0 0 1-.6-10 7 7 0 0 1 13.3 1 4.5 4.5 0 0 1-.5 9Z"/>',
  code: '<path d="m7 7-5 5 5 5M17 7l5 5-5 5M14 3l-4 18"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>'
};

export function icon(name) {
  return `<svg class="icon ${name}" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">${symbols[name]}</svg>`;
}
