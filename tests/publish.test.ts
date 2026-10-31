import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest'
import { MongoMemoryServer } from 'mongodb-memory-server'
import mongoose from 'mongoose'
import type { Db } from 'mongodb'
import { publishPosts } from '@/scripts/content/publish-core'
import newPosts from '@/content/blog/new-posts.json'

/**
 * Runs against a throwaway in-memory MongoDB. Proves the publisher only ever
 * touches the new posts, and that the Post model accepts both the new fields
 * and the existing documents that don't have them.
 */

let server: MongoMemoryServer
let db: Db
let PostModel: typeof import('@/lib/db/models/Post').default

const LEGACY = {
  title: 'Uganda vs Rwanda gorilla trekking',
  slug: 'uganda-vs-rwanda-gorilla-trekking',
  excerpt: 'An existing post.',
  body: '<p>Existing body with <figure><img src="https://example.org/a.jpg" alt="a"></figure></p>',
  coverImage: 'https://images.unsplash.com/photo-1',
  category: 'destinations',
  tags: ['gorilla'],
  published: true,
  publishedAt: new Date('2026-01-10T00:00:00Z'),
  readingTime: 6,
}

beforeAll(async () => {
  server = await MongoMemoryServer.create()
  await mongoose.connect(server.getUri('publish-test'))
  db = mongoose.connection.db as unknown as Db
  process.env.MONGODB_URI = server.getUri('publish-test')
  PostModel = (await import('@/lib/db/models/Post')).default
})

afterAll(async () => {
  await mongoose.disconnect()
  await server?.stop()
})

beforeEach(async () => {
  await db.collection('posts').deleteMany({})
  await db.collection('users').deleteMany({})
  await db.collection('users').insertMany([
    { name: 'Local Admin', email: 'a@x', role: 'super_admin' },
    { name: 'Janet Wanjiru', email: 'j@x', role: 'editor' },
  ])
  const admin = await db.collection('users').findOne({ name: 'Local Admin' })
  await db.collection('posts').insertOne({ ...LEGACY, author: admin!._id })
})

describe('publishPosts', () => {
  it('inserts the new posts and leaves existing posts byte-for-byte unchanged', async () => {
    const before = await db.collection('posts').findOne({ slug: LEGACY.slug })
    const res = await publishPosts(db, newPosts, { now: new Date('2026-10-30T09:00:00Z') })

    expect(res.inserted).toHaveLength(newPosts.length)
    expect(await db.collection('posts').countDocuments()).toBe(newPosts.length + 1)
    expect(await db.collection('posts').findOne({ slug: LEGACY.slug })).toEqual(before)
  })

  it('resolves authors by name and falls back to an admin', async () => {
    await publishPosts(db, [
      { ...newPosts[0], author: 'Janet Wanjiru' },
      { ...newPosts[1], author: 'Nobody' },
    ])
    const janet = await db.collection('users').findOne({ name: 'Janet Wanjiru' })
    const admin = await db.collection('users').findOne({ name: 'Local Admin' })
    expect((await db.collection('posts').findOne({ slug: newPosts[0].slug }))!.author).toEqual(janet!._id)
    expect((await db.collection('posts').findOne({ slug: newPosts[1].slug }))!.author).toEqual(admin!._id)
  })

  it('creates a byline profile that cannot log in, once', async () => {
    const profiles = { 'Content Manager': { title: 'Divine Travel Nest Safaris', bio: 'Our content team.' } }
    const dry = await publishPosts(db, [{ ...newPosts[0], author: 'Content Manager' }], { dryRun: true, authorProfiles: profiles })
    expect(dry.inserted).toHaveLength(1)
    expect(await db.collection('users').countDocuments({ name: 'Content Manager' })).toBe(0)

    await publishPosts(db, newPosts.slice(0, 2).map((p) => ({ ...p, author: 'Content Manager' })), { authorProfiles: profiles })
    const users = await db.collection('users').find({ name: 'Content Manager' }).toArray()
    expect(users).toHaveLength(1)
    expect(users[0]).toMatchObject({ title: 'Divine Travel Nest Safaris', bio: 'Our content team.', active: false })
    expect(users[0].email).toMatch(/@authors\.invalid$/)
    expect(users[0].password).toMatch(/^\$2[aby]\$/)
    for (const p of newPosts.slice(0, 2)) {
      expect((await db.collection('posts').findOne({ slug: p.slug }))!.author).toEqual(users[0]._id)
    }
  })

  it('skips posts that already exist unless --update is given', async () => {
    await publishPosts(db, newPosts.slice(0, 1), { now: new Date('2026-10-30T09:00:00Z') })
    const again = await publishPosts(db, newPosts.slice(0, 1))
    expect(again.skipped).toEqual([newPosts[0].slug])

    const res = await publishPosts(db, [{ ...newPosts[0], title: 'Changed' }], {
      update: true,
      now: new Date('2026-11-05T09:00:00Z'),
    })
    expect(res.updated).toEqual([newPosts[0].slug])
    const doc = await db.collection('posts').findOne({ slug: newPosts[0].slug })
    expect(doc!.title).toBe('Changed')
    // publish date is kept so an update doesn't re-order the blog
    expect(doc!.publishedAt).toEqual(new Date('2026-10-30T09:00:00Z'))
  })

  it('saves drafts as unpublished and dry runs write nothing', async () => {
    await publishPosts(db, newPosts.slice(0, 1), { draft: true })
    const draft = await db.collection('posts').findOne({ slug: newPosts[0].slug })
    expect(draft!.published).toBe(false)
    expect(draft!.publishedAt).toBeUndefined()

    const dry = await publishPosts(db, newPosts.slice(1), { dryRun: true })
    expect(dry.inserted).toHaveLength(newPosts.length - 1)
    expect(await db.collection('posts').countDocuments()).toBe(2)
  })
})

describe('Post model', () => {
  it('validates every new post including relatedSafaris and coverImageAlt', async () => {
    await publishPosts(db, newPosts)
    const docs = await PostModel.find({ slug: { $in: newPosts.map((p) => p.slug) } })
    expect(docs).toHaveLength(newPosts.length)
    for (const doc of docs) {
      await expect(doc.validate()).resolves.toBeUndefined()
      expect(doc.relatedSafaris.length).toBeGreaterThan(0)
      expect(doc.coverImageAlt).toBeTruthy()
    }
  })

  it('still loads and validates existing posts that lack the new fields', async () => {
    const legacy = await PostModel.findOne({ slug: LEGACY.slug })
    expect(legacy).not.toBeNull()
    await expect(legacy!.validate()).resolves.toBeUndefined()
    expect(legacy!.coverImageAlt).toBeUndefined()
    expect(legacy!.relatedSafaris).toEqual([])
    expect(legacy!.body).toBe(LEGACY.body)
  })
})
