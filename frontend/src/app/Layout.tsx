import { ChartColumn, CircleCheck, CirclePlus, Clock, List, Plus, TriangleAlert } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link, Outlet, useLocation, useSearchParams } from 'react-router'
import type { IssueStats } from '../api/client'
import { Logo } from '../components/Logo'
import { ThemeSwitch } from '../components/ThemeToggle'
import { useAddIssue } from '../features/issues/components/AddIssueDialog'
import { useIssueStats } from '../features/issues/hooks/queries'
import { cn } from '../lib/cn'

type NavKey = 'all' | 'open' | 'resolved'

function useActiveNav(): NavKey | null {
  const { pathname } = useLocation()
  const [params] = useSearchParams()
  if (!pathname.startsWith('/issues')) return null
  const status = params.get('status')
  return status === 'open' || status === 'resolved' ? status : 'all'
}

const NAV: Array<{ key: NavKey; label: string; to: string; icon: typeof List; count: (s: IssueStats) => number }> = [
  { key: 'all', label: 'All Issues', to: '/issues', icon: List, count: (s) => s.total },
  { key: 'open', label: 'Open', to: '/issues?status=open', icon: Clock, count: (s) => s.open },
  { key: 'resolved', label: 'Resolved', to: '/issues?status=resolved', icon: CircleCheck, count: (s) => s.resolved },
]

/** Count pill: green for the active item and for Resolved, grey otherwise (v2 mockup). */
function countClass(key: NavKey, active: boolean) {
  return cn(
    'min-w-6 rounded-full px-1.5 text-center text-[11px] leading-5 font-bold tabular-nums',
    active || key === 'resolved' ? 'bg-success-strong text-white' : 'bg-white/15 text-white',
  )
}

export function Layout() {
  return (
    <div className="flex h-full">
      <Sidebar />
      <main className="min-w-0 flex-1 overflow-y-auto pb-24 md:pb-0">
        <Outlet />
      </main>
      <BottomNav />
    </div>
  )
}

function Sidebar() {
  const active = useActiveNav()
  const onAnalytics = useLocation().pathname.startsWith('/analytics')
  const openAddIssue = useAddIssue()
  const stats = useIssueStats().data
  const item = 'flex h-10 w-full items-center gap-3 rounded-md px-3 text-sm font-medium transition-colors'
  const idle = 'hover:bg-sidebar-active/60 hover:text-white'

  return (
    <aside className="hidden w-[232px] shrink-0 flex-col bg-sidebar text-sidebar-fg md:flex">
      <Link to="/issues" className="px-5 pt-6 pb-8 text-white">
        <Logo subtitle />
      </Link>
      <nav aria-label="Main" className="flex flex-1 flex-col gap-1 px-3">
        {NAV.map(({ key, label, to, icon: Icon, count }) => {
          const isActive = active === key
          return (
            <Link
              key={key}
              to={to}
              aria-current={isActive ? 'page' : undefined}
              className={cn(item, isActive ? 'bg-success/10 text-white ring-1 ring-success/70' : idle)}
            >
              <Icon className="size-[18px]" aria-hidden />
              <span className="flex-1">{label}</span>
              {stats && <span className={countClass(key, isActive)}>{count(stats)}</span>}
            </Link>
          )
        })}
        <button type="button" onClick={openAddIssue} className={cn(item, idle)}>
          <CirclePlus className="size-[18px]" aria-hidden />
          Add Issue
        </button>
        <div className="my-3 border-t border-white/10" aria-hidden />
        <Link
          to="/analytics"
          aria-current={onAnalytics ? 'page' : undefined}
          className={cn(item, onAnalytics ? 'bg-success/10 text-white ring-1 ring-success/70' : idle)}
        >
          <ChartColumn className="size-[18px]" aria-hidden />
          Analytics
        </Link>
      </nav>
      <div className="border-t border-white/10 p-3">
        <ThemeSwitch className={cn(item, idle)} />
      </div>
    </aside>
  )
}

function BottomNav() {
  const active = useActiveNav()
  const onAnalytics = useLocation().pathname.startsWith('/analytics')
  const openAddIssue = useAddIssue()
  const stats = useIssueStats().data

  const tab = (key: NavKey, label: string, to: string, icon: ReactNode) => {
    const isActive = active === key
    const count = stats && NAV.find((n) => n.key === key)!.count(stats)
    return (
      <Link
        to={to}
        aria-current={isActive ? 'page' : undefined}
        className={cn(
          'relative flex flex-1 flex-col items-center justify-center gap-1 text-[11px] font-medium',
          isActive ? 'text-[#5fd49a]' : 'text-sidebar-fg',
        )}
      >
        <span className="relative">
          {icon}
          {count !== undefined && (
            <span className={cn('absolute -top-2 -right-3', countClass(key, isActive))}>{count}</span>
          )}
        </span>
        {label}
      </Link>
    )
  }

  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-40 flex h-[72px] items-stretch bg-sidebar pb-[env(safe-area-inset-bottom)] md:hidden"
    >
      {tab('all', 'Issues', '/issues', <TriangleAlert className="size-6" aria-hidden />)}
      {tab('open', 'Open', '/issues?status=open', <Clock className="size-6" aria-hidden />)}
      <div className="flex flex-1 items-start justify-center">
        <button
          type="button"
          onClick={openAddIssue}
          aria-label="Add issue"
          className="-mt-6 grid size-16 place-items-center rounded-full border-4 border-bg bg-success-strong text-white shadow-lg"
        >
          <Plus className="size-7" strokeWidth={2.5} />
        </button>
      </div>
      {tab('resolved', 'Resolved', '/issues?status=resolved', <CircleCheck className="size-6" aria-hidden />)}
      <Link
        to="/analytics"
        aria-current={onAnalytics ? 'page' : undefined}
        className={cn(
          'flex flex-1 flex-col items-center justify-center gap-1 text-[11px] font-medium',
          onAnalytics ? 'text-[#5fd49a]' : 'text-sidebar-fg',
        )}
      >
        <ChartColumn className="size-6" aria-hidden />
        Analytics
      </Link>
    </nav>
  )
}
