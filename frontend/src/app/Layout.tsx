import { CircleCheck, CirclePlus, Clock, List, Plus, TriangleAlert } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link, Outlet, useLocation, useSearchParams } from 'react-router'
import { Logo } from '../components/Logo'
import { ThemeToggle } from '../components/ThemeToggle'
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

const NAV: Array<{ key: NavKey; label: string; to: string; icon: typeof List }> = [
  { key: 'all', label: 'All Issues', to: '/issues', icon: List },
  { key: 'open', label: 'Open', to: '/issues?status=open', icon: Clock },
  { key: 'resolved', label: 'Resolved', to: '/issues?status=resolved', icon: CircleCheck },
]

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
  const openAddIssue = useAddIssue()
  const item = 'flex h-10 w-full items-center gap-3 rounded-md px-3 text-sm font-medium transition-colors'

  return (
    <aside className="hidden w-[232px] shrink-0 flex-col bg-sidebar text-sidebar-fg md:flex">
      <Link to="/issues" className="px-5 pt-6 pb-8 text-white">
        <Logo subtitle />
      </Link>
      <nav aria-label="Main" className="flex flex-1 flex-col gap-1 px-3">
        {NAV.map(({ key, label, to, icon: Icon }) => (
          <Link
            key={key}
            to={to}
            aria-current={active === key ? 'page' : undefined}
            className={cn(item, active === key ? 'bg-sidebar-active text-white' : 'hover:bg-sidebar-active/60 hover:text-white')}
          >
            <Icon className="size-[18px]" aria-hidden />
            {label}
          </Link>
        ))}
        <button type="button" onClick={openAddIssue} className={cn(item, 'hover:bg-sidebar-active/60 hover:text-white')}>
          <CirclePlus className="size-[18px]" aria-hidden />
          Add Issue
        </button>
      </nav>
      <div className="border-t border-white/10 p-3">
        <ThemeToggle showLabel className={cn(item, 'hover:bg-sidebar-active/60 hover:text-white')} />
      </div>
    </aside>
  )
}

function BottomNav() {
  const active = useActiveNav()
  const openAddIssue = useAddIssue()
  const stats = useIssueStats().data

  const tab = (key: NavKey, label: string, to: string, icon: ReactNode, count?: number) => (
    <Link
      to={to}
      aria-current={active === key ? 'page' : undefined}
      className={cn(
        'relative flex flex-1 flex-col items-center justify-center gap-1 text-[11px] font-medium',
        active === key ? 'text-[#6fa5e3]' : 'text-sidebar-fg',
      )}
    >
      <span className="relative">
        {icon}
        {count !== undefined && count > 0 && (
          <span className="absolute -top-2 -right-3 min-w-5 rounded-full bg-primary px-1 text-center text-[10px] leading-5 font-bold text-white">
            {count}
          </span>
        )}
      </span>
      {label}
    </Link>
  )

  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-40 flex h-[72px] items-stretch bg-sidebar pb-[env(safe-area-inset-bottom)] md:hidden"
    >
      {tab('all', 'Issues', '/issues', <TriangleAlert className="size-6" aria-hidden />, stats?.open)}
      {tab('open', 'Open', '/issues?status=open', <Clock className="size-6" aria-hidden />)}
      <div className="flex flex-1 items-start justify-center">
        <button
          type="button"
          onClick={openAddIssue}
          aria-label="Add issue"
          className="-mt-6 grid size-16 place-items-center rounded-full border-4 border-bg bg-primary text-white shadow-lg"
        >
          <Plus className="size-7" strokeWidth={2.5} />
        </button>
      </div>
      {tab('resolved', 'Resolved', '/issues?status=resolved', <CircleCheck className="size-6" aria-hidden />, stats?.resolved)}
      <ThemeToggle
        showLabel
        className="flex flex-1 flex-col items-center justify-center gap-1 text-[11px] font-medium text-sidebar-fg"
      />
    </nav>
  )
}
