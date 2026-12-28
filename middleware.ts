import type { NextRequest } from 'next/server'
import createMiddleware from 'next-intl/middleware'
import { routing } from '@/i18n/routing'
import { toPublicRedirect } from '@/lib/publicRedirect'

const handleI18n = createMiddleware(routing)

export default function middleware(request: NextRequest) {
  const response = handleI18n(request)

  // Behind Nginx, locale redirects (`/` → `/en`) would otherwise point at the
  // internal https://localhost:3000. See lib/publicRedirect.ts.
  const location = response.headers.get('location')
  if (location) {
    const fixed = toPublicRedirect(
      location,
      request.url,
      request.headers.get('x-forwarded-host') ?? request.headers.get('host'),
      process.env.NEXT_PUBLIC_APP_URL,
    )
    if (fixed) response.headers.set('location', fixed)
  }

  return response
}

export const config = {
  // Run on everything except: /api, /admin (covers both the (admin) route
  // group and the standalone app/admin/login route — admin always stays
  // English/USD and unprefixed), Next internals, and any path containing a
  // dot (static files: icon.png, manifest.webmanifest, sitemap.xml, etc.)
  matcher: ['/((?!api|admin|_next|_vercel|.*\\..*).*)'],
}
