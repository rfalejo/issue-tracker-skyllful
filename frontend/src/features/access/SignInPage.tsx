import { useId, useState, type FormEvent } from 'react'
import { ApiError } from '../../api/client'
import { Logo } from '../../components/Logo'
import { Button } from '../../components/ui/Button'
import { inputClass } from '../../components/ui/inputClass'
import { cn } from '../../lib/cn'
import { useSignIn } from './useAccess'

export function SignInPage() {
  const id = useId()
  const [token, setToken] = useState('')
  const signIn = useSignIn()
  const error =
    signIn.error instanceof ApiError && signIn.error.status === 401
      ? 'That access token is not valid.'
      : signIn.error
        ? 'Could not sign in. Try again in a moment.'
        : null

  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (token.trim()) signIn.mutate(token.trim())
  }

  return (
    <main className="grid min-h-full place-items-center bg-bg p-4">
      <form onSubmit={submit} className="w-full max-w-sm rounded-xl border border-border bg-surface p-6 shadow-card">
        <Logo className="text-fg" subtitle />
        <h1 className="mt-6 text-xl font-bold">Sign in</h1>
        <p className="mt-1 text-sm text-muted">This demo is private. Enter the access token you were given.</p>

        <label htmlFor={`${id}-token`} className="mt-5 block text-sm font-medium">
          Access token
        </label>
        <input
          id={`${id}-token`}
          type="password"
          autoComplete="current-password"
          value={token}
          onChange={(e) => setToken(e.target.value)}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-error` : undefined}
          className={cn(inputClass, 'mt-1.5 h-11')}
        />
        {error && (
          <p id={`${id}-error`} role="alert" className="mt-1.5 text-xs font-medium text-danger">
            {error}
          </p>
        )}

        <Button type="submit" size="lg" className="mt-5 w-full" disabled={signIn.isPending || !token.trim()}>
          {signIn.isPending ? 'Signing in…' : 'Sign in'}
        </Button>
      </form>
    </main>
  )
}
