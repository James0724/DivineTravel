/**
 * Divine Travel Nest Safaris — Start the local environment in one command
 * Usage: npm run local:start   →  http://localhost:3000
 *
 *  1. Starts the local MongoDB (scripts/local/mongo.ts) unless it is already running
 *  2. Starts the Next.js dev server
 *  3. Warms it up: opens the key pages once (home, blog index, the new posts,
 *     safaris, admin login) so they are compiled before you click them —
 *     the first visit to a page is what makes the dev server slow
 *
 * Ctrl+C stops everything it started.
 */

import { spawn, type ChildProcess } from 'node:child_process'
import { readFileSync } from 'node:fs'
import net from 'node:net'

const MONGO_PORT = Number(process.env.LOCAL_MONGO_PORT ?? 27017)
const PORT = Number(process.env.PORT ?? 3000)
const BASE = `http://localhost:${PORT}`
const children: ChildProcess[] = []

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))

function isListening(port: number): Promise<boolean> {
  return new Promise((resolve) => {
    const socket = net.connect({ port, host: '127.0.0.1' })
    socket.once('connect', () => (socket.destroy(), resolve(true)))
    socket.once('error', () => resolve(false))
  })
}

async function waitFor(check: () => Promise<boolean>, what: string, timeoutMs: number) {
  const until = Date.now() + timeoutMs
  while (Date.now() < until) {
    if (await check()) return
    await sleep(500)
  }
  throw new Error(`${what} did not start within ${timeoutMs / 1000}s`)
}

function start(name: string, args: string[]) {
  const child = spawn('npx', args, { stdio: 'inherit', shell: true })
  child.on('exit', (code) => {
    if (!stopping) console.log(`\n[${name}] exited with code ${code}`)
  })
  children.push(child)
  return child
}

/** Pages to compile up front: the blog, the ten new posts, and the busiest pages */
function warmPaths(): string[] {
  let posts: string[] = []
  try {
    posts = (JSON.parse(readFileSync('content/blog/new-posts.json', 'utf8')) as { slug: string }[]).map(
      (p) => `/en/african-travel-blog/${p.slug}`,
    )
  } catch {
    // no built posts yet — warm the rest
  }
  return ['/en', '/en/african-travel-blog', ...posts, '/en/safaris', '/admin/login']
}

let stopping = false
function stopAll() {
  if (stopping) return
  stopping = true
  for (const c of children) c.kill('SIGINT')
  setTimeout(() => process.exit(0), 3000)
}
process.on('SIGINT', stopAll)
process.on('SIGTERM', stopAll)

async function main() {
  if (await isListening(MONGO_PORT)) {
    console.log(`MongoDB already running on ${MONGO_PORT}`)
  } else {
    console.log('Starting local MongoDB…')
    start('mongo', ['tsx', 'scripts/local/mongo.ts'])
    await waitFor(() => isListening(MONGO_PORT), 'MongoDB', 60_000)
  }

  if (await isListening(PORT)) {
    throw new Error(`Port ${PORT} is already in use — is a dev server already running?`)
  }
  start('next', ['next', 'dev', '-p', String(PORT)])
  await waitFor(() => isListening(PORT), 'Next.js', 120_000)

  console.log('\nWarming up pages (first compile of each)…')
  const t0 = Date.now()
  for (const path of warmPaths()) {
    const t = Date.now()
    try {
      const res = await fetch(BASE + path, { redirect: 'manual' })
      await res.arrayBuffer()
      console.log(`  ${res.status}  ${((Date.now() - t) / 1000).toFixed(1)}s  ${path}`)
    } catch (err) {
      console.log(`  ✗  ${path}: ${(err as Error).message}`)
    }
  }
  console.log(`\nReady in ${((Date.now() - t0) / 1000).toFixed(0)}s of warm-up → ${BASE}/en/african-travel-blog`)
  console.log('Admin: ' + BASE + '/admin  (admin@divine.local / LocalAdmin@2026)\n')
}

main().catch((err) => {
  console.error(`✗ ${err.message}`)
  stopAll()
})
