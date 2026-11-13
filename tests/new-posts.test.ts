import { describe, it, expect } from 'vitest'
import { existsSync, readFileSync } from 'node:fs'
import path from 'node:path'
import posts from '@/content/blog/new-posts.json'
import { AUTHOR_PROFILES, NEW_POSTS, STATIC_PATHS } from '@/content/blog/new-posts.config'
import { buildPostFromDraft, parseFrontMatter, type SafariRef } from '@/lib/blog/buildPost'
import { withFixedTourCovers } from '@/lib/blog/imageFixes'

/**
 * Content checks for the ten SEO-plan posts — what the plan asks of each
 * article (images, internal/external/tour links, FAQs, title length) and that
 * the committed JSON matches the drafts + config.
 */

// Photos already hosted for the live site (the two Cloudinary accounts it uses)
const SITE_IMAGE_HOSTS = [
  'https://res.cloudinary.com/dk2j3k15k/',
  'https://res.cloudinary.com/qgyno6bc/',
]

const ROOT = path.resolve(__dirname, '..')
const SNAPSHOT = path.join(ROOT, '.local', 'snapshot')
const hasSnapshot = existsSync(path.join(SNAPSHOT, 'safaris.json'))

describe('new SEO-plan posts', () => {
  it('has all thirty-five posts with unique slugs', () => {
    expect(posts).toHaveLength(35)
    expect(new Set(posts.map((p) => p.slug)).size).toBe(posts.length)
  })

  describe.each(posts.map((p) => [p.slug, p] as const))('%s', (_slug, post) => {
    const imgs = [...post.body.matchAll(/<img src="([^"]+)" alt="([^"]*)"/g)]
    const internal = [...post.body.matchAll(/<a href="(\/en\/[^"]*)"/g)].map((m) => m[1])
    const external = [...post.body.matchAll(/<a href="(https:[^"]+)"([^>]*)>/g)]

    it('is image-rich: at least six in-article photos plus a cover, all with descriptive alt text', () => {
      expect(imgs.length).toBeGreaterThanOrEqual(6)
      for (const [, , alt] of imgs) expect(alt.trim().length).toBeGreaterThan(10)
      expect(post.coverImage).toBeTruthy()
      expect(post.coverImageAlt.length).toBeGreaterThan(10)
    })

    it('shows every photo at a fixed shape: side, wide, gallery or tour call-out', () => {
      // Strip galleries and call-outs, then every remaining figure must carry a layout class
      const rest = post.body.replace(/<div class="(gallery|tour-callout)">[\s\S]*?<\/div>/g, '')
      for (const [, cls] of rest.matchAll(/<figure( class="[^"]*")?>/g)) {
        expect(cls, 'figure without a layout').toMatch(/class="(left|right|wide)( tall)?"/)
      }
      expect(rest).not.toMatch(/<img(?![^>]*>\s*(<figcaption>|<\/figure>))/)
    })

    it('blends photos with the text: a gallery and at least one side figure', () => {
      expect(post.body).toContain('<div class="gallery">')
      expect(post.body).toMatch(/<figure class="(left|right)/)
    })

    it('is bylined to the Content Manager', () => {
      expect((post as { author?: string }).author).toBe('Content Manager')
      expect(AUTHOR_PROFILES['Content Manager']).toBeDefined()
    })

    it('uses images that already exist on the website', () => {
      for (const src of [post.coverImage, ...imgs.map((m) => m[1])]) {
        expect(SITE_IMAGE_HOSTS.some((h) => src.startsWith(h)), src).toBe(true)
      }
    })

    it('links internally to tours and to other blog posts', () => {
      expect(internal.length).toBeGreaterThanOrEqual(5)
      expect(internal.some((h) => h.startsWith('/en/safaris/'))).toBe(true)
      expect(internal.some((h) => h.startsWith('/en/african-travel-blog/'))).toBe(true)
    })

    it('cites external sources, opened safely in a new tab', () => {
      expect(external.length).toBeGreaterThanOrEqual(1)
      for (const [, , attrs] of external) expect(attrs).toContain('rel="noopener noreferrer"')
    })

    it('features related tours and an inline tour call-out', () => {
      expect(post.relatedSafaris.length).toBeGreaterThanOrEqual(2)
      expect(post.body).toContain('<div class="tour-callout">')
    })

    it('has FAQs for the FAQ section and schema', () => {
      expect(post.faqs.length).toBeGreaterThanOrEqual(3)
      for (const f of post.faqs) {
        expect(f.question.endsWith('?')).toBe(true)
        expect(f.answer).not.toMatch(/\]\(|\*\*/)
      }
    })

    it('meets the SEO field rules (title ≤ 60 chars, no brand, excerpt ≤ 300)', () => {
      expect(post.title).toBeTruthy()
      expect(post.seo.metaTitle.length).toBeLessThanOrEqual(60)
      expect(post.seo.metaTitle).not.toMatch(/Divine Travel Nest/)
      expect(post.excerpt.length).toBeLessThanOrEqual(300)
      expect(post.seo.keywords.length).toBeGreaterThanOrEqual(3)
    })

    it('contains no editorial placeholders', () => {
      expect(JSON.stringify(post)).not.toMatch(/\[EDITOR|⚠|Editorial pack|TODO/)
    })
  })

  it.skipIf(!hasSnapshot)('is in sync with the drafts and config (run `npm run blog:build` if this fails)', () => {
    const safaris = withFixedTourCovers(JSON.parse(readFileSync(path.join(SNAPSHOT, 'safaris.json'), 'utf8')) as SafariRef[])
    const live = JSON.parse(readFileSync(path.join(SNAPSHOT, 'posts.json'), 'utf8')) as { slug: string }[]
    const destinations = (
      JSON.parse(readFileSync(path.join(SNAPSHOT, 'destinations.json'), 'utf8')) as { slug: string; location?: { country?: string } }[]
    ).flatMap((d) => (d.location?.country ? [{ slug: d.slug, country: d.location.country }] : []))
    const drafts = NEW_POSTS.map((c) => readFileSync(path.join(ROOT, 'content', 'blog', 'drafts', c.file), 'utf8'))
    const ctx = {
      safaris,
      postSlugs: [...live.map((p) => p.slug), ...drafts.map((d) => parseFrontMatter(d).meta.slug)],
      staticPaths: STATIC_PATHS,
      destinations,
    }
    const rebuilt = NEW_POSTS.map((cfg, i) => ({ ...buildPostFromDraft(drafts[i], cfg, ctx), author: cfg.author }))
    expect(rebuilt).toEqual(posts)
  })

  it.skipIf(!hasSnapshot)('does not reuse any slug of an existing live post', () => {
    const live = JSON.parse(readFileSync(path.join(SNAPSHOT, 'posts.json'), 'utf8')) as { slug: string }[]
    const liveSlugs = new Set(live.map((p) => p.slug))
    for (const p of posts) expect(liveSlugs.has(p.slug)).toBe(false)
  })
})
