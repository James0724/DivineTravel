import { describe, it, expect } from 'vitest'
import { collectSiteImages } from '@/lib/blog/siteImages'

const sources = {
  destinations: [
    { name: 'Masai Mara National Reserve', slug: 'masai-mara', coverImage: 'mara.jpg', images: [{ url: 'mara-2.jpg', alt: 'Lions at dawn' }] },
  ],
  safaris: [{ name: '3 Days Masai Mara Safari', slug: '3-days-mara', coverImage: 'mara.jpg', images: [] }],
  accommodations: [{ name: 'Entim Camp', slug: 'entim', coverImage: '', images: [{ url: 'tent.jpg' }] }],
  posts: [{ title: 'Tsavo guide', slug: 'tsavo', coverImage: 'tsavo.jpg' }],
}

describe('collectSiteImages', () => {
  it('lists every cover and gallery image once, first use wins', () => {
    const imgs = collectSiteImages(sources)
    expect(imgs.map((i) => i.url)).toEqual(['mara.jpg', 'mara-2.jpg', 'tent.jpg', 'tsavo.jpg'])
    expect(imgs[0]).toEqual({
      url: 'mara.jpg',
      alt: 'Masai Mara National Reserve',
      source: 'Destination · Masai Mara National Reserve',
      href: '/destinations/masai-mara',
    })
  })

  it('prefers the image’s own alt text over the page name', () => {
    expect(collectSiteImages(sources)[1].alt).toBe('Lions at dawn')
  })

  it('skips empty image URLs', () => {
    expect(collectSiteImages(sources).some((i) => !i.url)).toBe(false)
  })

  it('filters by every search word across alt, source and link', () => {
    expect(collectSiteImages(sources, 'mara lions').map((i) => i.url)).toEqual(['mara-2.jpg'])
    expect(collectSiteImages(sources, 'TSAVO').map((i) => i.url)).toEqual(['tsavo.jpg'])
    expect(collectSiteImages(sources, 'accommodation entim')).toHaveLength(1)
    expect(collectSiteImages(sources, '   ')).toHaveLength(4)
  })
})
