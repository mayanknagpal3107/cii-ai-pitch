// Puts the three deployable pieces into one dist/ folder for Vercel:
//   /        -> website/       (public marketing site)
//   /app/    -> prototype/dist (onboarding + application, React/Vite)
//   /flows/  -> flows/         (user-flow map)
import { cpSync, rmSync, mkdirSync } from 'node:fs'

const out = 'dist'
rmSync(out, { recursive: true, force: true })
mkdirSync(out)
cpSync('website', out, { recursive: true })
cpSync('prototype/dist', `${out}/app`, { recursive: true })
cpSync('flows', `${out}/flows`, { recursive: true })
console.log('Assembled dist/: /  /app/  /flows/')
