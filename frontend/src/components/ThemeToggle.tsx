import { Moon, Sun } from 'lucide-react'
import { useTheme } from '../app/useTheme'
import { cn } from '../lib/cn'

/** Icon button used in the mobile header. */
export function ThemeToggle({ className }: { className?: string }) {
  const { theme, toggle } = useTheme()
  const Icon = theme === 'dark' ? Sun : Moon
  return (
    <button
      type="button"
      onClick={toggle}
      className={className}
      aria-label={theme === 'dark' ? 'Light mode' : 'Dark mode'}
    >
      <Icon className="size-[18px]" aria-hidden />
    </button>
  )
}

/** "Dark mode" on/off switch used in the desktop sidebar. */
export function ThemeSwitch({ className }: { className?: string }) {
  const { theme, toggle } = useTheme()
  const on = theme === 'dark'
  return (
    <button type="button" role="switch" aria-checked={on} onClick={toggle} className={className}>
      <Moon className="size-[18px]" aria-hidden />
      <span className="flex-1 text-left">Dark mode</span>
      <span
        aria-hidden
        className={cn(
          'relative h-6 w-11 shrink-0 rounded-full transition-colors',
          on ? 'bg-success-strong' : 'bg-white/15',
        )}
      >
        <span
          className={cn(
            'absolute top-1 left-1 size-4 rounded-full bg-white shadow transition-transform',
            on && 'translate-x-5',
          )}
        />
      </span>
    </button>
  )
}
