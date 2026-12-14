import type { ReactNode } from 'react'
import { useAccessSession } from './useAccess'
import { SignInPage } from './SignInPage'

/**
 * Shows the sign-in page when the hosted version asks for an access token and this browser has
 * not signed in. Locally no token is configured, so the app renders straight away.
 */
export function AccessGate({ children }: { children: ReactNode }) {
  const session = useAccessSession()
  if (session.isPending) return null
  // If the check itself fails (API down), let the pages show their own errors.
  if (session.data?.required && !session.data.signedIn) return <SignInPage />
  return children
}
