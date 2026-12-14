import { Moon, Sun } from 'lucide-react'
import { useTheme } from '../app/theme'

export function ThemeToggle({ className, showLabel }: { className?: string; showLabel?: boolean }) {
  const { theme, toggle } = useTheme()
  const Icon = theme === 'dark' ? Sun : Moon
  const label = theme === 'dark' ? 'Light mode' : 'Dark mode'
  return (
    <button type="button" onClick={toggle} className={className} aria-label={showLabel ? undefined : label}>
      <Icon className="size-[18px]" aria-hidden />
      {showLabel && <span>{label}</span>}
    </button>
  )
}
