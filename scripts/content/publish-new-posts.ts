/**
 * Divine Travel Nest Safaris — Publish the SEO-plan blog posts
 *
 *   npm run blog:publish                 insert missing posts into the LOCAL db
 *   npm run blog:publish -- --update     also overwrite these posts if present
 *   npm run blog:publish -- --draft      save as unpublished (review in admin)
 *   npm run blog:publish -- --dry-run    show what would happen, change nothing
 *   npm run blog:publish -- --allow-remote   required for any non-local db
 *
 * Only ever touches the slugs listed in content/blog/new-posts.json — existing
 * posts are never modified or deleted.
 */

import { readFile } from 'node:fs/promises'
import path from 'node:path'
import mongoose from 'mongoose'
import dotenv from 'dotenv'
import { isLocalMongoUri } from '../local/utils'
import { publishPosts, type PublishablePost } from './publish-core'
import { AUTHOR_PROFILES } from '../../content/blog/new-posts.config'

dotenv.config({ path: process.env.ENV_FILE ?? '.env.local' })

const args = new Set(process.argv.slice(2))

async function main() {
  const uri = process.env.MONGODB_URI
  if (!uri) throw new Error('Missing MONGODB_URI')
  const local = isLocalMongoUri(uri)
  if (!local && !args.has('--allow-remote')) {
    throw new Error('MONGODB_URI is not local. Re-run with --allow-remote if you really mean to publish to that database.')
  }

  const posts = JSON.parse(
    await readFile(path.join(process.cwd(), 'content', 'blog', 'new-posts.json'), 'utf8'),
  ) as PublishablePost[]

  await mongoose.connect(uri)
  const db = mongoose.connection.db!
  const dryRun = args.has('--dry-run')
  console.log(`${dryRun ? '[dry run] ' : ''}Target: ${local ? 'LOCAL' : 'REMOTE'} database "${db.databaseName}"`)

  const { inserted, updated, skipped } = await publishPosts(db, posts, {
    update: args.has('--update'),
    draft: args.has('--draft'),
    dryRun,
    authorProfiles: AUTHOR_PROFILES,
    log: console.log,
  })
  console.log(`\nInserted ${inserted.length}, updated ${updated.length}, skipped ${skipped.length}.`)
  await mongoose.disconnect()
}

main().catch(async (err) => {
  console.error(`✗ ${err.message}`)
  await mongoose.disconnect()
  process.exit(1)
})
