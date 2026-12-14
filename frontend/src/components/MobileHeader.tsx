import type { ReactNode } from 'react'
import { cn } from '../lib/cn'
import { Logo } from './Logo'
import { ThemeToggle } from './ThemeToggle'

/** Top bar on small screens: logo, the page's own content (search, title), theme toggle. */
export function MobileHeader({ children, className }: { children?: ReactNode; className?: string }) {
  return (
    <header className={cn('flex items-center gap-3 border-b border-border bg-surface px-4 py-3 md:hidden', className)}>
      <Logo className="shrink-0 text-fg" />
      {children}
      <ThemeToggle className="grid size-10 shrink-0 place-items-center rounded-md text-muted hover:bg-surface-muted" />
    </header>
  )
}
