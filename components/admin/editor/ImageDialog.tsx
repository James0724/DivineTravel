'use client'

import { useState, useEffect, useRef } from 'react'
import { X, Search, Loader2, Upload, ImageOff } from 'lucide-react'
import { cloudinaryThumb } from '@/lib/utils'
import type { SiteImage } from '@/lib/blog/siteImages'
import type { FigureLayout } from './extensions'

export interface FigureValue {
  src: string
  alt: string
  caption: string
  layout: FigureLayout
  tall: boolean
}

const LAYOUTS: { value: FigureLayout; label: string }[] = [
  { value: 'right', label: 'Right — text wraps on the left' },
  { value: 'left', label: 'Left — text wraps on the right' },
  { value: 'wide', label: 'Wide — full width, 16:9' },
  { value: '', label: 'Original shape (no crop)' },
]

interface ImageDialogProps {
  initial?: Partial<FigureValue>
  onInsert: (value: FigureValue) => void
  onClose: () => void
}

type Tab = 'site' | 'library' | 'url'

interface LibraryImage {
  _id: string
  url: string
  alt: string
  title: string
}

/**
 * Picks an image for the article body. "Site images" lists every photo already
 * used on safari, destination, accommodation and blog pages, so posts reuse
 * the business's own imagery; "Media library" is the Cloudinary uploads
 * collection; "URL" accepts any address on an allowed image host.
 */
export default function ImageDialog({ initial, onInsert, onClose }: ImageDialogProps) {
  const [tab, setTab] = useState<Tab>(initial?.src ? 'url' : 'site')
  const [src, setSrc] = useState(initial?.src ?? '')
  const [alt, setAlt] = useState(initial?.alt ?? '')
  const [caption, setCaption] = useState(initial?.caption ?? '')
  // New images default to a side layout so text wraps beside them
  const [layout, setLayout] = useState<FigureLayout>(initial?.src ? (initial.layout ?? '') : 'right')
  const [tall, setTall] = useState(initial?.tall ?? false)

  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(false)
  const [siteImages, setSiteImages] = useState<SiteImage[]>([])
  const [library, setLibrary] = useState<LibraryImage[]>([])
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')
  const uploadRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (tab === 'url') return
    const ctrl = new AbortController()
    const t = setTimeout(async () => {
      setLoading(true)
      setError('')
      try {
        const qs = new URLSearchParams()
        if (search) qs.set('search', search)
        if (tab === 'library') qs.set('limit', '60')
        const endpoint = tab === 'site' ? '/api/media/site-images' : '/api/media'
        const res = await fetch(`${endpoint}?${qs}`, { signal: ctrl.signal })
        const json = await res.json()
        if (!res.ok) throw new Error(json.error ?? 'Failed to load images')
        if (tab === 'site') setSiteImages(json.data ?? [])
        else setLibrary(json.data ?? [])
      } catch (err) {
        if ((err as Error).name !== 'AbortError') setError((err as Error).message)
      } finally {
        setLoading(false)
      }
    }, 250)
    return () => {
      clearTimeout(t)
      ctrl.abort()
    }
  }, [tab, search])

  function choose(url: string, suggestedAlt: string) {
    setSrc(url)
    if (!alt.trim()) setAlt(suggestedAlt)
  }

  async function handleUpload(file: File) {
    setUploading(true)
    setError('')
    try {
      const form = new FormData()
      form.append('file', file)
      form.append('usage', 'blog-cover')
      form.append('alt', alt)
      const res = await fetch('/api/upload', { method: 'POST', body: form })
      const json = await res.json()
      if (!res.ok || !json.success) throw new Error(json.error ?? 'Upload failed')
      choose(json.data.url, json.data.alt ?? '')
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setUploading(false)
    }
  }

  const grid =
    tab === 'site'
      ? siteImages.map((i) => ({ key: i.url, url: i.url, alt: i.alt, label: i.source }))
      : library.map((i) => ({ key: i._id, url: i.url, alt: i.alt || i.title, label: i.title }))

  const canInsert = src.trim() !== '' && alt.trim() !== ''

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" role="dialog" aria-modal="true" aria-label="Insert image">
      <div className="bg-bone-paper w-full max-w-4xl max-h-[90vh] rounded-md shadow-xl flex flex-col overflow-hidden">
        <div className="flex items-center justify-between px-5 py-3 border-b border-[rgba(23,22,18,0.12)]">
          <h2 className="font-serif text-lg text-bone-ink">Insert image</h2>
          <button type="button" onClick={onClose} className="text-bone-ink/50 hover:text-bone-ink" aria-label="Close">
            <X size={18} />
          </button>
        </div>

        <div className="flex gap-1 px-5 pt-3">
          {([
            ['site', 'Site images'],
            ['library', 'Media library'],
            ['url', 'Image URL'],
          ] as [Tab, string][]).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setTab(key)}
              className={`px-3 py-1.5 rounded text-sm font-sans ${
                tab === key ? 'bg-bone-forest text-bone-paper' : 'text-bone-ink/60 hover:bg-bone-bg'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
          {tab !== 'url' && (
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-bone-ink/40" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder={tab === 'site' ? 'Search by park, tour or post — e.g. "mara", "tsavo", "gorilla"' : 'Search uploads'}
                  className="w-full pl-9 pr-3 py-2 text-sm border border-[rgba(23,22,18,0.2)] rounded bg-white"
                />
              </div>
              {tab === 'library' && (
                <>
                  <button
                    type="button"
                    onClick={() => uploadRef.current?.click()}
                    disabled={uploading}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-sm border border-bone-forest text-bone-forest rounded hover:bg-bone-forest hover:text-bone-paper disabled:opacity-50"
                  >
                    {uploading ? <Loader2 size={14} className="animate-spin" /> : <Upload size={14} />}
                    Upload
                  </button>
                  <input
                    ref={uploadRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/avif"
                    className="hidden"
                    onChange={(e) => e.target.files?.[0] && handleUpload(e.target.files[0])}
                  />
                </>
              )}
            </div>
          )}

          {error && <p className="text-sm text-red-600">{error}</p>}

          {tab === 'url' ? (
            <label className="block text-sm font-sans text-bone-ink/80">
              Image URL
              <input
                value={src}
                onChange={(e) => setSrc(e.target.value)}
                placeholder="https://res.cloudinary.com/…"
                className="mt-1 w-full px-3 py-2 text-sm border border-[rgba(23,22,18,0.2)] rounded bg-white"
              />
            </label>
          ) : loading ? (
            <div className="flex justify-center py-12 text-bone-ink/40">
              <Loader2 className="animate-spin" />
            </div>
          ) : grid.length === 0 ? (
            <div className="flex flex-col items-center py-12 text-bone-ink/40 text-sm gap-2">
              <ImageOff size={22} />
              No images found.
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
              {grid.map((img) => (
                <button
                  key={img.key}
                  type="button"
                  onClick={() => choose(img.url, img.alt)}
                  className={`group text-left rounded overflow-hidden border-2 ${
                    src === img.url ? 'border-bone-clay' : 'border-transparent hover:border-bone-forest/40'
                  }`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={cloudinaryThumb(img.url, 240)} alt="" loading="lazy" className="w-full aspect-[4/3] object-cover bg-bone-bg" />
                  <span className="block px-1.5 py-1 text-[11px] leading-tight text-bone-ink/60 truncate">{img.label}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="border-t border-[rgba(23,22,18,0.12)] px-5 py-4 grid gap-3 sm:grid-cols-[96px_1fr] items-start">
          <div className="w-24 h-24 rounded bg-bone-bg overflow-hidden flex items-center justify-center">
            {src ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={cloudinaryThumb(src, 192)} alt="" className="w-full h-full object-cover" />
            ) : (
              <ImageOff size={18} className="text-bone-ink/30" />
            )}
          </div>
          <div className="space-y-2">
            <input
              value={alt}
              onChange={(e) => setAlt(e.target.value)}
              placeholder="Alt text (required) — describe what is in the photo"
              className="w-full px-3 py-2 text-sm border border-[rgba(23,22,18,0.2)] rounded bg-white"
            />
            <input
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder="Caption (optional) — shown under the image"
              className="w-full px-3 py-2 text-sm border border-[rgba(23,22,18,0.2)] rounded bg-white"
            />
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-3 text-sm text-bone-ink/70">
                <select
                  value={layout}
                  onChange={(e) => setLayout(e.target.value as FigureLayout)}
                  aria-label="Layout"
                  className="px-2 py-1.5 border border-[rgba(23,22,18,0.2)] rounded bg-white"
                >
                  {LAYOUTS.map((l) => (
                    <option key={l.value} value={l.value}>
                      {l.label}
                    </option>
                  ))}
                </select>
                {(layout === 'left' || layout === 'right') && (
                  <label className="flex items-center gap-2" title="Use for sections with plenty of text">
                    <input type="checkbox" checked={tall} onChange={(e) => setTall(e.target.checked)} />
                    Tall (4:5)
                  </label>
                )}
              </div>
              <button
                type="button"
                disabled={!canInsert}
                onClick={() =>
                  onInsert({
                    src: src.trim(),
                    alt: alt.trim(),
                    caption: caption.trim(),
                    layout,
                    tall: tall && (layout === 'left' || layout === 'right'),
                  })
                }
                className="px-4 py-2 rounded bg-bone-forest text-bone-paper text-sm disabled:opacity-40"
              >
                {initial?.src ? 'Update image' : 'Insert image'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
