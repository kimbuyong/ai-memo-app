'use client'

import dynamic from 'next/dynamic'
import '@uiw/react-markdown-preview/markdown.css'

const MarkdownPreview = dynamic(
  () => import('@uiw/react-markdown-preview'),
  { ssr: false }
)

interface MemoMarkdownViewProps {
  source: string
  className?: string
}

export default function MemoMarkdownView({
  source,
  className,
}: MemoMarkdownViewProps) {
  return (
    <div className={className} data-color-mode="light">
      <MarkdownPreview source={source} />
    </div>
  )
}
