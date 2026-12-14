import { createContext, useContext } from 'react'

export const AddIssueContext = createContext<(() => void) | null>(null)

/** Opens the add-issue dialog (desktop) or bottom sheet (mobile). */
export function useAddIssue() {
  const open = useContext(AddIssueContext)
  if (!open) throw new Error('useAddIssue must be used inside AddIssueProvider')
  return open
}
