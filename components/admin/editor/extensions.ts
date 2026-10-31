import { Extension, Node, mergeAttributes } from '@tiptap/react'

export type FigureLayout = '' | 'left' | 'right' | 'wide'

/**
 * Block image with optional caption, stored as
 *   <figure class="left|right|wide tall?"><img src alt><figcaption>…</figcaption></figure>
 * which the public article styles via `.prose-blog figure` (see the layout
 * notes in globals.css). A bare <img> in older HTML is parsed into the same
 * node so it survives an edit.
 */
export const Figure = Node.create({
  name: 'figure',
  group: 'block',
  atom: true,
  draggable: true,
  selectable: true,

  addAttributes() {
    return {
      src: { default: '' },
      alt: { default: '' },
      caption: { default: '' },
      layout: { default: '' },
      tall: { default: false },
    }
  },

  parseHTML() {
    return [
      {
        tag: 'figure',
        // A figure must hold an image; anything else falls through to other nodes
        getAttrs: (el) => {
          const img = (el as HTMLElement).querySelector('img')
          if (!img) return false
          return {
            src: img.getAttribute('src') ?? '',
            alt: img.getAttribute('alt') ?? '',
            caption: (el as HTMLElement).querySelector('figcaption')?.textContent?.trim() ?? '',
            layout: (['left', 'right', 'wide'] as const).find((l) => (el as HTMLElement).classList.contains(l)) ?? '',
            tall: (el as HTMLElement).classList.contains('tall'),
          }
        },
      },
      {
        tag: 'img[src]',
        getAttrs: (el) => ({
          src: (el as HTMLElement).getAttribute('src') ?? '',
          alt: (el as HTMLElement).getAttribute('alt') ?? '',
        }),
      },
    ]
  },

  renderHTML({ node }) {
    const { src, alt, caption, layout, tall } = node.attrs as {
      src: string
      alt: string
      caption: string
      layout: FigureLayout
      tall: boolean
    }
    const img = ['img', { src, alt }] as const
    // "tall" only applies to side figures
    const classes = [layout, tall && (layout === 'left' || layout === 'right') && 'tall'].filter(Boolean).join(' ')
    const attrs = classes ? { class: classes } : {}
    return caption ? ['figure', attrs, img, ['figcaption', {}, caption]] : ['figure', attrs, img]
  },
})

/**
 * Class-carrying wrapper for the article's boxed blocks — `note` (check-before-
 * you-travel box), `tour-callout` (inline tour link), `table-wrap` (keeps
 * wide tables scrollable on phones), `gallery` (a row of three figures) and
 * `takeaways` (the key-takeaways box). Without it the editor would strip these
 * <div>s the first time a rich post is re-saved.
 */
export const Callout = Node.create({
  name: 'callout',
  group: 'block',
  content: 'block+',
  defining: true,

  addAttributes() {
    return {
      class: {
        default: 'note',
        parseHTML: (el) => (el as HTMLElement).getAttribute('class'),
      },
    }
  },

  parseHTML() {
    return [{ tag: 'div.note' }, { tag: 'div.tour-callout' }, { tag: 'div.table-wrap' }, { tag: 'div.gallery' }, { tag: 'div.takeaways' }]
  },

  renderHTML({ HTMLAttributes }) {
    return ['div', mergeAttributes(HTMLAttributes), 0]
  },
})

/** Keeps `class` on lists and paragraphs, e.g. <ol class="steps">, across edits */
export const KeepClass = Extension.create({
  name: 'keepClass',
  addGlobalAttributes() {
    return [
      {
        types: ['orderedList', 'bulletList', 'paragraph'],
        attributes: {
          class: {
            default: null,
            parseHTML: (el) => el.getAttribute('class'),
            renderHTML: (attrs) => (attrs.class ? { class: attrs.class } : {}),
          },
        },
      },
    ]
  },
})
