# Portfolio

Ansh Badoni’s software engineering portfolio. The homepage covers the tech stack, three featured projects, experience, education, and contact details. The blog lives on a separate page.

[Live portfolio](https://ansh-badoni-portfolio.vercel.app/) · [Blog](https://ansh-badoni-portfolio.vercel.app/blog)

## Run locally

Use Node.js 22 or newer with npm. The project uses plain HTML, CSS, JavaScript, and Node.js, with no npm dependencies to install.

```sh
npm start
```

Open [localhost:3000](http://localhost:3000/) for the portfolio or [localhost:3000/blog](http://localhost:3000/blog) for the blog. The local server binds to `127.0.0.1` and accepts a `PORT` environment variable if port 3000 is in use.

## Edit the site

| File | What to edit |
| --- | --- |
| `index.html` | Profile, tech stack, experience, education, contact links, and the featured cards between `PROJECTS` and `END PROJECTS`. |
| `blog.html` | Blog page layout, empty message, and writing form. |
| `style.css` and `reference.css` | Layout, themes, typography, and animations. |
| `app.js` | Theme switching, scroll and hover interactions, and the blog interface. |
| `server.mjs` and `api/blog.js` | Local server and hosted blog API, respectively. |

## Blog

The blog page loads posts from `GET /api/blog`. On the local server, set `BLOG_ADMIN_PASSWORD` to a value of at least 12 characters before starting the server. Open **Write a post** on the blog page, enter a title and body, then submit with the owner password. Posts persist in `blog-posts.json` by default. Set `BLOG_STORE_PATH` to use another file. Keep the password and local post data out of Git.

The current Vercel blog API serves an empty public feed. Publishing on Vercel requires persistent storage and owner authentication to be configured. Local posts stay in the local data file.

## Build and check

```sh
npm run build:vercel
node test-blog.mjs
```

The Vercel build emits the static site to `dist/vercel`. Vercel uses `vercel.json` for the build and `api/blog.js` for the hosted endpoint. The blog test checks public reads, password-protected writes, cross-origin rejection, and persistence after a server restart.

`npm run build` produces the separate Worker build at `dist/server/index.js`.
