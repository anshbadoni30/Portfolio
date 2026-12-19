# Signal Atlas

![Signal Atlas portfolio cover](assets/social.png)

Ansh Badoni’s software engineering portfolio, built as an interactive atlas of backend and machine-learning work. The opening copper sculpture is a procedural trefoil with 120 machined ribs. Visitors can turn it, slice it, inspect project schematics through a magnifying lens, and scrub the curve between career milestones.

## Run locally

Use Node.js 22 or later and npm. All runtime code, fonts, marks and illustrations ship with the repository.

```sh
npm start
```

Open [the portfolio](http://localhost:3000/) or [the journal](http://localhost:3000/blog). Set `PORT` to use a different local port.

## Edit the atlas

| File | Contents |
| --- | --- |
| `index.html` | Profile, toolkit, timeline, contact and the three commented project studies. Each study contains its repository URL, diagram and three annotated stages. |
| `assets/plates/` | Original vector illustrations for the auction, API and signed-digit studies. The auction points and grid values are schematic. |
| `style.css` | Themes, type, editorial layout, responsive behavior, focus states and motion. |
| `app.js`, `atlas.js` and `instrument.js` | Theme persistence, section shortcuts, inspection lenses, career timeline and sculpture controls. |
| `sculpture.js` | Parametric mesh, copper shader, pointer controls and event-driven WebGL renderer. |
| `assets/knot.webp` and `assets/social.png` | Pre-rendered sculpture for static browsers and a social sharing image. |
| `blog.html` and `journal.js` | Public reading page and owner’s publishing form. |
| `site-files.mjs` | Public asset manifest shared by both builds and the local server. |

Project summaries follow the linked repositories. The diagrams illustrate the engineering approach. Each project’s source link opens the implementation. To replace a study, edit its marked block, replace its SVG, and update the three lens focal points in `atlas.js`.

The homepage and case studies are available as HTML. A responsive WebP supplies the first view of the sculpture. The first pointer or keyboard interaction loads the GPU renderer. It draws on demand while visible. Reduced motion uses immediate rotations and stage changes. Touch users can drag the sculpture, select a diagram stage or use the timeline year controls.

## Journal

`GET /api/blog` serves the public feed. The editor sends a title, body and owner password to the same route with `POST`. A successful write appears immediately in the author’s view.

**Local Node server.** Set `BLOG_ADMIN_PASSWORD` to a private value of at least 12 characters before running `npm start`. Writes are serialized and stored in `blog-posts.json`. Set `BLOG_STORE_PATH` to change the file. The journal starts empty.

**Vercel.** The API in `api/blog.js` supports an existing Redis REST store. Configure `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` and `BLOG_ADMIN_PASSWORD` in the intended Vercel environment to enable publishing. Use separate stores for preview and production if both accept writes. With no store configured, the feed starts empty and the editor reports that publishing is unavailable. Keep credentials in environment settings. [Redis REST interface](https://upstash.com/docs/redis/features/restapi)

## Build and verify

```sh
npm test
npm run build:vercel
npm run build
```

Vercel uses `vercel.json` and publishes the generated files in `dist/vercel` alongside the journal function. The separate static Worker edition lives in `dist/server/index.js` and serves a read-only empty journal feed. The API tests cover local persistence and authorization plus the serverless handler against a simulated Redis REST transport.

## Type and marks

Manrope and Instrument Serif are distributed under the SIL Open Font License. License files accompany the local font subsets. Technology marks come from [Devicon](https://github.com/devicons/devicon), [Simple Icons](https://simpleicons.org/) and [SVGL](https://svgl.app/). Each belongs to its respective owner.
