/**
 * Divine Travel Nest Safaris — Production Snapshot (read-only)
 * Usage: npm run local:snapshot
 *
 * Downloads the PUBLIC content of the live site (published posts, active
 * safaris, destinations, accommodations, testimonials, site settings) through
 * its public GET API and writes it to .local/snapshot/*.json. Nothing is ever
 * written to production — this only issues GET requests.
 *
 * The snapshot is what `npm run local:seed` loads into the local database, so
 * the dev site renders with real content and real image URLs.
 */

import { mkdir, writeFile } from 'node:fs/promises'
import path from 'node:path'

const SOURCE = process.env.SNAPSHOT_SOURCE_URL ?? 'https://divinetravelnestsafaris.com'
const OUT_DIR = path.join(process.cwd(), '.local', 'snapshot')

type Doc = Record<string, unknown> & { _id: string; slug?: string }

async function getJson<T>(pathname: string): Promise<T> {
  const res = await fetch(`${SOURCE}${pathname}`, { headers: { Accept: 'application/json' } })
  if (!res.ok) throw new Error(`GET ${pathname} → ${res.status}`)
  return res.json() as Promise<T>
}

/** Walks a paginated list endpoint until `hasNext` is false */
async function getAllPages(endpoint: string, limit: number): Promise<Doc[]> {
  const all: Doc[] = []
  for (let page = 1; ; page++) {
    const sep = endpoint.includes('?') ? '&' : '?'
    const json = await getJson<{ data: Doc[]; pagination?: { hasNext?: boolean } }>(
      `${endpoint}${sep}limit=${limit}&page=${page}`,
    )
    all.push(...json.data)
    if (!json.pagination?.hasNext) break
  }
  return all
}

/** List endpoints omit heavy fields (post body, safari itinerary) — fetch each detail */
async function getDetails(listed: Doc[], detailPath: (d: Doc) => string): Promise<Doc[]> {
  const out: Doc[] = []
  for (const item of listed) {
    try {
      const json = await getJson<{ data: Doc }>(detailPath(item))
      out.push(json.data)
    } catch (err) {
      console.warn(`  ! falling back to list data for ${item.slug ?? item._id}:`, (err as Error).message)
      out.push(item)
    }
  }
  return out
}

async function save(name: string, data: unknown) {
  await writeFile(path.join(OUT_DIR, `${name}.json`), JSON.stringify(data, null, 2), 'utf8')
  const count = Array.isArray(data) ? data.length : 1
  console.log(`  ✓ ${name}.json (${count})`)
}

async function main() {
  console.log(`Pulling public snapshot from ${SOURCE}`)
  await mkdir(OUT_DIR, { recursive: true })

  const postList = await getAllPages('/api/posts', 50)
  await save('posts', await getDetails(postList, (p) => `/api/posts/${p.slug}`))

  const safariList = await getAllPages('/api/safaris', 50)
  await save('safaris', await getDetails(safariList, (s) => `/api/safaris/${s.slug}`))

  await save('destinations', await getAllPages('/api/destinations', 50))
  await save('accommodations', await getAllPages('/api/accommodations', 50))
  await save('testimonials', await getAllPages('/api/testimonials', 50))

  const settings = await getJson<{ data: Doc }>('/api/settings')
  await save('settings', settings.data)

  console.log('Done.')
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
