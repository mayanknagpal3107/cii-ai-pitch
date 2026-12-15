# CII AI pitch: notes for Claude Code

- Three deployables, assembled by `scripts/assemble.mjs` into `dist/`: `website/` -> `/`, `prototype/` (Vite build) -> `/app/`, `flows/` -> `/flows/`.
- Website "Log in" / "Sign up" link to `/app/` and `/app/#welcome`. Keep these relative so they work on any Vercel URL.
- Prototype routes by URL hash (`#welcome`, `#today`, etc., see `prototype/src/App.tsx`). Vite `base` is `./` so it works under `/app/`.
- Design direction is "quiet intelligence": restrained, mostly monochrome, careful motion (the `motion` library). Match existing components in `prototype/src/ui/`.
- Content is a pitch prototype: answers in `website/portal-answers/` are real answers from the live ciiai.cii.in portal. Don't add real people's names.
- Verify with `npm run build` before pushing; Vercel runs the same command.
