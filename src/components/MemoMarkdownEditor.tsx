'use client'

import dynamic from 'next/dynamic'
import '@uiw/react-md-editor/markdown-editor.css'

const MDEditor = dynamic(() => import('@uiw/react-md-editor'), { ssr: false })

interface MemoMarkdownEditorProps {
  value: string
  onChange: (value: string) => void
}

export default function MemoMarkdownEditor({
  value,
  onChange,
}: MemoMarkdownEditorProps) {
  return (
    <div className="w-full" data-color-mode="light">
      <MDEditor
        value={value}
        onChange={v => onChange(v ?? '')}
        preview="live"
        height={360}
        visibleDragbar
      />
    </div>
  )
}
