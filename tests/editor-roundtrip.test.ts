// @vitest-environment happy-dom
import { describe, it, expect } from 'vitest'
import { generateHTML, generateJSON } from '@tiptap/core'
import StarterKit from '@tiptap/starter-kit'
import Link from '@tiptap/extension-link'
import { TableKit } from '@tiptap/extension-table'
import { Figure, Callout, KeepClass } from '@/components/admin/editor/extensions'
import posts from '@/content/blog/new-posts.json'

/**
 * Opening a post in the admin editor and saving it must not strip its images,
 * captions, tables, note boxes or tour call-outs. This mirrors the editor's
 * extension list (components/admin/JournalEditor.tsx).
 */
const extensions = [
  StarterKit.configure({ heading: { levels: [2, 3] }, link: false }),
  Link.configure({ openOnClick: false }),
  Figure,
  Callout,
  KeepClass,
  TableKit.configure({ table: { resizable: false } }),
]

const roundTrip = (html: string) => generateHTML(generateJSON(html, extensions), extensions)

describe('editor round-trip', () => {
  it('keeps a captioned wide figure', () => {
    const html = '<figure class="wide"><img src="https://x/a.jpg" alt="Elephants"><figcaption>Amboseli</figcaption></figure>'
    expect(roundTrip(html)).toBe(html)
  })

  it('keeps side, tall and gallery layouts', () => {
    const side = '<figure class="left tall"><img src="https://x/a.jpg" alt="Giraffe"><figcaption>Cap</figcaption></figure>'
    expect(roundTrip(side)).toBe(side)
    const right = '<figure class="right"><img src="https://x/a.jpg" alt="Giraffe"></figure>'
    expect(roundTrip(right)).toBe(right)
    const fig = '<figure><img src="https://x/g.jpg" alt="G"><figcaption>Cap</figcaption></figure>'
    const gallery = `<div class="gallery">${fig.repeat(3)}</div>`
    expect(roundTrip(gallery)).toBe(gallery)
  })

  it('drops "tall" from a figure that is not beside the text', () => {
    expect(roundTrip('<figure class="wide tall"><img src="https://x/a.jpg" alt="A"></figure>')).toBe(
      '<figure class="wide"><img src="https://x/a.jpg" alt="A"></figure>',
    )
  })

  it('keeps a figure without caption', () => {
    const html = '<figure><img src="https://x/a.jpg" alt="Rhino"></figure>'
    expect(roundTrip(html)).toBe(html)
  })

  it('upgrades a bare <img> to a figure instead of dropping it', () => {
    expect(roundTrip('<p>Text</p><img src="https://x/b.jpg" alt="Lion">')).toContain(
      '<figure><img src="https://x/b.jpg" alt="Lion"></figure>',
    )
  })

  it('keeps note boxes, table wrappers and numbered-step lists', () => {
    const out = roundTrip(
      '<div class="note"><p>Check KWS.</p></div><div class="table-wrap"><table><tbody><tr><th>A</th></tr><tr><td>B</td></tr></tbody></table></div><ol class="steps"><li><p>One</p></li></ol>',
    )
    expect(out).toContain('<div class="note"><p>Check KWS.</p></div>')
    expect(out).toMatch(/<div class="table-wrap"><table[^>]*>/)
    expect(out).toContain('<td colspan="1" rowspan="1"><p>B</p></td>')
    expect(out).toContain('<ol class="steps">')
  })

  it('keeps tour call-outs with their image and link', () => {
    const html =
      '<div class="tour-callout"><figure><img src="https://x/t.jpg" alt="3 Days Masai Mara Safari"></figure><p><strong>Tour · 3 days</strong><a href="/en/safaris/3-days-masai-mara-safari">3 Days Masai Mara Safari</a> — Fits.</p></div>'
    const out = roundTrip(html)
    expect(out).toContain('<div class="tour-callout"><figure><img src="https://x/t.jpg" alt="3 Days Masai Mara Safari"></figure>')
    expect(out).toContain('href="/en/safaris/3-days-masai-mara-safari"')
    expect(out).toContain('<strong>Tour · 3 days</strong>')
  })

  it.each(posts.map((p) => [p.slug, p.body] as const))('loses no images, links or boxes in %s', (_slug, body) => {
    const out = roundTrip(body)
    const count = (html: string, re: RegExp) => (html.match(re) ?? []).length
    expect(count(out, /<img /g)).toBe(count(body, /<img /g))
    expect(count(out, /<figcaption>/g)).toBe(count(body, /<figcaption>/g))
    // the Link extension writes target/rel before href, so match href anywhere in the tag
    expect(count(out, /<a [^>]*href=/g)).toBe(count(body, /<a [^>]*href=/g))
    expect(count(out, /<table/g)).toBe(count(body, /<table/g))
    expect(count(out, /class="(note|tour-callout|table-wrap|gallery)"/g)).toBe(count(body, /class="(note|tour-callout|table-wrap|gallery)"/g))
    expect(count(out, /<figure class="[^"]+"/g)).toBe(count(body, /<figure class="[^"]+"/g))
  })
})
