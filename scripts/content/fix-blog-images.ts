/**
 * Divine Travel Nest Safaris — Replace broken blog images
 *
 *   npm run blog:fix-images                   fix the LOCAL db
 *   npm run blog:fix-images -- --dry-run      list what would change
 *   npm run blog:fix-images -- --allow-remote required for any non-local db
 *
 * Swaps only image URLs listed in content/blog/image-fixes.json (old WordPress
 * uploads and deleted stock photos) for working site photos. Post text is not
 * touched. A backup of every changed post is written to .local/ first.
 */

import { mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import mongoose from 'mongoose'
import dotenv from 'dotenv'
import { isLocalMongoUri } from '../local/utils'
import { fixBlogImages, type ImageFix } from './fix-blog-images-core'

dotenv.config({ path: process.env.ENV_FILE ?? '.env.local' })
const args = new Set(process.argv.slice(2))

async function main() {
  const uri = process.env.MONGODB_URI
  if (!uri) throw new Error('Missing MONGODB_URI')
  const local = isLocalMongoUri(uri)
  if (!local && !args.has('--allow-remote')) {
    throw new Error('MONGODB_URI is not local. Re-run with --allow-remote if you really mean to change that database.')
  }
  const dryRun = args.has('--dry-run')
  const { fixes, removeAvatars } = JSON.parse(
    await readFile(path.join(process.cwd(), 'content', 'blog', 'image-fixes.json'), 'utf8'),
  ) as { fixes: ImageFix[]; removeAvatars?: { urls: string[] } }
  const opts = { removeAvatars: removeAvatars?.urls ?? [] }

  await mongoose.connect(uri)
  const db = mongoose.connection.db!
  console.log(`${dryRun ? '[dry run] ' : ''}Target: ${local ? 'LOCAL' : 'REMOTE'} database "${db.databaseName}"\n`)

  const preview = await fixBlogImages(db as never, fixes, { ...opts, dryRun: true })
  if (!dryRun && (Object.keys(preview.changed).length || Object.keys(preview.changedTours).length || preview.clearedAvatars.length)) {
    const dir = path.join(process.cwd(), '.local')
    await mkdir(dir, { recursive: true })
    const file = path.join(dir, `blog-images-backup-${new Date().toISOString().replace(/[:.]/g, '-')}.json`)
    await writeFile(
      file,
      JSON.stringify(
        { database: db.databaseName, posts: preview.backup, tours: preview.tourBackup, avatars: preview.avatarBackup },
        null,
        2,
      ),
    )
    console.log(`Backup of the changed posts: ${file}\n`)
  }
  const r = dryRun ? preview : await fixBlogImages(db as never, fixes, opts)
  for (const [slug, n] of Object.entries(r.changed)) console.log(`  ${n} image${n > 1 ? 's' : ''}  ${slug}`)
  const total = Object.values(r.changed).reduce((a, b) => a + b, 0)
  for (const [slug, n] of Object.entries(r.changedTours)) console.log(`  ${n} tour image${n > 1 ? 's' : ''}  ${slug} (tour)`)
  if (r.clearedAvatars.length)
    console.log(`  removed dead author photo: ${r.clearedAvatars.join(', ')} (+ ${r.clearedPostAvatars} posts' stored copy)`)
  console.log(
    `\n${dryRun ? 'Would replace' : 'Replaced'} ${total} image URLs in ${Object.keys(r.changed).length} posts` +
      ` and ${Object.values(r.changedTours).reduce((a, b) => a + b, 0)} in ${Object.keys(r.changedTours).length} tours.`,
  )
  await mongoose.disconnect()
}

main().catch(async (err) => {
  console.error(`✗ ${err.message}`)
  await mongoose.disconnect()
  process.exit(1)
})
