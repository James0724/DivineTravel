import { cloudinaryUrl } from '@/lib/utils'

/**
 * How each figure layout is delivered. Unclassed figures (posts written before
 * layouts existed) keep their own shape; layout figures are cropped by
 * Cloudinary to one fixed shape around the subject (`g_auto`), so photos of
 * different original sizes line up. `sizes` matches the CSS in globals.css.
 */
const DELIVERY = {
  // The article column is ~720px, so 1440 covers 2x displays; 1080 is the common phone-retina size
  inline: { crop: 'c_limit', widths: [640, 1080, 1440], src: 1080, sizes: '(max-width: 760px) 100vw, 720px' },
  // Side photos show full width in the ~760px blog column (3:2; see .article-rich in globals.css)
  side: { crop: 'c_fill,g_auto,ar_3:2', widths: [480, 760, 1140, 1520], src: 1140, sizes: '(max-width: 840px) 100vw, 760px' },
  tall: { crop: 'c_fill,g_auto,ar_3:2', widths: [480, 760, 1140, 1520], src: 1140, sizes: '(max-width: 840px) 100vw, 760px' },
  wide: {
    crop: 'c_fill,g_auto,ar_16:9',
    widths: [640, 880, 1320, 1760],
    src: 1320,
    sizes: '(max-width: 840px) 100vw, 880px',
  },
  gallery: { crop: 'c_fill,g_auto,ar_4:5', widths: [320, 480, 640], src: 480, sizes: '(max-width: 640px) 80vw, 250px' },
} as const

type Delivery = keyof typeof DELIVERY

function deliveryFor(figureClass: string): Delivery {
  const classes = figureClass.split(/\s+/)
  if (classes.includes('wide')) return 'wide'
  if (classes.includes('left') || classes.includes('right')) return classes.includes('tall') ? 'tall' : 'side'
  return 'inline'
}

/** Cloudinary URL already carrying a transformation (e.g. `/upload/w_800,.../`) */
function hasCloudinaryTransform(src: string): boolean {
  return /\/upload\/[a-z]{1,2}_[^/]+\//.test(src)
}

function getAttr(tag: string, name: string): string | undefined {
  const m = tag.match(new RegExp(`\\s${name}\\s*=\\s*("([^"]*)"|'([^']*)')`, 'i'))
  return m ? (m[2] ?? m[3]) : undefined
}

function setAttr(tag: string, name: string, value: string): string {
  const escaped = value.replace(/&/g, '&amp;').replace(/"/g, '&quot;')
  if (getAttr(tag, name) !== undefined) {
    return tag.replace(new RegExp(`\\s${name}\\s*=\\s*("[^"]*"|'[^']*')`, 'i'), ` ${name}="${escaped}"`)
  }
  return tag.replace(/\s*\/?>$/, (end) => ` ${name}="${escaped}"${end.trim() === '/>' ? ' />' : '>'}`)
}

/** Rewrites one `<img ...>` tag for in-article delivery */
function enhanceImgTag(tag: string, kind: Delivery = 'inline'): string {
  let out = tag
  const src = getAttr(out, 'src') ?? ''

  if (src.includes('res.cloudinary.com') && src.includes('/upload/') && !hasCloudinaryTransform(src)) {
    const d = DELIVERY[kind]
    const at = (w: number) => cloudinaryUrl(src, `f_auto,q_auto,w_${w},${d.crop}`)
    out = setAttr(out, 'src', at(d.src))
    if (getAttr(out, 'srcset') === undefined) {
      out = setAttr(out, 'srcset', d.widths.map((w) => `${at(w)} ${w}w`).join(', '))
    }
    if (getAttr(out, 'sizes') === undefined) {
      out = setAttr(out, 'sizes', d.sizes)
    }
  }

  if (getAttr(out, 'loading') === undefined) out = setAttr(out, 'loading', 'lazy')
  if (getAttr(out, 'decoding') === undefined) out = setAttr(out, 'decoding', 'async')
  // An image without alt is read out by its file name — empty alt marks it decorative
  if (getAttr(out, 'alt') === undefined) out = setAttr(out, 'alt', '')
  return out
}

/**
 * Prepares stored post HTML for the public article page. Only `<img>` tags are
 * touched, so posts without inline images render byte-for-byte as stored.
 */
export function enhanceBlogBody(html: string): string {
  if (!html || !/<img\b/i.test(html)) return html
  const imgs = (block: string, kind: Delivery) => block.replace(/<img\b[^>]*>/gi, (tag) => enhanceImgTag(tag, kind))
  return (
    html
      .replace(/<div class="gallery">[\s\S]*?<\/div>/g, (block) => imgs(block, 'gallery'))
      .replace(/<figure class="([^"]*)">\s*<img\b[^>]*>/g, (block, cls: string) => imgs(block, deliveryFor(cls)))
      // Everything else; images handled above already carry a transform and their attributes, so they pass through
      .replace(/<img\b[^>]*>/gi, (tag) => enhanceImgTag(tag))
  )
}

/** Counts in-article images — used by tests and the admin editor hint */
export function countInlineImages(html: string): number {
  return (html.match(/<img\b/gi) ?? []).length
}
