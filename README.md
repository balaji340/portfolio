# Balaji — Portfolio (with local guestbook)

A portfolio site (About / Skills / Projects / Contact) with a Node.js +
Express backend. The Contact section is a live "guestbook" — messages
visitors send are saved into a **real local SQLite database file**
(`portfolio.db`) that gets created on your own machine. No cloud, no
external service.

## 1. Run it on your laptop

You need [Node.js](https://nodejs.org) installed (v18 or newer is fine).

```bash
cd portfolio-balaji
npm install
npm start
```

Then open: **http://localhost:3000**

That's it. The first time you run it, a file called `comments.json` will
appear in this folder — that's your local comment storage. Every message
someone sends through the Contact form gets saved there, and reloading
the page will show past messages stored in that file.

## 2. What to edit before you publish it

Everything is plain HTML/CSS/JS, so you can just open the files and edit text directly.

| What to change | File | Look for |
|---|---|---|
| Your name, title, tagline | `docs/index.html` | comments that say `EDIT ME` near the top (hero section) |
| About section bio | `docs/index.html` | `<!-- EDIT ME: replace this paragraph -->` |
| Skills list | `docs/index.html` | the `.tag` spans inside `#skills` |
| Project links (GitHub + live demo) | `docs/index.html` | `<!-- EDIT ME -->` comments inside `#projects` |
| Colors / fonts | `docs/style.css` | the `:root { ... }` block at the top |
| GitHub icon link in the nav | `docs/index.html` | `.nav__gh` link |

## 3. Project structure

```
portfolio-balaji/
├── server.js        → Express server + API routes
├── db.js             → stores comments in a local JSON file
├── package.json
├── docs/
│   ├── index.html    → all page content (edit your details here)
│   ├── style.css      → design system / colors / layout
│   └── script.js       → hero typing effect + static page behavior
└── comments.json      → created automatically the first time you run it
```

## 4. Putting it online (so the live link actually works)

The backend version needs a place to *run* (not just static hosting), since
it's a small Node server. Good free/cheap options:

- **Render** or **Railway** — connect your GitHub repo, and it runs `npm start` automatically.
- Note: on most free hosts the filesystem is *not permanent* across redeploys,
  so on a real deployment you'd eventually want a hosted database
  (e.g. Render's free PostgreSQL, or Turso/LibSQL) instead of the local
  JSON file. For demos and learning, the local file works, but Railway will
  not guarantee comments persist after a redeploy.

Once it's deployed, copy the URL into the **Live Demo** buttons in
`docs/index.html` for both the chatbot project and this portfolio itself.

## 5. Deploying to GitHub Pages

This repo is already configured to serve the static site from `docs/`.

1. Push your repository to GitHub.
2. Open the repository on GitHub and go to `Settings` → `Pages`.
3. Under `Source`, select `Deploy from a branch`.
4. Choose the branch you pushed (usually `main`), and set the folder to `docs`.
5. Save and wait a minute for GitHub Pages to publish your site.

Your site will be available at `https://<your-username>.github.io/<repo-name>/`.

> If you want a custom domain, add it in the GitHub Pages settings after the first deploy.

## 6. Pushing this to your own GitHub

```bash
git init
git add .
git commit -m "My portfolio"
git branch -M main
git remote add origin https://github.com/<your-username>/<repo-name>.git
git push -u origin main
```

(`node_modules/` and `portfolio.db` are already excluded via `.gitignore`.)
