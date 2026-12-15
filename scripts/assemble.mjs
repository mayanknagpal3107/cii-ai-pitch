// Puts the three deployable pieces into one dist/ folder for Vercel:
//   /        -> website/       (public marketing site)
//   /app/    -> prototype/dist (onboarding + application, React/Vite)
//   /flows/  -> flows/         (user-flow map)
// Photos listed in website/img/remote.json that are not in the repo yet are
// downloaded into dist/img at build time. If a download fails, the page falls
// back to the older photo, so the build never breaks.
import { cpSync, rmSync, mkdirSync, existsSync, readFileSync, writeFileSync } from 'node:fs'

const out = 'dist'
rmSync(out, { recursive: true, force: true })
mkdirSync(out)
cpSync('website', out, { recursive: true })
cpSync('prototype/dist', `${out}/app`, { recursive: true })
cpSync('flows', `${out}/flows`, { recursive: true })

const remote = JSON.parse(readFileSync('website/img/remote.json', 'utf8'))
for (const [name, url] of Object.entries(remote)) {
  if (name.startsWith('_') || existsSync(`website/img/${name}`)) continue
  try {
    const r = await fetch(url, { signal: AbortSignal.timeout(20000) })
    if (!r.ok) throw new Error(`HTTP ${r.status}`)
    writeFileSync(`${out}/img/${name}`, Buffer.from(await r.arrayBuffer()))
    console.log(`Fetched img/${name}`)
  } catch (e) {
    console.warn(`Could not fetch img/${name} (${e.message}); the page uses its fallback photo`)
  }
}
console.log('Assembled dist/: /  /app/  /flows/')
