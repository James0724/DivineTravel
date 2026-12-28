import { describe, it, expect } from 'vitest'
import { toPublicRedirect } from '@/lib/publicRedirect'

const PUBLIC = 'https://divinetravelnestsafaris.com'
// What Next.js 15 hands the middleware behind Nginx (`next start -p 3000`).
const INTERNAL = 'https://localhost:3000/'

describe('toPublicRedirect', () => {
  it('moves the / → /en redirect off localhost onto the public domain', () => {
    expect(toPublicRedirect('https://localhost:3000/en', INTERNAL, 'divinetravelnestsafaris.com', PUBLIC))
      .toBe('https://divinetravelnestsafaris.com/en')
  })

  it('keeps the path and query of deeper redirects', () => {
    expect(
      toPublicRedirect(
        'https://localhost:3000/en/safaris?type=budget',
        'https://localhost:3000/safaris?type=budget',
        'divinetravelnestsafaris.com',
        PUBLIC,
      ),
    ).toBe('https://divinetravelnestsafaris.com/en/safaris?type=budget')
  })

  it('handles relative redirect locations', () => {
    expect(toPublicRedirect('/en', INTERNAL, 'divinetravelnestsafaris.com', PUBLIC))
      .toBe('https://divinetravelnestsafaris.com/en')
  })

  it('uses the configured origin, not a forged Host header', () => {
    expect(toPublicRedirect('https://localhost:3000/en', INTERNAL, 'evil.example', PUBLIC))
      .toBe('https://divinetravelnestsafaris.com/en')
  })

  it('leaves local dev alone (request host is the internal host)', () => {
    expect(toPublicRedirect('http://localhost:3000/en', 'http://localhost:3000/', 'localhost:3000', 'http://localhost:3000'))
      .toBeNull()
  })

  it('leaves redirects to other hosts alone', () => {
    expect(toPublicRedirect('https://example.com/x', INTERNAL, 'divinetravelnestsafaris.com', PUBLIC)).toBeNull()
  })

  it('does nothing without a configured public origin', () => {
    expect(toPublicRedirect('https://localhost:3000/en', INTERNAL, 'divinetravelnestsafaris.com', undefined)).toBeNull()
  })
})
