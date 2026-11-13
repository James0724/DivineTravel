import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import { MongoMemoryServer } from 'mongodb-memory-server'
import { MongoClient, type Db } from 'mongodb'
import { fixBlogImages } from '@/scripts/content/fix-blog-images-core'
import fixesFile from '@/content/blog/image-fixes.json'

const OLD = 'https://divinetravelnestsafaris.com/wp-content/uploads/2025/12/family-tent.jpg'
const OLD_Q = 'https://images.unsplash.com/photo-1?auto=format&fit=crop'
const NEW = 'https://res.cloudinary.com/x/image/upload/ok.jpg'
const NEW_Q = 'https://res.cloudinary.com/x/image/upload/ok2.jpg?a=1&b=2'

describe('image-fixes.json', () => {
  it('maps every broken URL once, to a different, hosted image', () => {
    const froms = fixesFile.fixes.map((f) => f.from)
    expect(new Set(froms).size).toBe(froms.length)
    for (const f of fixesFile.fixes) {
      expect(f.to).not.toBe(f.from)
      expect(f.to).toMatch(/^https:\/\/(res\.cloudinary\.com|images\.unsplash\.com)\//)
      // never map to another URL that is itself on the broken list
      expect(froms).not.toContain(f.to)
    }
  })
})

describe('fixBlogImages (in-memory MongoDB)', () => {
  let server: MongoMemoryServer
  let client: MongoClient
  let db: Db
  const body = `<p>Intro text stays.</p><figure><img src="${OLD}" alt="Tent"><figcaption>Caption stays</figcaption></figure><img src="${OLD_Q.replace(/&/g, '&amp;')}">`

  beforeAll(async () => {
    server = await MongoMemoryServer.create()
    client = await MongoClient.connect(server.getUri())
    db = client.db('fix-images-test')
    await db.collection('posts').insertMany([
      { slug: 'a', title: 'A', coverImage: OLD_Q, body },
      { slug: 'b', title: 'B', coverImage: OLD_Q, body: '<p>No images</p>' },
      { slug: 'untouched', title: 'C', coverImage: NEW, body: '<p>fine</p>' },
    ])
  })

  afterAll(async () => {
    await client.close()
    await server.stop()
  })

  const fixes = [
    { from: OLD, to: NEW },
    { from: OLD_Q, to: NEW_Q, perPost: { b: NEW } },
  ]

  it('dry run reports but changes nothing', async () => {
    const r = await fixBlogImages(db, fixes, { dryRun: true })
    expect(r.changed).toEqual({ a: 3, b: 1 })
    expect((await db.collection('posts').findOne({ slug: 'a' }))!.body).toBe(body)
  })

  it('replaces cover and body URLs (incl. &amp;-encoded) and keeps the text', async () => {
    await fixBlogImages(db, fixes)
    const a = (await db.collection('posts').findOne({ slug: 'a' }))!
    expect(a.coverImage).toBe(NEW_Q)
    expect(a.body).toContain(`src="${NEW}"`)
    expect(a.body).toContain(`src="${NEW_Q.replace(/&/g, '&amp;')}"`)
    expect(a.body).not.toContain('wp-content')
    expect(a.body).toContain('<p>Intro text stays.</p>')
    expect(a.body).toContain('<figcaption>Caption stays</figcaption>')
    expect(a.title).toBe('A')
  })

  it('uses the per-post override', async () => {
    expect((await db.collection('posts').findOne({ slug: 'b' }))!.coverImage).toBe(NEW)
  })

  it('also fixes tour cover/gallery images (tour cards embedded in posts)', async () => {
    await db.collection('safaris').insertOne({
      slug: 't',
      name: 'Tour',
      coverImage: OLD,
      images: [{ url: OLD, alt: 'x' }, { url: NEW, alt: 'y' }],
    })
    const r = await fixBlogImages(db, fixes)
    expect(r.changedTours).toEqual({ t: 2 })
    const t = (await db.collection('safaris').findOne({ slug: 't' }))!
    expect(t.coverImage).toBe(NEW)
    expect(t.images).toEqual([{ url: NEW, alt: 'x' }, { url: NEW, alt: 'y' }])
    expect(t.name).toBe('Tour')
  })

  it('removes dead author photos (never swaps in another person) and keeps live ones', async () => {
    const DEAD = 'https://divinetravelnestsafaris.com/wp-content/uploads/2025/07/caption-3-550x825.jpg'
    await db.collection('users').insertMany([
      { name: 'Dead Photo', avatar: DEAD },
      { name: 'Live Photo', avatar: NEW },
    ])
    await db.collection('posts').insertOne({ slug: 'by-dead', title: 'D', authorAvatar: DEAD, body: '' })
    const r = await fixBlogImages(db, [], { removeAvatars: [DEAD] })
    expect(r.clearedAvatars).toEqual(['Dead Photo'])
    expect((await db.collection('users').findOne({ name: 'Dead Photo' }))!.avatar).toBe('')
    expect((await db.collection('users').findOne({ name: 'Live Photo' }))!.avatar).toBe(NEW)
    expect((await db.collection('posts').findOne({ slug: 'by-dead' }))!.authorAvatar).toBe('')
  })

  it('is idempotent and leaves other posts alone', async () => {
    const r = await fixBlogImages(db, fixes)
    expect(r.changed).toEqual({})
    expect((await db.collection('posts').findOne({ slug: 'untouched' }))!.coverImage).toBe(NEW)
  })
})
