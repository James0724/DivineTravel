import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import { MongoMemoryServer } from 'mongodb-memory-server'
import { MongoClient, type Db } from 'mongodb'
import { SAFARI_SEO } from '@/content/safaris/seo.config'
import {
  cleanSafariTitle,
  clampDescription,
  destinationLink,
  safariHub,
  countriesFromEntry,
} from '@/lib/seo/safariSeo'
import { applySafariSeo } from '@/scripts/content/safari-seo-core'

const entries = Object.entries(SAFARI_SEO)

describe('tour SEO config', () => {
  it('covers the 37 live tours', () => {
    expect(entries.length).toBe(37)
  })

  it.each(entries)('%s: title is keyword-first, ≤60 chars, brand-free', (_slug, e) => {
    expect(e.title.length).toBeLessThanOrEqual(60)
    expect(e.title).not.toMatch(/divine|acacia/i)
    expect(e.title).toBe(e.title.trim())
    expect(e.title).not.toMatch(/[&|,–-]$/)
  })

  it.each(entries)('%s: description is 120–160 chars with no prices', (_slug, e) => {
    expect(e.description.length).toBeGreaterThanOrEqual(120)
    expect(e.description.length).toBeLessThanOrEqual(160)
    expect(e.description).not.toMatch(/\$|USD|KSh|\d{3,},?\d*\s*\/\s*person/i)
  })

  it.each(entries)('%s: has a primary keyword plus long-tail variants, all lower-case', (_slug, e) => {
    expect(e.keywords.length).toBeGreaterThanOrEqual(6)
    for (const k of e.keywords) expect(k).toBe(k.toLowerCase())
    expect(new Set(e.keywords).size).toBe(e.keywords.length)
  })

  it.each(entries)('%s: links to at least 3 guides and 1 destination', (_slug, e) => {
    expect(e.guides.length).toBeGreaterThanOrEqual(3)
    expect(e.destinations.length).toBeGreaterThanOrEqual(1)
    for (const d of e.destinations) expect(d).toMatch(/^(kenya|tanzania|uganda|rwanda)\/[a-z0-9-]+$/)
  })

  it('gives every tour its own primary keyword (no cannibalisation)', () => {
    const primaries = entries.map(([, e]) => e.keywords[0])
    expect(new Set(primaries).size).toBe(primaries.length)
  })

  it('never uses one tour’s primary keyword as another tour’s keyword', () => {
    for (const [slug, e] of entries) {
      for (const [other, o] of entries) {
        if (other !== slug) expect(o.keywords, `${other} reuses ${slug}'s primary`).not.toContain(e.keywords[0])
      }
    }
  })

  it('gives every tour a unique title and description', () => {
    expect(new Set(entries.map(([, e]) => e.title)).size).toBe(entries.length)
    expect(new Set(entries.map(([, e]) => e.description)).size).toBe(entries.length)
  })
})

describe('cleanSafariTitle', () => {
  it('removes our brand so the layout template does not double it', () => {
    expect(cleanSafariTitle('2 Days Amboseli Safari | Divine Travel Nest Safaris', 'x')).toBe('2 Days Amboseli Safari')
  })
  it('removes the stale Acacia Safaris brand', () => {
    expect(cleanSafariTitle('Great Wildebeest Migration Safari Kenya | Acacia Safaris', 'x')).toBe(
      'Great Wildebeest Migration Safari Kenya',
    )
  })
  it('drops a dangling joiner from a truncated legacy title', () => {
    expect(cleanSafariTitle('Nairobi National Park Half Day Tour &', 'x')).toBe('Nairobi National Park Half Day Tour')
  })
  it('falls back when empty', () => {
    expect(cleanSafariTitle('  ', '3 Days Masai Mara Safari')).toBe('3 Days Masai Mara Safari')
  })
})

describe('clampDescription', () => {
  it('keeps short text as is', () => {
    expect(clampDescription('Short and sweet.')).toBe('Short and sweet.')
  })
  it('cuts long text at a word boundary with an ellipsis', () => {
    const out = clampDescription('word '.repeat(60))
    expect(out.length).toBeLessThanOrEqual(158)
    expect(out.endsWith('word…')).toBe(true)
  })
  it('strips HTML', () => {
    expect(clampDescription('<p>Hello <b>world</b></p>')).toBe('Hello world')
  })
})

describe('hub and destination links', () => {
  it('sends single-country tours to their country hub', () => {
    expect(safariHub(['Kenya'])?.href).toBe('/safaris/kenya')
  })
  it('sends multi-country tours to the cross-country hub', () => {
    expect(safariHub(countriesFromEntry(SAFARI_SEO['8-day-kenya-and-tanzania-safari']))?.href).toBe(
      '/safaris/cross-country-safaris',
    )
  })
  it('builds park links with the destination name', () => {
    expect(destinationLink('kenya/masai-mara-national-reserve', new Map([['masai-mara-national-reserve', 'Masai Mara National Reserve']]))).toEqual({
      href: '/destinations/kenya/masai-mara-national-reserve',
      label: 'Masai Mara National Reserve',
    })
  })
})

describe('applySafariSeo (in-memory MongoDB)', () => {
  let server: MongoMemoryServer
  let client: MongoClient
  let db: Db
  const slug = '3-days-masai-mara-safari'
  const tour = {
    slug,
    name: '3 Days Masai Mara Safari',
    tagline: 'Original tagline',
    description: '<p>Original copy</p>',
    active: true,
    seo: { metaTitle: 'Old', metaDescription: 'Old desc', keywords: [] },
  }

  beforeAll(async () => {
    server = await MongoMemoryServer.create()
    client = await MongoClient.connect(server.getUri())
    db = client.db('safari-seo-test')
    await db.collection('safaris').insertMany([
      { ...tour },
      { slug: 'not-in-config', name: 'Other', active: true, seo: { metaTitle: 'Keep me' } },
    ])
    await db.collection('posts').insertOne({ slug: 'masai-mara-park-fees-2026-2027', published: true })
    await db.collection('destinations').insertOne({
      slug: 'masai-mara-national-reserve',
      active: true,
      location: { country: 'Kenya' },
    })
  })

  afterAll(async () => {
    await client.close()
    await server.stop()
  })

  it('dry run changes nothing', async () => {
    const r = await applySafariSeo(db, { [slug]: SAFARI_SEO[slug] }, { dryRun: true })
    expect(r.updated).toEqual([slug])
    expect((await db.collection('safaris').findOne({ slug }))!.seo.metaTitle).toBe('Old')
  })

  it('updates only the seo fields, keeps the tour copy and other tours', async () => {
    const r = await applySafariSeo(db, { [slug]: SAFARI_SEO[slug] })
    const doc = (await db.collection('safaris').findOne({ slug }))!
    expect(doc.seo.metaTitle).toBe(SAFARI_SEO[slug].title)
    expect(doc.seo.keywords).toEqual(SAFARI_SEO[slug].keywords)
    expect(doc.name).toBe(tour.name)
    expect(doc.tagline).toBe(tour.tagline)
    expect(doc.description).toBe(tour.description)
    expect((await db.collection('safaris').findOne({ slug: 'not-in-config' }))!.seo.metaTitle).toBe('Keep me')
    expect(r.backup[slug]).toMatchObject({ metaTitle: 'Old' })
    expect(r.unconfigured).toEqual(['not-in-config'])
  })

  it('is idempotent', async () => {
    const r = await applySafariSeo(db, { [slug]: SAFARI_SEO[slug] })
    expect(r.updated).toEqual([])
    expect(r.unchanged).toEqual([slug])
  })

  it('reports guide and destination links that would be broken', async () => {
    const r = await applySafariSeo(db, { [slug]: SAFARI_SEO[slug] }, { dryRun: true })
    expect(r.missingGuides).toContain('what-to-expect-on-a-3-days-masai-mara-safari')
    expect(r.missingGuides).not.toContain('masai-mara-park-fees-2026-2027')
    expect(r.missingDestinations).toEqual([])
  })
})
