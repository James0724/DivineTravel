/**
 * Divine Travel Nest Safaris — Fast local preview
 * Usage: npm run local:preview   →  http://localhost:3100
 *
 * Builds the site in production mode and serves it against the same local
 * database as `npm run dev`. Pages load in a fraction of the dev server's time
 * (no on-demand compiling), so use it to click through and review. It builds
 * into .next-preview, so it can run while `npm run dev` keeps .next.
 * Re-run it after code changes; content changes in the database show up
 * without a rebuild.
 */

import { spawnSync } from 'node:child_process'
import { readFileSync, writeFileSync } from 'node:fs'

const env = { ...process.env, NEXT_DIST_DIR: '.next-preview' }
const port = process.env.PREVIEW_PORT ?? '3100'

function run(args: string[]): number {
  return spawnSync('npx', ['next', ...args], { stdio: 'inherit', env, shell: true }).status ?? 1
}

// Building into another folder makes Next rewrite these to point at it; keep the committed versions
const KEEP = ['tsconfig.json', 'next-env.d.ts']
const kept = KEEP.map((f) => [f, readFileSync(f, 'utf8')] as const)
const built = run(['build'])
for (const [f, text] of kept) writeFileSync(f, text)
if (built !== 0) process.exit(built)

console.log(`\nPreview: http://localhost:${port}\n`)
process.exit(run(['start', '-p', port]))
