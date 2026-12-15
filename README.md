# CII AI pitch

Pitch prototype for the new CII AI platform: a public website, the onboarding flow and the member application, all deployed together on Vercel.

| URL path | What it is | Source |
|---|---|---|
| `/` | Public CII AI website (static HTML) | `website/` |
| `/app/` | Onboarding + application (React, Vite) | `prototype/` |
| `/app/#welcome` | Straight into new-member onboarding | `prototype/src/screens/Onboarding.tsx` |
| `/flows/` | User-flow map | `flows/` |

`deck/` holds the slide-deck sources (v1 and v2). It is not deployed.

## Run locally

```bash
npm run install:app   # installs prototype dependencies
npm run dev           # prototype dev server with hot reload (http://localhost:5173)
npm run build         # builds everything into dist/
npm run preview       # serves dist/ like Vercel would
```

To work on the website, open `website/index.html` directly or run `npm run build && npm run preview`.

## Deploy on Vercel

Import this repo in Vercel and keep the defaults: `vercel.json` already sets the install command, build command and `dist` output folder. Every push to `main` redeploys; other branches get preview URLs.
