import { describe, it, expect } from 'vitest'
import { enhanceBlogBody, countInlineImages } from '@/lib/blog/enhanceBody'

const CLD = 'https://res.cloudinary.com/demo/image/upload/v123/web_images/destinations/mara.jpg'

describe('enhanceBlogBody', () => {
  it('returns posts without images byte-for-byte unchanged', () => {
    const html = '<p>Hello <a href="/en/contact">us</a></p>\n<h2>Title</h2>'
    expect(enhanceBlogBody(html)).toBe(html)
  })

  it('handles empty bodies', () => {
    expect(enhanceBlogBody('')).toBe('')
  })

  it('serves Cloudinary images resized with a srcset', () => {
    const out = enhanceBlogBody(`<figure><img src="${CLD}" alt="Mara"></figure>`)
    expect(out).toContain('/upload/f_auto,q_auto,w_1080,c_limit/v123/')
    expect(out).toContain('w_640,c_limit/v123/web_images/destinations/mara.jpg 640w')
    expect(out).toContain('1440w"')
    expect(out).toContain('sizes="(max-width: 760px) 100vw, 720px"')
    expect(out).toContain('loading="lazy"')
    expect(out).toContain('decoding="async"')
    expect(out).toContain('alt="Mara"')
  })

  it('crops side figures to 3:2 for the blog column around the subject', () => {
    const side = enhanceBlogBody(`<figure class="right"><img src="${CLD}" alt="Mara"></figure>`)
    expect(side).toContain('/upload/f_auto,q_auto,w_1140,c_fill,g_auto,ar_3:2/v123/')
    expect(side).toContain('sizes="(max-width: 840px) 100vw, 760px"')
    const tall = enhanceBlogBody(`<figure class="left tall"><img src="${CLD}" alt="Mara"></figure>`)
    expect(tall).toContain('c_fill,g_auto,ar_3:2/v123/')
  })

  it('crops wide figures to 16:9 and offers large sizes', () => {
    const out = enhanceBlogBody(`<figure class="wide"><img src="${CLD}" alt="Mara"><figcaption>c</figcaption></figure>`)
    expect(out).toContain('/upload/f_auto,q_auto,w_1320,c_fill,g_auto,ar_16:9/v123/')
    expect(out).toContain('1760w"')
  })

  it('crops every gallery photo to the same 4:5 shape', () => {
    const fig = `<figure><img src="${CLD}" alt="g"></figure>`
    const out = enhanceBlogBody(`<div class="gallery">${fig}${fig}${fig}</div><figure><img src="${CLD}" alt="x"></figure>`)
    expect(out.match(/src="[^"]*ar_4:5[^"]*"/g)).toHaveLength(3)
    // A plain figure after the gallery keeps its original shape
    expect(out).toContain('src="https://res.cloudinary.com/demo/image/upload/f_auto,q_auto,w_1080,c_limit/v123/')
  })

  it('treats figures with other classes like plain figures', () => {
    const out = enhanceBlogBody(`<figure class="aligncenter"><img src="${CLD}" alt="x"></figure>`)
    expect(out).toContain('w_1080,c_limit/v123/')
  })

  it('leaves an existing Cloudinary transformation alone', () => {
    const src = 'https://res.cloudinary.com/demo/image/upload/w_800,c_fill/v1/x.jpg'
    const out = enhanceBlogBody(`<img src="${src}" alt="x">`)
    expect(out).toContain(`src="${src}"`)
    expect(out).not.toContain('srcset')
  })

  it('only adds lazy loading to non-Cloudinary images', () => {
    const src = 'https://divinetravelnestsafaris.com/wp-content/uploads/rhino.jpeg'
    const out = enhanceBlogBody(`<img src="${src}" alt="Rhino">`)
    expect(out).toBe(`<img src="${src}" alt="Rhino" loading="lazy" decoding="async">`)
  })

  it('keeps attributes the author already set', () => {
    const out = enhanceBlogBody(`<img src="${CLD}" alt="a" loading="eager" sizes="50vw">`)
    expect(out).toContain('loading="eager"')
    expect(out).toContain('sizes="50vw"')
    expect(out).not.toContain('loading="lazy"')
  })

  it('adds an empty alt to images that have none', () => {
    expect(enhanceBlogBody('<img src="/a.jpg">')).toContain('alt=""')
  })

  it('handles self-closing tags', () => {
    expect(enhanceBlogBody('<img src="/a.jpg" alt="a" />')).toBe('<img src="/a.jpg" alt="a" loading="lazy" decoding="async" />')
  })

  it('escapes quotes in generated attribute values', () => {
    const out = enhanceBlogBody(`<img src='${CLD}' alt='x'>`)
    expect(out).not.toMatch(/srcset="[^"]*"[^ >]/)
  })

  it('counts inline images', () => {
    expect(countInlineImages('<p>x</p><img src="a"><figure><IMG src="b"></figure>')).toBe(2)
  })
})
