import { describe, it, expect } from 'vitest'
import { isRichBody, layoutRichBody } from '@/lib/blog/richLayout'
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
  it('keeps the opening text outside the cards', () => {
    const out = layoutRichBody('<p>Lead</p><p>Two</p><h2>A</h2><p>Text</p>')
    expect(out).toBe('<div class="rs-intro"><p>Lead</p><p>Two</p></div><section class="rs"><div class="rs-card"><h2>A</h2><p>Text</p></div></section>')
  })

  it('puts a section with a side photo into a card + photo column', () => {
    const out = layoutRichBody(`<h2>A</h2>\n${side('left tall')}\n<p>Text</p>`)
    expect(out).toBe(
      '<section class="rs rs--media rs--media-left"><div class="rs-card"><h2>A</h2><p>Text</p></div>' +
        '<div class="rs-media"><figure class="left tall"><div class="frame"><img src="s.jpg" alt="S"></div><figcaption>Cap</figcaption></figure></div></section>',
    )
  })

  it('moves wide photos and galleries out of a side-photo section to the full row below', () => {
    const out = layoutRichBody(`<h2>A</h2>${side('right')}<p>Text</p>${gallery}<p>More</p>`)
    expect(out).toContain('<div class="rs-card"><h2>A</h2><p>Text</p><p>More</p></div>')
    expect(out).toMatch(/<div class="rs-after"><div class="gallery">(<figure><div class="frame"><img src="g.jpg" alt="G"><\/div><\/figure>){3}<\/div><\/div><\/section>$/)
  })

  it('keeps wide photos inside cards without a side photo, framed for parallax', () => {
    const out = layoutRichBody(`<h2>A</h2><p>Text</p>${wide}`)
    expect(out).toBe('<section class="rs"><div class="rs-card"><h2>A</h2><p>Text</p><figure class="wide"><div class="frame"><img src="w.jpg" alt="W"></div></figure></div></section>')
  })

  it('does not frame tour call-out thumbnails', () => {
    const callout = '<div class="tour-callout"><figure><img src="t.jpg" alt="T"></figure><p>Tour</p></div>'
    expect(layoutRichBody(`<h2>A</h2>${callout}`)).toContain(callout)
  })

  it.each(posts.map((p) => [p.slug, p.body] as const))('loses no content in %s', (_slug, body) => {
    const html = enhanceBlogBody(body)
    const out = layoutRichBody(html)
    const count = (s: string, re: RegExp) => (s.match(re) ?? []).length
    for (const re of [/<img /g, /<h2/g, /<p>/g, /<a /g, /<table/g, /<figcaption>/g, /class="tour-callout"/g, /class="gallery"/g]) {
      expect(count(out, re), String(re)).toBe(count(html, re))
    }
    expect(isRichBody(body)).toBe(true)
    // every section is a card, and every side photo got its own column
    expect(count(out, /<section class="rs/g)).toBe(count(html, /<h2/g))
    expect(count(out, /<div class="rs-media">/g)).toBe(count(html, /<figure class="(left|right)/g))
  })
})
