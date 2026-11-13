/**
 * Divine Travel Nest Safaris — Apply the tour-page SEO layer
 *
 *   npm run safari:seo                   update seo fields in the LOCAL db
 *   npm run safari:seo -- --dry-run      show what would change, change nothing
 *   npm run safari:seo -- --allow-remote required for any non-local db
 *
 * Writes only safaris.seo.{metaTitle,metaDescription,keywords} from
 * content/safaris/seo.config.ts. A backup of the replaced values is saved to
 * .local/safari-seo-backup-<timestamp>.json before anything is written.
 */

import { mkdir, writeFile } from 'node:fs/promises'
import path from 'node:path'
import mongoose from 'mongoose'
import dotenv from 'dotenv'
import { isLocalMongoUri } from '../local/utils'
import { applySafariSeo } from './safari-seo-core'
import { SAFARI_SEO } from '../../content/safaris/seo.config'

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

  await mongoose.connect(uri)
  const db = mongoose.connection.db!
  console.log(`${dryRun ? '[dry run] ' : ''}Target: ${local ? 'LOCAL' : 'REMOTE'} database "${db.databaseName}"\n`)

  // Dry run first to capture the backup, then write
  const preview = await applySafariSeo(db as never, SAFARI_SEO, { dryRun: true })
  if (!dryRun && preview.updated.length) {
    const dir = path.join(process.cwd(), '.local')
    await mkdir(dir, { recursive: true })
    const file = path.join(dir, `safari-seo-backup-${new Date().toISOString().replace(/[:.]/g, '-')}.json`)
    await writeFile(file, JSON.stringify({ database: db.databaseName, seo: preview.backup }, null, 2))
    console.log(`Backup of previous SEO values: ${file}\n`)
  }
  const r = dryRun ? preview : await applySafariSeo(db as never, SAFARI_SEO, { log: console.log })
  if (dryRun) for (const s of r.updated) console.log(`[dry run] would update  ${s}\n    "${SAFARI_SEO[s].title}"`)

  console.log(`\n${dryRun ? 'Would update' : 'Updated'} ${r.updated.length}, unchanged ${r.unchanged.length}.`)
  if (r.missingSafaris.length) console.log(`⚠ In config but not in this db: ${r.missingSafaris.join(', ')}`)
  if (r.unconfigured.length) console.log(`⚠ Active tours with no SEO entry: ${r.unconfigured.join(', ')}`)
  if (r.missingGuides.length) console.log(`⚠ Guide links to unpublished/missing posts (skipped on the page): ${r.missingGuides.join(', ')}`)
  if (r.missingDestinations.length) console.log(`⚠ Destination links to missing pages: ${r.missingDestinations.join(', ')}`)
  await mongoose.disconnect()
}

main().catch(async (err) => {
  console.error(`✗ ${err.message}`)
  await mongoose.disconnect()
  process.exit(1)
})
