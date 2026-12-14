import { Check } from 'lucide-react'
import type { Issue } from '../../../api/client'
import { Button } from '../../../components/ui/Button'
import { useResolveIssue } from '../hooks/mutations'

export function ResolveButton({
  issue,
  size = 'sm',
  className,
}: {
  issue: Issue
  size?: 'sm' | 'md' | 'lg'
  className?: string
}) {
  const resolve = useResolveIssue()
  return (
    <Button
      variant="success"
      size={size}
      className={className}
      onClick={() => resolve.mutate(issue)}
      aria-label={`Mark issue #${issue.id} as resolved`}
    >
      <Check className="size-4" strokeWidth={3} aria-hidden />
      Mark as Resolved
    </Button>
  )
}
