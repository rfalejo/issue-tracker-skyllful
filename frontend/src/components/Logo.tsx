import { cn } from '../lib/cn'

/** "SKYLLFUL" wordmark with the green Y from the mockups. */
export function Logo({ className, subtitle }: { className?: string; subtitle?: boolean }) {
  return (
    <div className={cn('leading-none', className)}>
      <span className="text-[22px] font-extrabold tracking-tight">
        SK<span className="text-success">Y</span>LLFUL
      </span>
      {subtitle && (
        <span className="mt-1 block text-[11px] font-medium tracking-[0.12em] opacity-70">ISSUE TRACKER</span>
      )}
    </div>
  )
}
