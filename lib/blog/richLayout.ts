/**
 * Blog layout for posts that use figure layouts (left/right/wide figures or
 * galleries). Posts written before layouts existed don't match `isRichBody`
 * and render exactly as stored.
 *
 * The article stays one flowing column, like a normal blog. The only change
 * to the HTML: every layout photo's <img> is wrapped in <div class="frame">,
 * so the page can give the photo a frame and a gentle scroll movement inside
 * it without moving the caption.
 */

export function isRichBody(html: string): boolean {
  return /<figure class="(left|right|wide)[ "]|<div class="gallery">/.test(html ?? '')
}

export function layoutRichBody(html: string): string {
  return html
    .replace(/(<figure class="(?:left|right|wide)[^"]*">)\s*(<img\b[^>]*>)/g, '$1<div class="frame">$2</div>')
    .replace(/<div class="gallery">[\s\S]*?<\/div>/g, (gallery) =>
      gallery.replace(/<figure>\s*(<img\b[^>]*>)/g, '<figure><div class="frame">$1</div>'),
    )
}

export interface TocEntry {
  id: string
  text: string
}

const decodeEntities = (s: string) =>
  s
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&#x27;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')

/**
 * Gives every <h2> an id (from its text) so the "In this guide" contents in
 * the sidebar can link to it, and returns those entries in order. Headings
 * that already have an id keep it.
 */
export function addHeadingIds(html: string): { html: string; toc: TocEntry[] } {
  const toc: TocEntry[] = []
  const used = new Set<string>()
  const out = html.replace(/<h2(\s[^>]*)?>([\s\S]*?)<\/h2>/g, (whole, attrs: string | undefined, inner: string) => {
    const text = decodeEntities(inner.replace(/<[^>]+>/g, '')).replace(/\s+/g, ' ').trim()
    const existing = attrs?.match(/\sid="([^"]+)"/)?.[1]
    let id = existing ?? (text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60) || 'section')
    if (!existing) {
      const base = id
      for (let n = 2; used.has(id); n++) id = `${base}-${n}`
    }
    used.add(id)
    toc.push({ id, text })
    return existing ? whole : `<h2 id="${id}"${attrs ?? ''}>${inner}</h2>`
  })
  return { html: out, toc }
}
