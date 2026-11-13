import type { Db } from 'mongodb'

export interface ImageFix {
  from: string
  to: string
  /** Post-specific replacement, keyed by post slug, overriding `to` */
  perPost?: Record<string, string>
}

export interface FixImagesResult {
  /** slug → number of image URLs replaced in that post */
  changed: Record<string, number>
  /** Previous coverImage/body of every changed post — for rollback */
  backup: Record<string, { coverImage?: string; body?: string }>
  /** tour slug → number of tour image URLs replaced */
  changedTours: Record<string, number>
  tourBackup: Record<string, unknown>
  /** Names of users whose dead avatar was removed */
  clearedAvatars: string[]
  /** Posts whose stored authorAvatar copy was a dead avatar */
  clearedPostAvatars: number
  avatarBackup: Record<string, unknown>
}

const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

/** Same URL with `&` written as `&amp;`, as it appears inside HTML attributes */
const htmlVariant = (u: string) => u.replace(/&(?!amp;)/g, '&amp;')

/**
 * Replaces broken image URLs in posts' coverImage and body — nothing else.
 * Text, titles, alt text and captions are left exactly as they are.
 */
export async function fixBlogImages(
  db: Db,
  fixes: ImageFix[],
  { dryRun = false, removeAvatars = [] }: { dryRun?: boolean; removeAvatars?: string[] } = {},
): Promise<FixImagesResult> {
  const result: FixImagesResult = {
    changed: {},
    backup: {},
    changedTours: {},
    tourBackup: {},
    clearedAvatars: [],
    clearedPostAvatars: 0,
    avatarBackup: {},
  }
  const posts = db.collection('posts')
  const all = await posts.find({}, { projection: { slug: 1, coverImage: 1, body: 1 } }).toArray()

  for (const post of all) {
    const slug = post.slug as string
    let cover = (post.coverImage as string) ?? ''
    let body = (post.body as string) ?? ''
    let count = 0

    for (const fix of fixes) {
      const to = fix.perPost?.[slug] ?? fix.to
      if (cover === fix.from) {
        cover = to
        count++
      }
      for (const variant of new Set([fix.from, htmlVariant(fix.from)])) {
        const re = new RegExp(escapeRe(variant), 'g')
        const n = (body.match(re) ?? []).length
        if (n) {
          body = body.replace(re, variant === fix.from ? to : htmlVariant(to))
          count += n
        }
      }
    }

    if (!count) continue
    result.changed[slug] = count
    result.backup[slug] = { coverImage: post.coverImage as string, body: post.body as string }
    if (!dryRun) {
      await posts.updateOne({ _id: post._id }, { $set: { coverImage: cover, body } })
    }
  }

  // Tour images: blog posts embed tour cards built from a tour's coverImage,
  // so a dead tour cover also breaks the blog (and comes back on rebuild).
  const safaris = db.collection('safaris')
  const tours = await safaris.find({}, { projection: { slug: 1, coverImage: 1, images: 1 } }).toArray()
  for (const tour of tours) {
    const map = (u: string) => fixes.find((f) => f.from === u)?.to ?? u
    const cover = map((tour.coverImage as string) ?? '')
    const images = ((tour.images as { url: string }[] | undefined) ?? []).map((im) => ({ ...im, url: map(im.url) }))
    const n =
      (cover !== (tour.coverImage ?? '') ? 1 : 0) +
      images.filter((im, i) => im.url !== (tour.images as { url: string }[])[i].url).length
    if (!n) continue
    result.changedTours[tour.slug as string] = n
    result.tourBackup[tour.slug as string] = { coverImage: tour.coverImage, images: tour.images }
    if (!dryRun) await safaris.updateOne({ _id: tour._id }, { $set: { coverImage: cover, images } })
  }

  // Dead author photos: removed rather than replaced (they depict real people);
  // the post page then shows the author's initial
  if (removeAvatars.length) {
    const users = await db
      .collection('users')
      .find({ avatar: { $in: removeAvatars } }, { projection: { name: 1, avatar: 1 } })
      .toArray()
    result.clearedAvatars = users.map((u) => u.name as string)
    result.avatarBackup = Object.fromEntries(users.map((u) => [String(u._id), u.avatar]))
    const stalePosts = await posts.countDocuments({ authorAvatar: { $in: removeAvatars } })
    result.clearedPostAvatars = stalePosts
    if (!dryRun) {
      await db.collection('users').updateMany({ avatar: { $in: removeAvatars } }, { $set: { avatar: '' } })
      await posts.updateMany({ authorAvatar: { $in: removeAvatars } }, { $set: { authorAvatar: '' } })
    }
  }
  return result
}
