import { describe, it, expect } from 'vitest'
import { addHeadingIds, isRichBody, layoutRichBody } from '@/lib/blog/richLayout'
import { enhanceBlogBody } from '@/lib/blog/enhanceBody'
import posts from '@/content/blog/new-posts.json'

const side = (cls: string) => `<figure class="${cls}"><img src="s.jpg" alt="S"><figcaption>Cap</figcaption></figure>`
const wide = '<figure class="wide"><img src="w.jpg" alt="W"></figure>'
const fig = '<figure><img src="g.jpg" alt="G"></figure>'
const gallery = `<div class="gallery">${fig}${fig}${fig}</div>`

describe('isRichBody', () => {
  it('detects posts that use photo layouts', () => {
    expect(isRichBody(`<p>x</p>${side('right')}`)).toBe(true)
    expect(isRichBody(`<p>x</p>${side('left tall')}`)).toBe(true)
    expect(isRichBody(wide)).toBe(true)
    expect(isRichBody(gallery)).toBe(true)
  })

  it('leaves older posts alone', () => {
    expect(isRichBody('<p>Old</p><figure><img src="a.jpg"></figure><h2>H</h2>')).toBe(false)
    expect(isRichBody('<figure class="wider-than-life"><img src="a.jpg"></figure>')).toBe(false)
    expect(isRichBody('')).toBe(false)
  })
})

describe('layoutRichBody', () => {
  it('keeps the article as one column in its original order', () => {
    const html = `<p>Lead</p><h2>A</h2>${side('right')}<p>Text</p>${gallery}<h2>B</h2><p>More</p>${wide}`
    const out = layoutRichBody(html)
    expect(out.replace(/<div class="frame">|<\/div>(?=<\/figure>|<figcaption>)/g, '')).toBe(html)
    expect(out).not.toMatch(/<section|rs-card|rs-media/)
  })

  it('frames side, wide and gallery photos but not captions', () => {
    expect(layoutRichBody(side('left tall'))).toBe(
      '<figure class="left tall"><div class="frame"><img src="s.jpg" alt="S"></div><figcaption>Cap</figcaption></figure>',
    )
    expect(layoutRichBody(wide)).toBe('<figure class="wide"><div class="frame"><img src="w.jpg" alt="W"></div></figure>')
    expect(layoutRichBody(gallery)).toBe(`<div class="gallery">${'<figure><div class="frame"><img src="g.jpg" alt="G"></div></figure>'.repeat(3)}</div>`)
  })

  it('does not frame tour call-out thumbnails', () => {
    const callout = '<div class="tour-callout"><figure><img src="t.jpg" alt="T"></figure><p>Tour</p></div>'
    expect(layoutRichBody(callout)).toBe(callout)
  })

  it.each(posts.map((p) => [p.slug, p.body] as const))('loses no content in %s', (_slug, body) => {
    const html = enhanceBlogBody(body)
    const out = layoutRichBody(html)
    const count = (s: string, re: RegExp) => (s.match(re) ?? []).length
    for (const re of [/<img /g, /<h2/g, /<p>/g, /<a /g, /<table/g, /<figcaption>/g, /class="tour-callout"/g, /class="gallery"/g]) {
      expect(count(out, re), String(re)).toBe(count(html, re))
    }
    expect(isRichBody(body)).toBe(true)
    // every layout photo is framed; tour call-out thumbnails are not
    expect(count(out, /class="frame"/g)).toBe(count(html, /<figure class="(left|right|wide)/g) + 3 * count(html, /class="gallery"/g))
  })
})

describe('addHeadingIds', () => {
  it('gives each h2 a readable, unique id and returns the contents list', () => {
    const { html, toc } = addHeadingIds('<h2>Best time to go</h2><p>x</p><h2>Best <em>time</em> to go</h2><h2>Park fees &amp; costs (2026)</h2>')
    expect(html).toBe('<h2 id="best-time-to-go">Best time to go</h2><p>x</p><h2 id="best-time-to-go-2">Best <em>time</em> to go</h2><h2 id="park-fees-costs-2026">Park fees &amp; costs (2026)</h2>')
    expect(toc).toEqual([
      { id: 'best-time-to-go', text: 'Best time to go' },
      { id: 'best-time-to-go-2', text: 'Best time to go' },
      { id: 'park-fees-costs-2026', text: 'Park fees & costs (2026)' },
    ])
  })

  it('keeps ids that are already there', () => {
    expect(addHeadingIds('<h2 id="x">A</h2>')).toEqual({ html: '<h2 id="x">A</h2>', toc: [{ id: 'x', text: 'A' }] })
  })
})
