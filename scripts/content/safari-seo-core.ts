import type { Db } from 'mongodb'
import type { SafariSeoEntry } from '../../content/safaris/seo.config'

export interface ApplySafariSeoResult {
  updated: string[]
  unchanged: string[]
  /** Slugs in the config with no matching safari in this database */
  missingSafaris: string[]
  /** Active safaris that have no config entry (they keep their current SEO) */
  unconfigured: string[]
  /** Guide slugs the config links to that are not published posts here */
  missingGuides: string[]
  /** Destination refs the config links to that are not active destinations here */
  missingDestinations: string[]
  /** Previous seo values of every changed safari, keyed by slug — for rollback */
  backup: Record<string, unknown>
}

/**
 * Writes title/description/keywords from the config into `safaris.seo` —
 * and nothing else. Tour copy (name, tagline, description, itinerary, prices)
 * is never touched. Also reports broken internal links before they ship.
 */
export async function applySafariSeo(
  db: Db,
  entries: Record<string, SafariSeoEntry>,
  { dryRun = false, log = (_: string) => {} }: { dryRun?: boolean; log?: (m: string) => void } = {},
): Promise<ApplySafariSeoResult> {
  const result: ApplySafariSeoResult = {
    updated: [],
    unchanged: [],
    missingSafaris: [],
    unconfigured: [],
    missingGuides: [],
    missingDestinations: [],
    backup: {},
  }
  const safaris = db.collection('safaris')

  const existing = await safaris
    .find({}, { projection: { slug: 1, seo: 1, active: 1 } })
    .toArray()
  const bySlug = new Map(existing.map((s) => [s.slug as string, s]))

  for (const s of existing) {
    if (s.active && !entries[s.slug as string]) result.unconfigured.push(s.slug as string)
  }

  for (const [slug, entry] of Object.entries(entries)) {
    const doc = bySlug.get(slug)
    if (!doc) {
      result.missingSafaris.push(slug)
      continue
    }
    const next = { metaTitle: entry.title, metaDescription: entry.description, keywords: entry.keywords }
    const prev = (doc.seo ?? {}) as Record<string, unknown>
    const same =
      prev.metaTitle === next.metaTitle &&
      prev.metaDescription === next.metaDescription &&
      JSON.stringify(prev.keywords ?? []) === JSON.stringify(next.keywords)
    if (same) {
      result.unchanged.push(slug)
      continue
    }
    result.backup[slug] = prev
    if (!dryRun) {
      await safaris.updateOne(
        { _id: doc._id },
        {
          $set: {
            'seo.metaTitle': next.metaTitle,
            'seo.metaDescription': next.metaDescription,
            'seo.keywords': next.keywords,
          },
        },
      )
    }
    result.updated.push(slug)
    log(`${dryRun ? '[dry run] would update' : 'updated'}  ${slug}\n    "${next.metaTitle}"`)
  }

  // Link checks — the tour page silently skips a missing guide, so surface it here
  const guideSlugs = [...new Set(Object.values(entries).flatMap((e) => e.guides))]
  const published = new Set(
    (
      await db
        .collection('posts')
        .find({ slug: { $in: guideSlugs }, published: true }, { projection: { slug: 1 } })
        .toArray()
    ).map((p) => p.slug as string),
  )
  result.missingGuides = guideSlugs.filter((g) => !published.has(g))

  const destRefs = [...new Set(Object.values(entries).flatMap((e) => e.destinations))]
  const destSlugs = destRefs.map((r) => r.split('/')[1])
  const activeDest = new Set(
    (
      await db
        .collection('destinations')
        .find({ slug: { $in: destSlugs }, active: true }, { projection: { slug: 1, location: 1 } })
        .toArray()
    ).map((d) => `${String(d.location?.country ?? '').toLowerCase()}/${d.slug}`),
  )
  result.missingDestinations = destRefs.filter((r) => !activeDest.has(r))

  return result
}
