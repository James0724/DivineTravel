export interface SiteImage {
  url: string
  /** Suggested alt text — the image's own alt, else the page it came from */
  alt: string
  /** Where the image is used, e.g. "Destination · Masai Mara National Reserve" */
  source: string
  /** Page the image belongs to, so editors can link the image to its context */
  href: string
}

interface ImageHolder {
  name?: string
  title?: string
  slug: string
  coverImage?: string
  images?: { url?: string; alt?: string }[]
}

export interface SiteImageSources {
  safaris?: ImageHolder[]
  destinations?: ImageHolder[]
  accommodations?: ImageHolder[]
  posts?: ImageHolder[]
}

const KINDS = [
  { key: 'destinations', label: 'Destination', base: '/destinations' },
  { key: 'safaris', label: 'Safari', base: '/safaris' },
  { key: 'accommodations', label: 'Accommodation', base: '/accommodations' },
  { key: 'posts', label: 'Blog', base: '/african-travel-blog' },
] as const

/**
 * Flattens every cover and gallery image already used on the site into one
 * de-duplicated list (first use wins), so editors can illustrate posts with
 * photos the business already owns instead of new stock imagery.
 */
export function collectSiteImages(sources: SiteImageSources, search?: string): SiteImage[] {
  const seen = new Set<string>()
  const out: SiteImage[] = []

  for (const { key, label, base } of KINDS) {
    for (const doc of sources[key] ?? []) {
      const name = doc.name ?? doc.title ?? doc.slug
      const candidates = [
        { url: doc.coverImage, alt: '' },
        ...(doc.images ?? []).map((i) => ({ url: i.url, alt: i.alt ?? '' })),
      ]
      for (const { url, alt } of candidates) {
        if (!url || seen.has(url)) continue
        seen.add(url)
        out.push({ url, alt: alt || name, source: `${label} · ${name}`, href: `${base}/${doc.slug}` })
      }
    }
  }

  if (!search?.trim()) return out
  const terms = search.toLowerCase().split(/\s+/).filter(Boolean)
  return out.filter((img) => {
    const hay = `${img.alt} ${img.source} ${img.href}`.toLowerCase()
    return terms.every((t) => hay.includes(t))
  })
}
