import { ChartColumn, CircleCheck, CirclePlus, Clock, List, Plus, TriangleAlert, type LucideIcon } from 'lucide-react'
import { Link, Outlet, useLocation, useSearchParams } from 'react-router'
import type { IssueStats } from '../api/client'
import { Logo } from '../components/Logo'
import { ThemeSwitch } from '../components/ThemeToggle'
import { useIssueStats } from '../features/issues/hooks/queries'
import { useAddIssue } from '../features/issues/hooks/useAddIssue'
import { cn } from '../lib/cn'

type NavKey = 'all' | 'open' | 'resolved' | 'analytics'

type NavItem = {
  key: NavKey
  label: string
  /** Shorter label and different icon in the mobile bottom bar. */
  mobileLabel: string
  mobileIcon: LucideIcon
  to: string
  icon: LucideIcon
  count?: (stats: IssueStats) => number
}

const ALL: NavItem = {
  key: 'all',
  label: 'All Issues',
  mobileLabel: 'Issues',
  to: '/issues',
  icon: List,
  mobileIcon: TriangleAlert,
  count: (s) => s.total,
}
const OPEN: NavItem = {
  key: 'open',
  label: 'Open',
  mobileLabel: 'Open',
  to: '/issues?status=open',
  icon: Clock,
  mobileIcon: Clock,
  count: (s) => s.open,
}
const RESOLVED: NavItem = {
  key: 'resolved',
  label: 'Resolved',
  mobileLabel: 'Resolved',
  to: '/issues?status=resolved',
  icon: CircleCheck,
  mobileIcon: CircleCheck,
  count: (s) => s.resolved,
}
const ANALYTICS: NavItem = {
  key: 'analytics',
  label: 'Analytics',
  mobileLabel: 'Analytics',
  to: '/analytics',
  icon: ChartColumn,
  mobileIcon: ChartColumn,
}

function useActiveNav(): NavKey | null {
  const { pathname } = useLocation()
  const [params] = useSearchParams()
  if (pathname.startsWith('/analytics')) return 'analytics'
  if (!pathname.startsWith('/issues')) return null
  const status = params.get('status')
  return status === 'open' || status === 'resolved' ? status : 'all'
}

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

const sidebarItem = 'flex h-10 w-full items-center gap-3 rounded-md px-3 text-sm font-medium transition-colors'
const sidebarIdle = 'hover:bg-sidebar-active/60 hover:text-white'

function SidebarLink({ item, active, stats }: { item: NavItem; active: boolean; stats?: IssueStats }) {
  const Icon = item.icon
  return (
    <Link
      to={item.to}
      aria-current={active ? 'page' : undefined}
      className={cn(sidebarItem, active ? 'bg-success/10 text-white ring-1 ring-success/70' : sidebarIdle)}
    >
      <Icon className="size-[18px]" aria-hidden />
      <span className="flex-1">{item.label}</span>
      {item.count && stats && <span className={countClass(item.key, active)}>{item.count(stats)}</span>}
    </Link>
  )
}

function Sidebar() {
  const active = useActiveNav()
  const openAddIssue = useAddIssue()
  const stats = useIssueStats().data

  return (
    <aside className="hidden w-[232px] shrink-0 flex-col bg-sidebar text-sidebar-fg md:flex">
      <Link to="/issues" className="px-5 pt-6 pb-8 text-white">
        <Logo subtitle />
      </Link>
      <nav aria-label="Main" className="flex flex-1 flex-col gap-1 px-3">
        {[ALL, OPEN, RESOLVED].map((item) => (
          <SidebarLink key={item.key} item={item} active={active === item.key} stats={stats} />
        ))}
        <button type="button" onClick={openAddIssue} className={cn(sidebarItem, sidebarIdle)}>
          <CirclePlus className="size-[18px]" aria-hidden />
          Add Issue
        </button>
        <div className="my-3 border-t border-white/10" aria-hidden />
        <SidebarLink item={ANALYTICS} active={active === 'analytics'} />
      </nav>
      <div className="border-t border-white/10 p-3">
        <ThemeSwitch className={cn(sidebarItem, sidebarIdle)} />
      </div>
    </aside>
  )
}

function BottomTab({ item, active, stats }: { item: NavItem; active: boolean; stats?: IssueStats }) {
  const Icon = item.mobileIcon
  return (
    <Link
      to={item.to}
      aria-current={active ? 'page' : undefined}
      className={cn(
        'flex flex-1 flex-col items-center justify-center gap-1 text-[11px] font-medium',
        active ? 'text-sidebar-accent' : 'text-sidebar-fg',
      )}
    >
      <span className="relative">
        <Icon className="size-6" aria-hidden />
        {item.count && stats && (
          <span className={cn('absolute -top-2 -right-3', countClass(item.key, active))}>{item.count(stats)}</span>
        )}
      </span>
      {item.mobileLabel}
    </Link>
  )
}

function BottomNav() {
  const active = useActiveNav()
  const openAddIssue = useAddIssue()
  const stats = useIssueStats().data

  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-40 flex h-[72px] items-stretch bg-sidebar pb-[env(safe-area-inset-bottom)] md:hidden"
    >
      <BottomTab item={ALL} active={active === 'all'} stats={stats} />
      <BottomTab item={OPEN} active={active === 'open'} stats={stats} />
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
      <BottomTab item={RESOLVED} active={active === 'resolved'} stats={stats} />
      <BottomTab item={ANALYTICS} active={active === 'analytics'} />
    </nav>
  )
}
