/**
 * Self-hosted behind a reverse proxy (Nginx → `next start`), Next.js hands the
 * middleware the INTERNAL address (`https://localhost:3000/…`), not the domain
 * the visitor typed. next-intl builds its locale redirects (`/` → `/en`,
 * `/safaris` → `/en/safaris`) from that address, so visitors were sent to
 * localhost.
 *
 * Given a redirect `location`, returns it moved onto the public origin when it
 * points at the internal host while the request came in through another host
 * (i.e. through the proxy). Returns null when nothing should change: no public
 * origin configured, the redirect already goes elsewhere, or local dev.
 *
 * The public origin comes from config (NEXT_PUBLIC_APP_URL), never from the
 * request's Host header, so a forged Host cannot redirect visitors elsewhere.
 */
export function toPublicRedirect(
  location: string,
  requestUrl: string,
  incomingHost: string | null,
  publicOrigin: string | undefined,
): string | null {
  if (!publicOrigin) return null
  let target: URL
  let internal: URL
  let pub: URL
  try {
    target = new URL(location, requestUrl)
    internal = new URL(requestUrl)
    pub = new URL(publicOrigin)
  } catch {
    return null
  }
  if (target.host !== internal.host) return null
  if (!incomingHost || incomingHost === internal.host) return null
  target.protocol = pub.protocol
  target.hostname = pub.hostname
  // Setting host without a port keeps the old one (:3000), so set it explicitly.
  target.port = pub.port
  return target.toString()
}
