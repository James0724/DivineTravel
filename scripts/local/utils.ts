import mongoose from 'mongoose'

/** Shared by the local-environment scripts; unit-tested in tests/local-utils.test.ts */

export function isLocalMongoUri(uri: string): boolean {
  try {
    const { hostname } = new URL(uri.replace(/^mongodb(\+srv)?:/, 'http:'))
    return ['localhost', '127.0.0.1', '::1', '[::1]'].includes(hostname)
  } catch {
    return false
  }
}

export const OBJECT_ID_RE = /^[a-f0-9]{24}$/i
const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?Z$/

/**
 * JSON from the API has ObjectIds and Dates as strings — restore them so the
 * local documents have the same BSON types as production.
 */
export function reviveBson(value: unknown, key = ''): unknown {
  if (Array.isArray(value)) return value.map((v) => reviveBson(v, key))
  // Only plain objects are walked — ObjectId, Date etc. are already BSON values
  if (value && typeof value === 'object' && Object.getPrototypeOf(value) === Object.prototype) {
    return Object.fromEntries(
      Object.entries(value as Record<string, unknown>)
        .filter(([k]) => k !== 'id' && k !== '__v')
        .map(([k, v]) => [k, reviveBson(v, k)]),
    )
  }
  if (typeof value === 'string') {
    if ((key === '_id' || key.endsWith('Id') || key === 'safari') && OBJECT_ID_RE.test(value)) {
      return new mongoose.Types.ObjectId(value)
    }
    if (ISO_DATE_RE.test(value)) return new Date(value)
  }
  return value
}
