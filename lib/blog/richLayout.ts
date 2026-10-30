/**
 * Magazine layout for posts that use figure layouts (left/right/wide figures
 * or galleries). Posts written before layouts existed don't match
 * `isRichBody` and render exactly as stored.
 *
 * The flat article HTML is regrouped by <h2> into:
 *   <div class="rs-intro">…</div>                      text before the first heading
 *   <section class="rs">                               a section without a side photo
 *     <div class="rs-card">h2 + text (wide photos and galleries inside)</div>
 *   </section>
 *   <section class="rs rs--media rs--media-right">     a section with a side photo
 *     <div class="rs-card">h2 + text</div>
 *     <div class="rs-media"><figure class="right">…</figure></div>
 *     <div class="rs-after">wide photos / galleries</div>   (only if any)
 *   </section>
 * Every layout photo's <img> is wrapped in <div class="frame"> so the page can
 * move the image inside its frame (parallax) without moving the caption.
 */

const SIDE_FIGURE = /^\s*(<figure class="(left|right)(?: tall)?">[\s\S]*?<\/figure>)\s*/
const WIDE_OR_GALLERY = /<figure class="wide">[\s\S]*?<\/figure>\s*|<div class="gallery">[\s\S]*?<\/div>\s*/g

export function isRichBody(html: string): boolean {
  return /<figure class="(left|right|wide)[ "]|<div class="gallery">/.test(html ?? '')
}

/** Wraps the image of every layout figure (and gallery figure) in a parallax frame */
function frameImages(html: string): string {
  return html
    .replace(/(<figure class="(?:left|right|wide)[^"]*">)\s*(<img\b[^>]*>)/g, '$1<div class="frame">$2</div>')
    .replace(/<div class="gallery">[\s\S]*?<\/div>/g, (gallery) =>
      gallery.replace(/<figure>\s*(<img\b[^>]*>)/g, '<figure><div class="frame">$1</div>'),
    )
}

export function layoutRichBody(html: string): string {
  const parts = html.split(/(?=<h2[\s>])/)
  const intro = parts[0].startsWith('<h2') ? '' : parts.shift()!

  const sections = parts.map((part) => {
    const h2End = part.indexOf('</h2>') + '</h2>'.length
    const heading = part.slice(0, h2End)
    let rest = part.slice(h2End)

    const side = rest.match(SIDE_FIGURE)
    if (!side) return `<section class="rs"><div class="rs-card">${part.trim()}</div></section>`

    rest = rest.slice(side[0].length)
    // Full-width photos can't sit in the narrow text column; show them under the pair
    const after = (rest.match(WIDE_OR_GALLERY) ?? []).join('').trim()
    rest = rest.replace(WIDE_OR_GALLERY, '')
    return (
      `<section class="rs rs--media rs--media-${side[2]}">` +
      `<div class="rs-card">${heading}${rest.trim()}</div>` +
      `<div class="rs-media">${side[1]}</div>` +
      (after ? `<div class="rs-after">${after}</div>` : '') +
      `</section>`
    )
  })

  const introHtml = intro.trim() ? `<div class="rs-intro">${intro.trim()}</div>` : ''
  return frameImages(introHtml + sections.join(''))
}
