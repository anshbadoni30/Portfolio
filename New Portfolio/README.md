# Ansh Badoni

A portfolio with a monochrome interface, original color photography, brand marks and book jackets. It includes four pre-rendered pages, a point-cloud portrait, interactive architecture diagrams and a scroll-linked education and employment history.

## Run locally

Use Node.js 22 or newer. From the repository root run

```sh
cd "New Portfolio"
npm start
```

Open [the local site](http://127.0.0.1:3210). Set `PORT` for another port. Use `node --watch server.mjs` when editing templates. Refresh after changing CSS or browser scripts. The runtime and production builds use only Node’s standard library.

## Edit content

- `src/pages.mjs` assembles Home, About, Work and Library. `src/layout.mjs` supplies the header, footer, contact block and metadata.
- `src/data.mjs` holds milestones, jobs, credentials, skills, social links and books. A book accepts a title, author, optional local cover URL, finished date and personal takeaway. Clearing the list shows the empty shelf.
- `src/projects.mjs` holds all project studies. Set `featured: true` to show a project on Home and use `owner/repository` for `repo`, including collaborations. Each node has a title, subtitle, icon and two zero-based column and row pairs for desktop and mobile. Add directed edges to `links` and order the captions in `routes`. The homepage, full studies, accessible transcripts and animated diagrams all use these records. The Go API diagram covers invitations and conflicts. FoodBuzzer separates checkout from stock deduction. The insurance flow distinguishes Flask requests from container deployment.
- Place public files in `public/` and include them in the allowlist in `site.mjs`. The résumé is the original PDF. Review its embedded contact information before replacing it.
- The WebGL renderer runs in a browser worker. It only paints on demand. Static WebP images serve as the first frame and fallback. To regenerate the portrait and travel assets, optionally install `@napi-rs/canvas` and `heic-convert` locally, then use `node tools/photos.cjs "close-up.jpeg" "travel.heic"`. Run `node tools/about.cjs "waterfall.heic"` to generate the second photo and both smaller WebP previews for About. The subject mask is specific to the original photo. Keep camera originals outside the project.
- The portrait responds to each pointer stroke using a local spring simulation in `public/scatter.js`. Edit `public/greeting.js` to change the rotation. The Devanagari and Japanese fonts are local subsets of Noto Sans Devanagari and Noto Sans JP, licensed under the SIL Open Font License. Regenerate the subsets if the words change.
- The theme change uses a circular View Transition centered on the theme button. Browsers with reduced motion enabled or without the API switch directly.

## Artwork sources

The Library uses the publishers’ cover images in their original colors. Editions are identified by ISBN or publisher code.

- [Steve Jobs, 9781451648539](https://www.simonandschuster.com/books/Steve-Jobs/Walter-Isaacson/9781451648539)
- [The Power of Your Subconscious Mind, 9781585427680](https://www.penguinrandomhouse.com/books/549149/the-power-of-your-subconscious-mind-by-joseph-murphy-phd-dd/9781585427680/)
- [Atomic Habits, 9780735211292](https://www.penguinrandomhouse.com/books/543993/atomic-habits-by-james-clear/9780735211292/)
- [श्रीमद्भगवद्गीता, Gita Press, code 20, Sanskrit with Hindi meanings](https://gitapress.org/product/shrimad-bhagavad-gita-hindi-shlokarth-sahit-meaning-of-each-shloka-or-gita-press-gorakhpur-publication)

The Work page embeds marks from `public/media/marks.svg` at build time so SVG paint references stay local to the page on mobile. The local SVG sprite includes [Devicon](https://github.com/devicons/devicon), [SVG Logos](https://github.com/gilbarbara/logos), [LobeHub](https://github.com/lobehub/lobe-icons), [Simple Icons](https://simpleicons.org/) and [Azure service icons](https://github.com/benc-uk/icon-collection/tree/master/azure-icons). FAISS uses Meta’s mark and YOLOv8 uses Ultralytics’ mark. SQL is represented by a generic database symbol. Font and icon licenses are in the asset directories. Book cover art and trademarks belong to their respective owners.

## Build and test

```sh
npm test
npm run build:vercel
npm run build
```

The static build writes clean URL pages and assets to `dist/vercel`. The root `vercel.json` invokes the build from the repository root. `SITE_URL` can override the absolute origin used for sharing metadata. On Vercel the deployment URL is detected automatically.

The second build creates a standalone module Worker at `dist/server/index.js`. It embeds the same public files, handles GET and HEAD requests and resolves sharing metadata at the request origin. Neither build deploys anything.

For the optional browser tests, run the server, install Chrome and `npm install --no-save --package-lock=false playwright-core`, then run `node tests/browser.mjs` in a second terminal. The suite uses a clean browser profile and checks the portrait, keyboard and touch controls, all diagram paths, timeline direction, contact copy feedback, résumé bytes and static fallbacks. No browser dependencies ship to visitors.
