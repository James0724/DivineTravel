import { Lexer, Parser, type Token, type TokensList } from 'marked'
import type { PostCategory } from '@/types'

/**
 * Turns an SEO-plan markdown draft (content/blog/drafts) plus its editorial
 * config into a Post document: image-rich HTML body, FAQs, SEO fields and
 * related tours. Pure — no I/O — so it is unit-tested directly.
 */

/**
 * Figure layouts (all crop to a fixed shape, so photos line up whatever their
 * original size):
 *  - left / right: floated beside the section's text, 4:3 (or 4:5 when `tall`);
 *    placed straight after the heading so the paragraphs wrap around it
 *  - wide: 16:9, full column width (breaks out of the column on large screens)
 */
export type FigureLayout = 'left' | 'right' | 'wide'

export interface DraftFigure {
  after: string
  src: string
  alt: string
  caption?: string
  layout: FigureLayout
  tall?: boolean
  /** Wide figures only: place at the end of the section (e.g. when it opens with a table and its footnote) */
  position?: 'end'
}

export interface GalleryImage {
  src: string
  alt: string
  caption?: string
}

/** A row of three equally sized photos, placed at the end of its section */
export interface DraftGallery {
  after: string
  images: GalleryImage[]
}

export interface DraftTourCallout {
  after: string
  safari: string
  blurb: string
}

export interface DraftConfig {
  category: PostCategory
  tags: string[]
  featured?: boolean
  cover: { src: string; alt: string }
  figures: DraftFigure[]
  galleries?: DraftGallery[]
  tourCallouts: DraftTourCallout[]
  relatedSafaris: string[]
  replace?: [string, string][]
}

export interface SafariRef {
  slug: string
  name: string
  coverImage?: string
  duration?: number
  durationLabel?: string
}

export interface BuildContext {
  safaris: SafariRef[]
  /** Blog slugs that exist (live posts + the posts being built) */
  postSlugs: string[]
  /** Non-dynamic site paths that may be linked, without the /en prefix */
  staticPaths: string[]
}

export interface BuiltPost {
  title: string
  slug: string
  excerpt: string
  body: string
  coverImage: string
  coverImageAlt: string
  category: PostCategory
  tags: string[]
  faqs: { question: string; answer: string }[]
  relatedSafaris: string[]
  featured: boolean
  readingTime: number
  seo: { metaTitle: string; metaDescription: string; keywords: string[] }
}

const COUNTRY_SAFARI_PAGES = ['kenya', 'tanzania', 'uganda', 'rwanda', 'cross-country-safaris']

// ─── Markdown helpers ────────────────────────────────────────────────────────

export function parseFrontMatter(md: string): { meta: Record<string, string>; content: string } {
  const m = md.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n/)
  if (!m) return { meta: {}, content: md }
  const meta: Record<string, string> = {}
  for (const line of m[1].split(/\r?\n/)) {
    const kv = line.match(/^([a-z0-9_]+):\s*(.*)$/i)
    if (kv) meta[kv[1]] = kv[2].replace(/^"(.*)"$/, '$1').trim()
  }
  return { meta, content: md.slice(m[0].length) }
}

/** Removes the article's internal-only parts: editorial pack, notes, H1, [EDITOR] tags */
export function stripEditorial(content: string): string {
  let out = content.replace(/\r\n/g, '\n')
  const pack = out.search(/\n(---\n+)?## Editorial pack/)
  if (pack !== -1) out = out.slice(0, pack)
  return out
    .split('\n')
    .filter((l) => !/^>\s*\*\*Publishing note/.test(l) && !/^# /.test(l))
    .join('\n')
    .replace(/\s*\[EDITOR[^\]]*\]/g, '')
    .replace(/\n---\s*$/, '')
    .trim()
}

const mdLinkToText = (s: string) => s.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
const stripInlineMd = (s: string) => mdLinkToText(s).replace(/\*\*|__|\*|`/g, '').replace(/⚠\s*/g, '').trim()

/** Pulls the "Frequently asked questions" section out as {question, answer} pairs */
export function extractFaqs(content: string): { content: string; faqs: { question: string; answer: string }[] } {
  const re = /\n## Frequently asked questions\n([\s\S]*?)(?=\n## |$)/
  const m = content.match(re)
  if (!m) return { content, faqs: [] }

  const faqs: { question: string; answer: string }[] = []
  const lines = m[1].split('\n')
  for (let i = 0; i < lines.length; i++) {
    const q = lines[i].match(/^\*\*(.+?)\*\*\s*$/)
    if (!q) continue
    const answer: string[] = []
    while (i + 1 < lines.length && lines[i + 1].trim() !== '' && !/^\*\*.+\*\*\s*$/.test(lines[i + 1])) {
      answer.push(lines[++i].trim())
    }
    if (answer.length) faqs.push({ question: stripInlineMd(q[1]), answer: stripInlineMd(answer.join(' ')) })
  }
  return { content: content.replace(re, ''), faqs }
}

/**
 * Turns a "## Key takeaways" section (a bullet list) into a highlighted box
 * that sits under the introduction, so it isn't another heading in the
 * article's contents.
 */
export function takeawaysToBox(content: string): string {
  return content.replace(
    /\n## Key takeaways\n+([\s\S]*?)(?=\n## |$)/,
    (_m, list: string) => `\n<div class="takeaways"><p><strong>Key takeaways</strong></p>\n\n${list.trim()}\n\n</div>\n`,
  )
}

// ─── HTML builders ───────────────────────────────────────────────────────────

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

export function figureHtml(f: Omit<DraftFigure, 'after' | 'layout' | 'position'> & { layout?: FigureLayout }): string {
  const classes = [f.layout, f.tall && 'tall'].filter(Boolean).join(' ')
  const cls = classes ? ` class="${classes}"` : ''
  const cap = f.caption ? `<figcaption>${esc(f.caption)}</figcaption>` : ''
  return `<figure${cls}><img src="${esc(f.src)}" alt="${esc(f.alt)}">${cap}</figure>`
}

export const GALLERY_SIZE = 3

export function galleryHtml(g: DraftGallery): string {
  if (g.images.length !== GALLERY_SIZE) throw new Error(`gallery after "${g.after}" needs exactly ${GALLERY_SIZE} images`)
  return `<div class="gallery">${g.images.map((img) => figureHtml(img)).join('')}</div>`
}

function durationText(s: SafariRef): string {
  if (s.durationLabel) return s.durationLabel
  if (!s.duration) return ''
  return s.duration < 1 ? 'Day trip' : `${s.duration} day${s.duration === 1 ? '' : 's'}`
}

export function tourCalloutHtml(c: DraftTourCallout, safari: SafariRef): string {
  const meta = ['Tour', durationText(safari)].filter(Boolean).join(' · ')
  const img = safari.coverImage
    ? `<figure><img src="${esc(safari.coverImage)}" alt="${esc(safari.name)}"></figure>`
    : ''
  return (
    `<div class="tour-callout">${img}<p><strong>${esc(meta)}</strong>` +
    `<a href="/en/safaris/${safari.slug}">${esc(safari.name)}</a> — ${esc(c.blurb)}</p></div>`
  )
}

/** Wraps tables, numbers ordered lists, turns ⚠ paragraphs into note boxes, marks external links */
export function decorateHtml(html: string): string {
  return html
    .replace(/<table>([\s\S]*?)<\/table>/g, '<div class="table-wrap"><table>$1</table></div>')
    .replace(/<ol>/g, '<ol class="steps">')
    .replace(/<p>⚠\s*([\s\S]*?)<\/p>/g, '<div class="note"><p>$1</p></div>')
    .replace(/\s*⚠\s*/g, ' ')
    .replace(/<p>\s*<\/p>\n?/g, '')
    .replace(/<a href="(https?:\/\/[^"]+)">/g, '<a href="$1" target="_blank" rel="noopener noreferrer">')
    .replace(/ +<\/(p|td|li)>/g, '</$1>')
    .replace(/(<(?:p|td|li)>) +/g, '$1')
}

// ─── Validation ──────────────────────────────────────────────────────────────

export function findLinkProblems(html: string, ctx: BuildContext): string[] {
  const problems: string[] = []
  const safariSlugs = new Set(ctx.safaris.map((s) => s.slug))
  const postSlugs = new Set(ctx.postSlugs)
  const statics = new Set(ctx.staticPaths)

  for (const [, href] of html.matchAll(/<a href="([^"]+)"/g)) {
    if (/^https:\/\//.test(href)) continue
    if (/^http:\/\//.test(href)) {
      problems.push(`insecure external link: ${href}`)
      continue
    }
    const path = href.replace(/[#?].*$/, '')
    const m = path.match(/^\/en(\/.*)?$/)
    if (!m) {
      problems.push(`internal link without /en prefix: ${href}`)
      continue
    }
    const rest = m[1] ?? '/'
    const safari = rest.match(/^\/safaris\/([^/]+)$/)
    const post = rest.match(/^\/african-travel-blog\/([^/]+)$/)
    if (safari) {
      if (!safariSlugs.has(safari[1]) && !COUNTRY_SAFARI_PAGES.includes(safari[1])) {
        problems.push(`unknown safari: ${href}`)
      }
    } else if (post) {
      if (!postSlugs.has(post[1])) problems.push(`unknown blog post: ${href}`)
    } else if (!statics.has(rest)) {
      problems.push(`unknown page: ${href}`)
    }
  }
  return problems
}

// ─── Build ───────────────────────────────────────────────────────────────────

function headingIndex(tokens: Token[], heading: string): number {
  return tokens.findIndex(
    (t) => t.type === 'heading' && (t as Token & { depth: number }).depth === 2 && stripInlineMd((t as Token & { text: string }).text) === heading,
  )
}

/**
 * Characters of paragraph/list text needed to fill the height of a side figure
 * on a desktop screen, so the next heading doesn't leave a gap under it.
 */
export const MIN_WRAP_TEXT = 420
export const MIN_WRAP_TEXT_TALL = 680

/** Length of the run of paragraphs and lists starting at `from` — the text that wraps a side figure */
function textBeside(blocks: Token[], from: number): number {
  let total = 0
  for (let i = from; i < blocks.length; i++) {
    const t = blocks[i]
    if (t.type === 'space') continue
    if (t.type !== 'paragraph' && t.type !== 'list') break
    total += stripInlineMd(t.raw).replace(/\s+/g, ' ').length
  }
  return total
}

export function buildPostFromDraft(markdown: string, config: DraftConfig, ctx: BuildContext): BuiltPost {
  const { meta, content: raw } = parseFrontMatter(markdown)
  let content = raw
  for (const [from, to] of config.replace ?? []) {
    if (!content.includes(from)) throw new Error(`replace target not found in draft: "${from.slice(0, 60)}…"`)
    content = content.split(from).join(to)
  }
  content = stripEditorial(content)
  const { content: withoutFaqs, faqs } = extractFaqs(takeawaysToBox(content))

  const tokens = Lexer.lex(withoutFaqs)
  const blocks: Token[] = [...tokens]

  // Placement: call-outs and wide figures go after the section's first block,
  // galleries at the end of the section, and side figures straight after the
  // heading so the section's text wraps around them. Side figures go in last so
  // the wrap check below sees the final layout.
  const inserts: { after: string; html: string; at: 'first' | 'end' | 'heading'; minText?: number }[] = [
    ...config.tourCallouts.map((c) => {
      const safari = ctx.safaris.find((s) => s.slug === c.safari)
      if (!safari) throw new Error(`tour call-out references unknown safari "${c.safari}"`)
      return { after: c.after, html: tourCalloutHtml(c, safari), at: 'first' as const }
    }),
    ...config.figures
      .filter((f) => f.layout === 'wide')
      .map((f) => ({ after: f.after, html: figureHtml(f), at: f.position === 'end' ? ('end' as const) : ('first' as const) })),
    ...(config.galleries ?? []).map((g) => ({ after: g.after, html: galleryHtml(g), at: 'end' as const })),
    ...config.figures
      .filter((f) => f.layout !== 'wide')
      .map((f) => ({ after: f.after, html: figureHtml(f), at: 'heading' as const, minText: f.tall ? MIN_WRAP_TEXT_TALL : MIN_WRAP_TEXT })),
  ]
  for (const ins of inserts) {
    const h = headingIndex(blocks, ins.after)
    if (h === -1) throw new Error(`heading not found for insert: "${ins.after}"`)
    let at = h + 1
    while (at < blocks.length && blocks[at].type === 'space') at++
    if (ins.at === 'first') {
      at++
    } else if (ins.at === 'end') {
      at = blocks.findIndex((t, i) => i > h && t.type === 'heading' && (t as Token & { depth: number }).depth <= 2)
      if (at === -1) at = blocks.length
    } else {
      const wrapText = textBeside(blocks, at)
      if (wrapText < ins.minText!) {
        throw new Error(`not enough text beside the side figure under "${ins.after}" (${wrapText} < ${ins.minText} characters); use another section or a wide figure`)
      }
    }
    const block = `${ins.html}\n`
    const html: Token = { type: 'html', raw: block, text: block, block: true, pre: false }
    blocks.splice(at, 0, html)
  }

  const list = blocks as TokensList
  list.links = (tokens as TokensList).links
  const body = decorateHtml(Parser.parse(list))

  for (const slug of config.relatedSafaris) {
    if (!ctx.safaris.some((s) => s.slug === slug)) throw new Error(`relatedSafaris has unknown slug "${slug}"`)
  }
  const linkProblems = findLinkProblems(body, ctx)
  if (linkProblems.length) throw new Error(`link problems:\n  ${linkProblems.join('\n  ')}`)
  if (/\[EDITOR|⚠/.test(body)) throw new Error('editorial markers left in body')
  for (const [, alt] of body.matchAll(/<img [^>]*alt="([^"]*)"/g)) {
    if (!alt.trim()) throw new Error('image without alt text')
  }

  const words = body.replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length
  const keywords = [meta.primary_keyword, ...(meta.secondary_keywords ?? '').split(',')]
    .map((k) => k?.trim())
    .filter(Boolean) as string[]

  return {
    title: meta.h1,
    slug: meta.slug,
    excerpt: meta.meta_description,
    body,
    coverImage: config.cover.src,
    coverImageAlt: config.cover.alt,
    category: config.category,
    tags: config.tags,
    faqs,
    relatedSafaris: config.relatedSafaris,
    featured: config.featured ?? false,
    readingTime: Math.max(1, Math.round(words / 220)),
    seo: { metaTitle: meta.seo_title, metaDescription: meta.meta_description, keywords },
  }
}
