import { Search, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { cn } from '../../../lib/cn'

/** Search box that commits its value after the user stops typing. */
export function SearchInput({
  value,
  onChange,
  className,
}: {
  value: string
  onChange: (value: string) => void
  className?: string
}) {
  const [text, setText] = useState(value)
  const committed = useRef(value)

  // Follow outside changes (e.g. "Clear filters") without fighting the user's typing.
  useEffect(() => {
    if (value !== committed.current) {
      committed.current = value
      setText(value)
    }
  }, [value])

  useEffect(() => {
    if (text.trim() === committed.current) return
    const timer = setTimeout(() => {
      committed.current = text.trim()
      onChange(text.trim())
    }, 300)
    return () => clearTimeout(timer)
  }, [text, onChange])

  return (
    <div className={cn('relative', className)}>
      <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted" aria-hidden />
      <input
        type="search"
        aria-label="Search issues"
        placeholder="Search issues..."
        value={text}
        onChange={(e) => setText(e.target.value)}
        className="h-10 w-full rounded-md border border-border bg-surface pr-9 pl-9 text-sm placeholder:text-muted focus:border-primary focus:ring-2 focus:ring-primary/25 focus:outline-none [&::-webkit-search-cancel-button]:hidden"
      />
      {text && (
        <button
          type="button"
          aria-label="Clear search"
          onClick={() => setText('')}
          className="absolute top-1/2 right-2 grid size-6 -translate-y-1/2 place-items-center rounded-full text-muted hover:bg-surface-muted"
        >
          <X className="size-4" />
        </button>
      )}
    </div>
  )
}
