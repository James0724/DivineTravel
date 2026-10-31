import { describe, it, expect } from 'vitest'
import {
  parseFrontMatter,
  stripEditorial,
  extractFaqs,
  decorateHtml,
  findLinkProblems,
  figureHtml,
  galleryHtml,
  takeawaysToBox,
  tourCalloutHtml,
  MIN_WRAP_TEXT,
  buildPostFromDraft,
  type DraftConfig,
  type BuildContext,
} from '@/lib/blog/buildPost'

const DRAFT = `---
slug: test-post
seo_title: Test Post Title
meta_description: A short description of the test post.
h1: Test Post: The Full Title
primary_keyword: test post
secondary_keywords: second keyword, third keyword
---

> **Publishing note (not part of the article):** internal only.

# Test Post: The Full Title

**The answer first.** More context [with a link](/en/plan-my-safari).

## Section one

First paragraph of section one. ⚠ Check this with the authority.

Second paragraph [EDITOR: add a quote].

## Section two

| A | B |
|---|---|
| ⚠ caveat cell | [Source](https://example.org/page) |

1. Step one
2. Step two

⚠ This whole paragraph is a caution.

## Frequently asked questions

**Is it a question?**
Yes, and the answer has [a link](/en/contact).

**Second question?**
Second answer.

## Book it

See the [tour](/en/safaris/known-tour) or [another post](/en/african-travel-blog/live-post).

---

## Editorial pack (not part of the article)

**Internal links:** secret notes.
`

const CTX: BuildContext = {
  safaris: [{ slug: 'known-tour', name: 'Known Tour', coverImage: 'https://res.cloudinary.com/x/image/upload/v1/t.jpg', duration: 3 }],
  postSlugs: ['live-post', 'test-post'],
  staticPaths: ['/plan-my-safari', '/contact'],
}

const CONFIG: DraftConfig = {
  category: 'planning',
  tags: ['test'],
  cover: { src: 'https://res.cloudinary.com/x/image/upload/v1/cover.jpg', alt: 'Cover alt' },
  figures: [{ after: 'Section one', src: 'https://res.cloudinary.com/x/image/upload/v1/f.jpg', alt: 'Figure alt', caption: 'A caption', layout: 'wide' }],
  tourCallouts: [{ after: 'Section two', safari: 'known-tour', blurb: 'Why it fits.' }],
  relatedSafaris: ['known-tour'],
}

describe('parseFrontMatter', () => {
  it('reads keys including ones with digits (h1)', () => {
    const { meta, content } = parseFrontMatter(DRAFT)
    expect(meta.h1).toBe('Test Post: The Full Title')
    expect(meta.slug).toBe('test-post')
    expect(content.startsWith('\n> **Publishing note')).toBe(true)
  })

  it('returns content unchanged when there is no front matter', () => {
    expect(parseFrontMatter('# Hi').content).toBe('# Hi')
  })
})

describe('stripEditorial', () => {
  const out = stripEditorial(parseFrontMatter(DRAFT).content)
  it('drops the editorial pack, publishing note, H1 and [EDITOR] tags', () => {
    expect(out).not.toContain('Editorial pack')
    expect(out).not.toContain('secret notes')
    expect(out).not.toContain('Publishing note')
    expect(out).not.toMatch(/^# /m)
    expect(out).not.toContain('[EDITOR')
    expect(out).toContain('Second paragraph.')
  })
})

describe('extractFaqs', () => {
  it('pulls question/answer pairs out of the body as plain text', () => {
    const { content, faqs } = extractFaqs(stripEditorial(parseFrontMatter(DRAFT).content))
    expect(faqs).toEqual([
      { question: 'Is it a question?', answer: 'Yes, and the answer has a link.' },
      { question: 'Second question?', answer: 'Second answer.' },
    ])
    expect(content).not.toContain('Frequently asked questions')
    expect(content).toContain('## Book it')
  })
})

describe('decorateHtml', () => {
  it('wraps tables, numbers lists, boxes ⚠ paragraphs and opens external links safely', () => {
    const html = decorateHtml(
      '<table><tr><td>⚠ x</td></tr></table><ol><li>a</li></ol><p>⚠ Careful.</p><p>Inline ⚠ mark.</p><a href="https://gov.example">g</a><a href="/en/x">i</a>',
    )
    expect(html).toContain('<div class="table-wrap"><table>')
    expect(html).toContain('<td>x</td>')
    expect(html).toContain('<ol class="steps">')
    expect(html).toContain('<div class="note"><p>Careful.</p></div>')
    expect(html).toContain('<p>Inline mark.</p>')
    expect(html).toContain('<a href="https://gov.example" target="_blank" rel="noopener noreferrer">')
    expect(html).toContain('<a href="/en/x">')
    expect(html).not.toContain('⚠')
  })
})

describe('figure and tour call-out HTML', () => {
  it('renders a captioned figure with its layout class and escaped text', () => {
    expect(figureHtml({ src: 'a.jpg', alt: 'A "quoted" alt', caption: 'Cap & co', layout: 'wide' })).toBe(
      '<figure class="wide"><img src="a.jpg" alt="A &quot;quoted&quot; alt"><figcaption>Cap &amp; co</figcaption></figure>',
    )
    expect(figureHtml({ src: 'a.jpg', alt: 'a', layout: 'left', tall: true })).toBe('<figure class="left tall"><img src="a.jpg" alt="a"></figure>')
    expect(figureHtml({ src: 'a.jpg', alt: 'a' })).toBe('<figure><img src="a.jpg" alt="a"></figure>')
  })

  it('renders a gallery of exactly three figures', () => {
    const img = { src: 'g.jpg', alt: 'G', caption: 'Cap' }
    expect(galleryHtml({ after: 'x', images: [img, img, img] })).toBe(
      `<div class="gallery">${'<figure><img src="g.jpg" alt="G"><figcaption>Cap</figcaption></figure>'.repeat(3)}</div>`,
    )
    expect(() => galleryHtml({ after: 'x', images: [img, img] })).toThrow(/exactly 3/)
  })

  it('links the call-out to the tour with its cover and duration', () => {
    const html = tourCalloutHtml({ after: '', safari: 'known-tour', blurb: 'Fits.' }, CTX.safaris[0])
    expect(html).toContain('href="/en/safaris/known-tour"')
    expect(html).toContain('<strong>Tour · 3 days</strong>')
    expect(html).toContain('alt="Known Tour"')
  })
})

describe('findLinkProblems', () => {
  it('accepts known tours, posts, country pages and static pages', () => {
    const html = ['/en/safaris/known-tour', '/en/safaris/kenya', '/en/african-travel-blog/live-post', '/en/contact', 'https://x.org']
      .map((h) => `<a href="${h}">x</a>`)
      .join('')
    expect(findLinkProblems(html, CTX)).toEqual([])
  })

  it('flags unknown targets, missing locale and http links', () => {
    const html = ['/en/safaris/nope', '/en/african-travel-blog/nope', '/contact', '/en/nowhere', 'http://insecure.org']
      .map((h) => `<a href="${h}">x</a>`)
      .join('')
    expect(findLinkProblems(html, CTX)).toHaveLength(5)
  })
})

describe('buildPostFromDraft', () => {
  const post = buildPostFromDraft(DRAFT, CONFIG, CTX)

  it('maps front matter to post and SEO fields', () => {
    expect(post.title).toBe('Test Post: The Full Title')
    expect(post.slug).toBe('test-post')
    expect(post.excerpt).toBe('A short description of the test post.')
    expect(post.seo).toEqual({
      metaTitle: 'Test Post Title',
      metaDescription: 'A short description of the test post.',
      keywords: ['test post', 'second keyword', 'third keyword'],
    })
    expect(post.coverImageAlt).toBe('Cover alt')
    expect(post.relatedSafaris).toEqual(['known-tour'])
    expect(post.faqs).toHaveLength(2)
  })

  it('places the figure after the first block of its section', () => {
    const h = post.body.indexOf('<h2>Section one</h2>')
    const fig = post.body.indexOf('<figure class="wide">')
    const second = post.body.indexOf('Second paragraph')
    expect(h).toBeLessThan(fig)
    expect(fig).toBeLessThan(second)
  })

  it('places the tour call-out inside its section', () => {
    const callout = post.body.indexOf('<div class="tour-callout">')
    expect(callout).toBeGreaterThan(post.body.indexOf('<h2>Section two</h2>'))
    expect(callout).toBeLessThan(post.body.indexOf('<h2>Book it</h2>'))
  })

  it('leaves no editorial content or markers in the body', () => {
    expect(post.body).not.toMatch(/EDITOR|⚠|Editorial pack|Publishing note|Frequently asked/)
  })

  it('applies replacements and fails if a replacement target is missing', () => {
    const replaced = buildPostFromDraft(DRAFT, { ...CONFIG, replace: [['Second answer.', 'Changed answer.']] }, CTX)
    expect(replaced.faqs[1].answer).toBe('Changed answer.')
    expect(() => buildPostFromDraft(DRAFT, { ...CONFIG, replace: [['not in draft', 'x']] }, CTX)).toThrow(/replace target/)
  })

  it('rejects unknown headings, unknown tours and broken links', () => {
    expect(() => buildPostFromDraft(DRAFT, { ...CONFIG, figures: [{ ...CONFIG.figures[0], after: 'Missing' }] }, CTX)).toThrow(/heading not found/)
    expect(() => buildPostFromDraft(DRAFT, { ...CONFIG, relatedSafaris: ['ghost'] }, CTX)).toThrow(/unknown slug/)
    expect(() => buildPostFromDraft(DRAFT, CONFIG, { ...CTX, postSlugs: ['test-post'] })).toThrow(/unknown blog post/)
  })

  // Section one made long enough to wrap a side figure
  const LONG = 'Plenty of text to sit beside the photo. '.repeat(Math.ceil(MIN_WRAP_TEXT / 30))
  const longSection: [string, string][] = [['Second paragraph [EDITOR: add a quote].', LONG]]
  const side = { after: 'Section one', src: 'https://res.cloudinary.com/x/image/upload/v1/s.jpg', alt: 'Side alt', layout: 'right' as const }

  it('puts a side figure straight after its heading so the section text wraps it', () => {
    const body = buildPostFromDraft(DRAFT, { ...CONFIG, figures: [side], replace: longSection }, CTX).body
    expect(body).toContain(
      '<h2>Section one</h2>\n<figure class="right"><img src="https://res.cloudinary.com/x/image/upload/v1/s.jpg" alt="Side alt"></figure>\n<p>First paragraph',
    )
  })

  it('rejects a side figure in a section without enough text to wrap it', () => {
    expect(() => buildPostFromDraft(DRAFT, { ...CONFIG, figures: [side] }, CTX)).toThrow(/not enough text beside/)
    // A tall figure needs more text than a standard one
    expect(() =>
      buildPostFromDraft(DRAFT, { ...CONFIG, figures: [{ ...side, tall: true }], replace: [['Second paragraph [EDITOR: add a quote].', LONG.slice(0, MIN_WRAP_TEXT)]] }, CTX),
    ).toThrow(/not enough text beside/)
  })

  it('can place a wide figure at the end of its section instead', () => {
    const body = buildPostFromDraft(DRAFT, { ...CONFIG, figures: [{ ...CONFIG.figures[0], position: 'end' }] }, CTX).body
    const fig = body.indexOf('<figure class="wide">')
    expect(fig).toBeGreaterThan(body.indexOf('Second paragraph'))
    expect(fig).toBeLessThan(body.indexOf('<h2>Section two</h2>'))
  })

  it('closes a section with its gallery', () => {
    const img = { src: 'https://res.cloudinary.com/x/image/upload/v1/g.jpg', alt: 'G' }
    const body = buildPostFromDraft(DRAFT, { ...CONFIG, galleries: [{ after: 'Section one', images: [img, img, img] }] }, CTX).body
    const gallery = body.indexOf('<div class="gallery">')
    expect(gallery).toBeGreaterThan(body.indexOf('Second paragraph'))
    expect(gallery).toBeLessThan(body.indexOf('<h2>Section two</h2>'))
  })

  it('rejects images without alt text', () => {
    expect(() => buildPostFromDraft(DRAFT, { ...CONFIG, figures: [{ ...CONFIG.figures[0], alt: '  ' }] }, CTX)).toThrow(/alt/)
  })
})

describe('takeawaysToBox', () => {
  it('turns the Key takeaways section into a box instead of a heading', () => {
    const out = takeawaysToBox('Intro.\n\n## Key takeaways\n\n- One\n- Two\n\n## Next\n\nText')
    expect(out).toBe('Intro.\n\n<div class="takeaways"><p><strong>Key takeaways</strong></p>\n\n- One\n- Two\n\n</div>\n\n## Next\n\nText')
  })

  it('leaves drafts without the section alone', () => {
    expect(takeawaysToBox('A\n\n## B\n\nC')).toBe('A\n\n## B\n\nC')
  })
})
