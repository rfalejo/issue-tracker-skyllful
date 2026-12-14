import { Toast as RadixToast } from 'radix-ui'
import { CircleAlert, CircleCheck } from 'lucide-react'
import { useCallback, useState, type ReactNode } from 'react'
import { cn } from '../../lib/cn'
import { ToastContext, type ToastInput } from './useToast'

type ToastItem = ToastInput & { id: number }

let nextId = 1

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([])

  const show = useCallback((toast: ToastInput) => {
    setToasts((current) => [...current, { ...toast, id: nextId++ }])
  }, [])

  const remove = (id: number) => setToasts((current) => current.filter((t) => t.id !== id))

  return (
    <RadixToast.Provider duration={4000} swipeDirection="up">
      <ToastContext.Provider value={show}>{children}</ToastContext.Provider>

      {toasts.map((toast) => {
        const error = toast.variant === 'error'
        const Icon = error ? CircleAlert : CircleCheck
        return (
          <RadixToast.Root
            key={toast.id}
            onOpenChange={(open) => !open && remove(toast.id)}
            className={cn(
              'flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium shadow-lg',
              'data-[state=open]:animate-[toast-in_150ms_ease-out]',
              error ? 'bg-danger text-white' : 'bg-success-strong text-white',
            )}
          >
            <Icon className="size-5 shrink-0" aria-hidden />
            <RadixToast.Title className="flex-1">{toast.title}</RadixToast.Title>
          </RadixToast.Root>
        )
      })}

      <RadixToast.Viewport className="fixed top-3 left-1/2 z-[100] flex w-[min(92vw,420px)] -translate-x-1/2 flex-col gap-2 outline-none" />
    </RadixToast.Provider>
  )
}
