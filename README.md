# Portfolio

Karan Paliwal's personal site, built with [Astro](https://astro.build). Minimal mono + serif design with five colour themes, a scroll-driven "page-turn" home stage, smooth scrolling and live widgets. The layout is inspired by [yaxh.tech](https://yaxh.tech).

## Run locally

```powershell
npm install
npm run dev        # http://localhost:4321
npm run build      # production build check
```

## Where to edit content

| What | File |
| --- | --- |
| Name, tagline, bio, email, socials, city, nav | `src/data/site.ts` |
| Work history | `src/data/work.ts` |
| Open-source PRs | `src/data/oss.ts` |
| Blog posts / notes | `src/content/blog/*.md(x)`, `src/content/notes/*.md` |
| Projects | `src/content/projects/*.md` (summary, description, stack, image or video) |
| "Coming soon" copy | `src/data/oss.ts`, `src/data/projects.ts`, `src/data/writing.ts` |
| GIFs, documents | `public/` |

Posts and projects marked `status: draft` / `draft: true` are hidden everywhere.

## Live widgets

On localhost each widget shows sample data when its keys are missing. The live site never shows sample data: without keys, Listening reads "Not playing" and the GitHub calendar stays hidden.

- **Listening** (`/api/listening/playing`): Spotify. Set `SPOTIFY_CLIENT_ID`, `SPOTIFY_CLIENT_SECRET`, `SPOTIFY_REFRESH_TOKEN`. Get the refresh token once with `node scripts/spotify-refresh-token.mjs` (instructions at the top of the file).
- **GitHub activity** (`/api/github/activity`): set `GITHUB_TOKEN`; the username is `githubUsername` in `site.ts`.
- **Weather** (`/api/weather`): Open-Meteo, no key needed.

Keys go in Vercel → Project → Settings → Environment Variables (or a local `.env`, which is git-ignored). See `.env.example`. Never commit real values.
