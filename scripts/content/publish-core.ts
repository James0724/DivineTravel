import { randomBytes } from 'node:crypto'
import bcrypt from 'bcryptjs'
import type { Db } from 'mongodb'

export interface PublishablePost {
  slug: string
  author: string
  [key: string]: unknown
}

/** A byline such as "Content Manager": shown on posts, but not a login */
export interface AuthorProfile {
  title: string
  bio: string
}

export interface PublishOptions {
  /** Bylines to create (as inactive users) when no user has that name yet */
  authorProfiles?: Record<string, AuthorProfile>
  /** Overwrite posts in this set that already exist (never touches other posts) */
  update?: boolean
  /** Save as unpublished drafts for review in the admin */
  draft?: boolean
  dryRun?: boolean
  now?: Date
  log?: (line: string) => void
}

export interface PublishResult {
  inserted: string[]
  updated: string[]
  skipped: string[]
}

/**
 * Upserts the given posts by slug. Only documents whose slug is in `posts`
 * are read or written; everything else in the collection is left alone.
 */
export async function publishPosts(db: Db, posts: PublishablePost[], opts: PublishOptions = {}): Promise<PublishResult> {
  const log = opts.log ?? (() => {})
  const users = db.collection('users')
  const postsCol = db.collection('posts')
  const fallbackAuthor = await users.findOne({ role: { $in: ['super_admin', 'admin'] } })
  const result: PublishResult = { inserted: [], updated: [], skipped: [] }

  for (const { author: authorName, ...post } of posts) {
    const author =
      (await users.findOne({ name: authorName })) ??
      (await createAuthorProfile(db, authorName, opts.authorProfiles?.[authorName], opts)) ??
      fallbackAuthor
    if (!author) throw new Error(`No user named "${authorName}" and no admin to fall back to`)
    if (author.name !== authorName) log(`  ! ${post.slug}: author "${authorName}" not found, using ${author.name}`)

    const existing = await postsCol.findOne({ slug: post.slug })
    if (existing && !opts.update) {
      log(`  – ${post.slug} exists (use --update to overwrite)`)
      result.skipped.push(post.slug)
      continue
    }

    const now = opts.now ?? new Date()
    // Keep the original publish date on updates so the post doesn't jump to the top;
    // drafts get none (the admin sets it on first publish)
    const publishedAt = existing?.publishedAt ?? (opts.draft ? undefined : now)
    const doc = {
      ...post,
      author: author._id,
      published: !opts.draft,
      ...(publishedAt ? { publishedAt } : {}),
      updatedAt: now,
    }

    if (opts.dryRun) {
      log(`  ${existing ? 'would update' : 'would insert'} ${post.slug}`)
      ;(existing ? result.updated : result.inserted).push(post.slug)
      continue
    }
    if (existing) {
      await postsCol.updateOne({ _id: existing._id }, { $set: doc })
      result.updated.push(post.slug)
      log(`  ↻ ${post.slug}`)
    } else {
      await postsCol.insertOne({ ...doc, createdAt: now })
      result.inserted.push(post.slug)
      log(`  ✓ ${post.slug}`)
    }
  }
  return result
}

/**
 * Creates a byline user that cannot sign in: inactive (the login only accepts
 * active users), a random password nobody knows, and a reserved .invalid email.
 */
async function createAuthorProfile(db: Db, name: string, profile: AuthorProfile | undefined, opts: PublishOptions) {
  if (!profile) return null
  const now = opts.now ?? new Date()
  const doc = {
    name,
    email: `${name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}@authors.invalid`,
    password: await bcrypt.hash(randomBytes(24).toString('hex'), 12),
    role: 'editor',
    title: profile.title,
    bio: profile.bio,
    active: false,
    createdAt: now,
    updatedAt: now,
  }
  if (opts.dryRun) {
    opts.log?.(`  would create author profile "${name}"`)
    return { ...doc, _id: undefined }
  }
  const { insertedId } = await db.collection('users').insertOne(doc)
  opts.log?.(`  + author profile "${name}" (cannot log in)`)
  return { ...doc, _id: insertedId }
}
