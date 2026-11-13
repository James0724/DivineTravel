import fixesFile from '../../content/blog/image-fixes.json'

/**
 * Swap any known-dead tour cover (content/blog/image-fixes.json) for its
 * replacement. The post builder embeds tour cards from each tour's cover, so
 * without this a rebuild from the live snapshot would bring a dead image back.
 */
export function withFixedTourCovers<T extends { coverImage?: string }>(safaris: T[]): T[] {
  const fixed = new Map(fixesFile.fixes.map((f) => [f.from, f.to]))
  return safaris.map((s) =>
    s.coverImage && fixed.has(s.coverImage) ? { ...s, coverImage: fixed.get(s.coverImage)! } : s,
  )
}
