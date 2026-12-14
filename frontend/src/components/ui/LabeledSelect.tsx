import { ChevronDown } from 'lucide-react'
import type { SelectHTMLAttributes } from 'react'
import { cn } from '../../lib/cn'

/** A native select with a visible prefix, e.g. "Priority: All priorities" (v2). */
export function LabeledSelect({
  prefix,
  className,
  children,
  ...props
}: SelectHTMLAttributes<HTMLSelectElement> & { prefix: string }) {
  return (
    <div
      className={cn(
        'relative flex h-10 items-center rounded-md border border-border bg-surface text-sm',
        'focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/25',
        className,
      )}
    >
      <span className="pointer-events-none pl-3 text-muted" aria-hidden>
        {prefix}:
      </span>
      <select
        className="h-full min-w-0 flex-1 cursor-pointer appearance-none bg-transparent pr-9 pl-1.5 font-medium focus:outline-none"
        {...props}
      >
        {children}
      </select>
      <ChevronDown className="pointer-events-none absolute right-3 size-4 text-muted" aria-hidden />
    </div>
  )
}
