/**
 * SEO helpers for the tour (safari) pages — unit-tested in tests/safari-seo.test.ts
 */

import { SAFARI_SEO, BRAND_SUFFIX_RE, type SafariSeoEntry } from '@/content/safaris/seo.config'

export const BRAND = 'Divine Travel Nest Safaris'

/**
 * Title without any trailing brand. The root layout's title template appends
 * "| Divine Travel Nest Safaris", so a stored title that already ends with a
 * brand would render it twice (or render a stale brand such as "Acacia Safaris").
 */
export function cleanSafariTitle(raw: string | undefined, fallback: string): string {
  let t = (raw ?? '').trim()
  // Strip repeatedly: some legacy titles end with the brand twice
  while (BRAND_SUFFIX_RE.test(t)) t = t.replace(BRAND_SUFFIX_RE, '').trim()
  // Legacy titles were cut mid-phrase ("… Half Day Tour &") — drop a dangling joiner
  t = t.replace(/\s*[&|,–—-]\s*$/, '').trim()
  return t || fallback.trim()
}

/** Trim to ≤ max chars at a word boundary, without a dangling joiner. */
export function clampDescription(raw: string | undefined, max = 158): string {
  const text = (raw ?? '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()
  if (text.length <= max) return text
  const cut = text.slice(0, max - 1)
  const lastSpace = cut.lastIndexOf(' ')
  return `${cut.slice(0, lastSpace > 60 ? lastSpace : cut.length).replace(/[\s,;:&–—-]+$/, '')}…`
}

export function getSafariSeoEntry(slug: string): SafariSeoEntry | undefined {
  return SAFARI_SEO[slug]
}

export interface DestinationLink {
  href: string
  label: string
}

/** "kenya/masai-mara-national-reserve" → link to the park page */
export function destinationLink(ref: string, names: Map<string, string>): DestinationLink {
  const [country, slug] = ref.split('/')
  const label =
    names.get(slug) ??
    slug
      .split('-')
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(' ')
  return { href: `/destinations/${country}/${slug}`, label }
}

const COUNTRY_HUBS: Record<string, { href: string; label: string }> = {
  kenya: { href: '/safaris/kenya', label: 'Kenya Safaris' },
  tanzania: { href: '/safaris/tanzania', label: 'Tanzania Safaris' },
  uganda: { href: '/safaris/uganda', label: 'Uganda Safaris' },
  rwanda: { href: '/safaris/rwanda', label: 'Rwanda Safaris' },
}

/**
 * The listing hub a tour belongs to (used for the breadcrumb and the hub link).
 * A tour visiting two or more countries belongs to the cross-country hub. The
 * country list comes from the tour's destinations config when present, since
 * several legacy tours have an incomplete `location`.
 */
export function safariHub(countries: string[]): { href: string; label: string } | null {
  const unique = [...new Set(countries.map((c) => c.trim().toLowerCase()).filter(Boolean))]
  if (unique.length > 1) {
    return { href: '/safaris/cross-country-safaris', label: 'Cross-Country Safaris' }
  }
  return unique[0] ? (COUNTRY_HUBS[unique[0]] ?? null) : null
}

export function countriesFromEntry(entry: SafariSeoEntry | undefined): string[] {
  return entry ? [...new Set(entry.destinations.map((d) => d.split('/')[0]))] : []
}
