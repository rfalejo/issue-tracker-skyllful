import { Dialog } from 'radix-ui'
import { X } from 'lucide-react'
import { createContext, useContext, useState, type ReactNode } from 'react'
import { useNavigate } from 'react-router'
import { IssueForm } from './IssueForm'

const AddIssueContext = createContext<(() => void) | null>(null)

/** Holds the add-issue overlay so the sidebar, bottom bar and page can all open it. */
export function AddIssueProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false)
  const navigate = useNavigate()

  return (
    <AddIssueContext.Provider value={() => setOpen(true)}>
      {children}
      <Dialog.Root open={open} onOpenChange={setOpen}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-[1px]" />
          <Dialog.Content
            aria-describedby={undefined}
            className={
              // Bottom sheet on mobile, centred modal from md up.
              'fixed inset-x-0 bottom-0 z-50 max-h-[92dvh] overflow-y-auto rounded-t-2xl bg-surface p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] shadow-xl ' +
              'md:inset-auto md:top-1/2 md:left-1/2 md:w-[560px] md:-translate-x-1/2 md:-translate-y-1/2 md:rounded-xl md:p-6'
            }
          >
            <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-border md:hidden" aria-hidden />
            <div className="mb-5 flex items-center justify-between">
              <Dialog.Title className="text-xl font-bold">Add New Issue</Dialog.Title>
              <Dialog.Close
                className="grid size-8 place-items-center rounded-full text-muted hover:bg-surface-muted"
                aria-label="Close"
              >
                <X className="size-5" />
              </Dialog.Close>
            </div>
            <IssueForm
              onCancel={() => setOpen(false)}
              onCreated={(issue) => {
                setOpen(false)
                navigate(`/issues/${issue.id}`)
              }}
            />
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </AddIssueContext.Provider>
  )
}

export function useAddIssue() {
  const open = useContext(AddIssueContext)
  if (!open) throw new Error('useAddIssue must be used inside AddIssueProvider')
  return open
}
