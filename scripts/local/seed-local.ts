/**
 * Divine Travel Nest Safaris — Local Seed
 * Usage: npm run local:seed
 *
 * Loads .local/snapshot/*.json (from `npm run local:snapshot`) into the LOCAL
 * database, wiping the local collections first. Refuses to run against any
 * non-local MONGODB_URI so it can never touch production.
 *
 * Also creates a local admin login (see LOCAL_ADMIN_* below) and one User per
 * post author found in the snapshot, keeping the same _id so populate works.
 */

import { readFile } from 'node:fs/promises'
import path from 'node:path'
import mongoose from 'mongoose'
import bcrypt from 'bcryptjs'
import dotenv from 'dotenv'
import { isLocalMongoUri, reviveBson, OBJECT_ID_RE } from './utils'

dotenv.config({ path: '.env.local' })

const MONGODB_URI = process.env.MONGODB_URI
const SNAPSHOT_DIR = path.join(process.cwd(), '.local', 'snapshot')

const LOCAL_ADMIN_EMAIL = process.env.LOCAL_ADMIN_EMAIL ?? 'admin@divine.local'
const LOCAL_ADMIN_PASSWORD = process.env.LOCAL_ADMIN_PASSWORD ?? 'LocalAdmin@2026'

async function readSnapshot<T = Record<string, unknown>>(name: string): Promise<T> {
  const raw = await readFile(path.join(SNAPSHOT_DIR, `${name}.json`), 'utf8')
  return JSON.parse(raw) as T
}

type RawPost = Record<string, unknown> & {
  author?: { _id: string; name: string; avatar?: string; title?: string; bio?: string } | string
}

async function main() {
  if (!MONGODB_URI) throw new Error('Missing MONGODB_URI in .env.local')
  if (!isLocalMongoUri(MONGODB_URI)) {
    throw new Error(`Refusing to seed: MONGODB_URI is not a local database (${MONGODB_URI.split('@').pop()})`)
  }

  await mongoose.connect(MONGODB_URI)
  const db = mongoose.connection.db!
  console.log(`Seeding local database "${db.databaseName}"`)

  // ── Users: local admin + every post author ────────────────────────────────
  const posts = await readSnapshot<RawPost[]>('posts')
  const authors = new Map<string, Exclude<RawPost['author'], string | undefined>>()
  for (const p of posts) {
    if (p.author && typeof p.author === 'object') authors.set(p.author._id, p.author)
  }

  const hashed = await bcrypt.hash(LOCAL_ADMIN_PASSWORD, 12)
  const authorPassword = await bcrypt.hash(`author-${Date.now()}`, 12)
  const now = new Date()
  const users = [
    {
      _id: new mongoose.Types.ObjectId(),
      name: 'Local Admin',
      email: LOCAL_ADMIN_EMAIL,
      password: hashed,
      role: 'super_admin',
      active: true,
      createdAt: now,
      updatedAt: now,
    },
    ...[...authors.values()].map((a, i) => ({
      _id: new mongoose.Types.ObjectId(a._id),
      name: a.name,
      // Authors exist only so posts populate; they can't log in locally
      email: `author-${i + 1}@divine.local`,
      password: authorPassword,
      role: 'editor',
      avatar: a.avatar,
      title: a.title,
      bio: a.bio,
      active: true,
      createdAt: now,
      updatedAt: now,
    })),
  ]

  // ── Collections ───────────────────────────────────────────────────────────
  const collections: Record<string, Record<string, unknown>[]> = {
    users,
    posts: posts.map((p) => ({
      ...p,
      author: typeof p.author === 'object' ? p.author._id : p.author,
    })),
    safaris: await readSnapshot('safaris'),
    destinations: await readSnapshot('destinations'),
    accommodations: await readSnapshot('accommodations'),
    testimonials: await readSnapshot('testimonials'),
    settings: [await readSnapshot('settings')],
  }

  for (const [name, docs] of Object.entries(collections)) {
    const revived = docs.map((d) => {
      const doc = reviveBson(d) as Record<string, unknown>
      // populated refs come back as ObjectId strings on the `author` key
      if (typeof doc.author === 'string' && OBJECT_ID_RE.test(doc.author)) {
        doc.author = new mongoose.Types.ObjectId(doc.author)
      }
      return doc
    })
    await db.collection(name).deleteMany({})
    if (revived.length) await db.collection(name).insertMany(revived)
    console.log(`  ✓ ${name}: ${revived.length}`)
  }

  console.log('\nLocal admin login:')
  console.log(`  ${LOCAL_ADMIN_EMAIL} / ${LOCAL_ADMIN_PASSWORD}`)
  await mongoose.disconnect()
}

main().catch(async (err) => {
  console.error(err)
  await mongoose.disconnect()
  process.exit(1)
})
