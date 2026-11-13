/**
 * Divine Travel Nest Safaris — Build the SEO-plan blog posts
 * Usage: npm run blog:build
 *
 * Reads content/blog/drafts/*.md + content/blog/new-posts.config.ts, validates
 * every link, image and tour against the site snapshot (.local/snapshot, from
 * `npm run local:snapshot`), and writes content/blog/new-posts.json.
 * Fails loudly on any broken link, missing image alt, unknown tour or
 * leftover [EDITOR]/⚠ marker so nothing half-finished gets published.
 */

import { readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { NEW_POSTS, STATIC_PATHS } from '../../content/blog/new-posts.config'
import { buildPostFromDraft, parseFrontMatter, type SafariRef } from '../../lib/blog/buildPost'
import { withFixedTourCovers } from '../../lib/blog/imageFixes'

const ROOT = process.cwd()
const DRAFTS = path.join(ROOT, 'content', 'blog', 'drafts')
const OUT = path.join(ROOT, 'content', 'blog', 'new-posts.json')

async function main() {
  const snap = async <T>(name: string) =>
    JSON.parse(await readFile(path.join(ROOT, '.local', 'snapshot', `${name}.json`), 'utf8')) as T

  // Tour cards embed each tour's cover — never ship a known-dead one
  const safaris = withFixedTourCovers(await snap<SafariRef[]>('safaris'))
  const livePosts = await snap<{ slug: string }[]>('posts')
  const destinations = (await snap<{ slug: string; location?: { country?: string } }[]>('destinations')).flatMap((d) =>
    d.location?.country ? [{ slug: d.slug, country: d.location.country }] : [],
  )

  const drafts = await Promise.all(
    NEW_POSTS.map(async (cfg) => ({ cfg, md: await readFile(path.join(DRAFTS, cfg.file), 'utf8') })),
  )
  const newSlugs = drafts.map(({ md }) => parseFrontMatter(md).meta.slug)
  const clash = newSlugs.filter((s) => livePosts.some((p) => p.slug === s))
  if (clash.length) throw new Error(`these slugs already exist on the live site: ${clash.join(', ')}`)

  const ctx = { safaris, postSlugs: [...livePosts.map((p) => p.slug), ...newSlugs], staticPaths: STATIC_PATHS, destinations }

  const built = drafts.map(({ cfg, md }) => {
    try {
      const post = buildPostFromDraft(md, cfg, ctx)
      return { ...post, author: cfg.author }
    } catch (err) {
      throw new Error(`${cfg.file}: ${(err as Error).message}`)
    }
  })

  await writeFile(OUT, JSON.stringify(built, null, 2) + '\n', 'utf8')
  for (const p of built) {
    const imgs = (p.body.match(/<img /g) ?? []).length
    const links = (p.body.match(/<a href="\/en/g) ?? []).length
    const ext = (p.body.match(/<a href="https/g) ?? []).length
    console.log(`  ✓ ${p.slug}  — ${imgs} images, ${links} internal / ${ext} external links, ${p.faqs.length} FAQs, ${p.readingTime} min`)
  }
  console.log(`\nWrote ${path.relative(ROOT, OUT)} (${built.length} posts)`)
}

main().catch((err) => {
  console.error(`\n✗ ${err.message}`)
  process.exit(1)
})
