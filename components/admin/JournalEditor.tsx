'use client'

import { useEditor, EditorContent } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Link from '@tiptap/extension-link'
import { TableKit } from '@tiptap/extension-table'
import { useEffect, useCallback, useState } from 'react'
import { cn } from '@/lib/utils'
import { Figure, Callout, KeepClass } from '@/components/admin/editor/extensions'
import ImageDialog, { type FigureValue } from '@/components/admin/editor/ImageDialog'

interface ToolbarButtonProps {
  onClick: () => void
  active?: boolean
  title: string
  children: React.ReactNode
}

function ToolbarButton({ onClick, active, title, children }: ToolbarButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={title}
      className={cn(
        'inline-flex items-center justify-center w-8 h-8 rounded text-sm font-sans transition-colors',
        active
          ? 'bg-bone-forest text-bone-paper'
          : 'text-bone-ink/60 hover:bg-bone-bg hover:text-bone-ink'
      )}
    >
      {children}
    </button>
  )
}

interface JournalEditorProps {
  value: string
  onChange: (html: string) => void
}

export default function JournalEditor({ value, onChange }: JournalEditorProps) {
  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3] },
        // StarterKit v3 bundles Link; the configured Link below is the one we want
        link: false,
        bulletList: { keepMarks: true },
        orderedList: { keepMarks: true },
      }),
      Link.configure({
        openOnClick: false,
        HTMLAttributes: { rel: 'noopener noreferrer', target: '_blank' },
      }),
      Figure,
      Callout,
      KeepClass,
      TableKit.configure({ table: { resizable: false } }),
    ],
    content: value,
    editorProps: {
      attributes: {
        class: 'prose-editor min-h-[320px] px-4 py-4 focus:outline-none font-sans text-sm text-bone-ink leading-relaxed',
      },
    },
    onUpdate({ editor }) {
      onChange(editor.getHTML())
    },
  })

  const [imageDialog, setImageDialog] = useState<Partial<FigureValue> | null>(null)
  const [htmlMode, setHtmlMode] = useState(false)

  // Sync external value changes (e.g., when editing mode loads)
  useEffect(() => {
    if (!editor) return
    const current = editor.getHTML()
    if (value !== current) {
      editor.commands.setContent(value)
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value])

  const setLink = useCallback(() => {
    if (!editor) return
    const prev = editor.getAttributes('link').href ?? ''
    const url = window.prompt('URL', prev)
    if (url === null) return
    if (url === '') {
      editor.chain().focus().extendMarkRange('link').unsetLink().run()
      return
    }
    editor.chain().focus().extendMarkRange('link').setLink({ href: url }).run()
  }, [editor])

  /** Opens the image dialog — pre-filled when an existing figure is selected */
  const openImageDialog = useCallback(() => {
    if (!editor) return
    setImageDialog(editor.isActive('figure') ? (editor.getAttributes('figure') as FigureValue) : {})
  }, [editor])

  const insertFigure = useCallback(
    (fig: FigureValue) => {
      if (!editor) return
      if (editor.isActive('figure')) {
        editor.chain().focus().updateAttributes('figure', fig).run()
      } else {
        editor.chain().focus().insertContent({ type: 'figure', attrs: fig }).run()
      }
      setImageDialog(null)
    },
    [editor],
  )

  if (!editor) return null

  return (
    <div className="border border-[rgba(23,22,18,0.2)] rounded overflow-hidden bg-bone-paper">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-0.5 px-2 py-1.5 border-b border-[rgba(23,22,18,0.12)] bg-bone-bg">
        {/* Text styles */}
        <ToolbarButton
          onClick={() => editor.chain().focus().toggleBold().run()}
          active={editor.isActive('bold')}
          title="Bold (Ctrl+B)"
        >
          <strong>B</strong>
        </ToolbarButton>
        <ToolbarButton
          onClick={() => editor.chain().focus().toggleItalic().run()}
          active={editor.isActive('italic')}
          title="Italic (Ctrl+I)"
        >
          <em>I</em>
        </ToolbarButton>

        <div className="w-px h-5 bg-bone-ink/15 mx-1" />

        {/* Headings */}
        <ToolbarButton
          onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
          active={editor.isActive('heading', { level: 2 })}
          title="Heading 2"
        >
          <span className="text-xs font-bold">H2</span>
        </ToolbarButton>
        <ToolbarButton
          onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
          active={editor.isActive('heading', { level: 3 })}
          title="Heading 3"
        >
          <span className="text-xs font-bold">H3</span>
        </ToolbarButton>
        <ToolbarButton
          onClick={() => editor.chain().focus().setParagraph().run()}
          active={editor.isActive('paragraph')}
          title="Paragraph"
        >
          <span className="text-xs">¶</span>
        </ToolbarButton>

        <div className="w-px h-5 bg-bone-ink/15 mx-1" />

        {/* Lists */}
        <ToolbarButton
          onClick={() => editor.chain().focus().toggleBulletList().run()}
          active={editor.isActive('bulletList')}
          title="Bullet list"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="9" y1="6" x2="20" y2="6" /><line x1="9" y1="12" x2="20" y2="12" /><line x1="9" y1="18" x2="20" y2="18" />
            <circle cx="4" cy="6" r="1.5" fill="currentColor" stroke="none" /><circle cx="4" cy="12" r="1.5" fill="currentColor" stroke="none" /><circle cx="4" cy="18" r="1.5" fill="currentColor" stroke="none" />
          </svg>
        </ToolbarButton>
        <ToolbarButton
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
          active={editor.isActive('orderedList')}
          title="Numbered list"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="10" y1="6" x2="21" y2="6" /><line x1="10" y1="12" x2="21" y2="12" /><line x1="10" y1="18" x2="21" y2="18" />
            <path d="M4 6h1v4" /><path d="M4 10h2" />
            <path d="M6 18H4c0-1 2-2 2-3s-1-1.5-2-1" />
          </svg>
        </ToolbarButton>

        <div className="w-px h-5 bg-bone-ink/15 mx-1" />

        {/* Blockquote & Link */}
        <ToolbarButton
          onClick={() => editor.chain().focus().toggleBlockquote().run()}
          active={editor.isActive('blockquote')}
          title="Blockquote"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M3 21c3 0 7-1 7-8V5c0-1.25-.756-2.017-2-2H4c-1.25 0-2 .75-2 1.972V11c0 1.25.75 2 2 2 1 0 1 0 1 1v1c0 1-1 2-2 2s-1 .008-1 1.031V20c0 1 0 1 1 1z" />
            <path d="M15 21c3 0 7-1 7-8V5c0-1.25-.757-2.017-2-2h-4c-1.25 0-2 .75-2 1.972V11c0 1.25.75 2 2 2h.75c0 2.25.25 4-2.75 4v3c0 1 0 1 1 1z" />
          </svg>
        </ToolbarButton>
        <ToolbarButton
          onClick={setLink}
          active={editor.isActive('link')}
          title="Link"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M10 13a5 5 0 007.54.54l3-3a5 5 0 00-7.07-7.07l-1.72 1.71" />
            <path d="M14 11a5 5 0 00-7.54-.54l-3 3a5 5 0 007.07 7.07l1.71-1.71" />
          </svg>
        </ToolbarButton>

        <div className="w-px h-5 bg-bone-ink/15 mx-1" />

        {/* Image & table */}
        <ToolbarButton
          onClick={openImageDialog}
          active={editor.isActive('figure')}
          title="Insert image (select an image first to edit it)"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <rect x="3" y="3" width="18" height="18" rx="2" /><circle cx="8.5" cy="8.5" r="1.5" /><path d="M21 15l-5-5L5 21" />
          </svg>
        </ToolbarButton>
        <ToolbarButton
          onClick={() => editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()}
          active={editor.isActive('table')}
          title="Insert table"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <rect x="3" y="3" width="18" height="18" rx="1" /><line x1="3" y1="9" x2="21" y2="9" /><line x1="3" y1="15" x2="21" y2="15" /><line x1="12" y1="3" x2="12" y2="21" />
          </svg>
        </ToolbarButton>
        <ToolbarButton
          onClick={() => editor.chain().focus().toggleWrap('callout', { class: 'note' }).run()}
          active={editor.isActive('callout')}
          title="Note box (wrap / unwrap)"
        >
          <span className="text-xs font-bold">!</span>
        </ToolbarButton>

        <div className="w-px h-5 bg-bone-ink/15 mx-1" />

        {/* Undo / Redo */}
        <ToolbarButton
          onClick={() => editor.chain().focus().undo().run()}
          active={false}
          title="Undo"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M3 7v6h6" /><path d="M21 17a9 9 0 00-9-9 9 9 0 00-6 2.3L3 13" />
          </svg>
        </ToolbarButton>
        <ToolbarButton
          onClick={() => editor.chain().focus().redo().run()}
          active={false}
          title="Redo"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M21 7v6h-6" /><path d="M3 17a9 9 0 019-9 9 9 0 016 2.3l3 2.7" />
          </svg>
        </ToolbarButton>

        <button
          type="button"
          onClick={() => {
            // Leaving HTML mode re-parses the source into the visual editor
            if (htmlMode) editor.commands.setContent(value)
            setHtmlMode((m) => !m)
          }}
          className={cn(
            'ml-auto px-2 h-8 rounded text-xs font-mono transition-colors',
            htmlMode ? 'bg-bone-forest text-bone-paper' : 'text-bone-ink/60 hover:bg-bone-bg hover:text-bone-ink'
          )}
          title="Edit the raw HTML"
        >
          {'</>'} HTML
        </button>
      </div>

      {/* Editor content area */}
      {htmlMode ? (
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          spellCheck={false}
          className="w-full min-h-[420px] px-4 py-4 font-mono text-xs leading-relaxed text-bone-ink bg-white focus:outline-none"
          aria-label="Post body HTML"
        />
      ) : (
        <EditorContent editor={editor} />
      )}

      {imageDialog && (
        <ImageDialog initial={imageDialog} onInsert={insertFigure} onClose={() => setImageDialog(null)} />
      )}

      <style>{`
        .prose-editor h2 { font-family: var(--font-serif, serif); font-size: 1.25rem; font-weight: 600; margin: 1.25rem 0 0.5rem; color: #1f1d12; }
        .prose-editor h3 { font-family: var(--font-serif, serif); font-size: 1.1rem; font-weight: 600; margin: 1rem 0 0.375rem; color: #1f1d12; }
        .prose-editor p { margin-bottom: 0.875rem; }
        .prose-editor ul, .prose-editor ol { padding-left: 1.25rem; margin-bottom: 0.875rem; }
        .prose-editor li { margin-bottom: 0.25rem; }
        .prose-editor blockquote { border-left: 3px solid #9d4519; padding: 0.25rem 0 0.25rem 1rem; margin: 1rem 0; color: #4a4535; font-style: italic; }
        .prose-editor a { color: #2a3a2a; text-decoration: underline; }
        .prose-editor img { max-width: 100%; border-radius: 4px; margin: 1rem 0 0.25rem; }
        .prose-editor figure { margin: 1rem 0; }
        .prose-editor figure.ProseMirror-selectednode img { outline: 3px solid #9d4519; }
        .prose-editor figure.left, .prose-editor figure.right { width: 45%; margin: 0.25rem 0 0.75rem; }
        .prose-editor figure.left { float: left; margin-right: 1rem; }
        .prose-editor figure.right { float: right; margin-left: 1rem; }
        .prose-editor figure.left img, .prose-editor figure.right img { aspect-ratio: 4 / 3; object-fit: cover; margin-top: 0; }
        .prose-editor figure.tall img { aspect-ratio: 4 / 5; }
        .prose-editor figure.wide img { aspect-ratio: 16 / 9; object-fit: cover; width: 100%; }
        .prose-editor h2, .prose-editor div.gallery, .prose-editor figure.wide, .prose-editor table { clear: both; }
        .prose-editor div.gallery { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; margin: 1rem 0; }
        .prose-editor div.gallery figure { margin: 0; }
        .prose-editor div.gallery img { aspect-ratio: 4 / 5; object-fit: cover; margin: 0; }
        .prose-editor figcaption { font-size: 11px; color: #6b6553; text-transform: uppercase; letter-spacing: 0.08em; }
        .prose-editor table { border-collapse: collapse; width: 100%; margin: 1rem 0; font-size: 13px; }
        .prose-editor th, .prose-editor td { border: 1px solid rgba(23,22,18,0.2); padding: 6px 8px; vertical-align: top; }
        .prose-editor th { background: #ece6da; text-align: left; }
        .prose-editor div.note, .prose-editor div.tour-callout { background: #ece6da; border-left: 3px solid #9d4519; padding: 0.5rem 0.75rem; margin: 1rem 0; }
        .prose-editor div.tour-callout img { width: 120px; margin: 0 0 0.5rem; }
        .prose-editor p.is-editor-empty:first-child::before { content: attr(data-placeholder); color: #b0aa92; pointer-events: none; float: left; height: 0; }
      `}</style>
    </div>
  )
}
