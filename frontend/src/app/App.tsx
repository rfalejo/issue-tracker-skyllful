import { MutationCache, QueryCache, QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { ApiError } from '../api/client'
import { BrowserRouter, Link, Navigate, Route, Routes } from 'react-router'
import { ToastProvider } from '../components/ui/Toast'
import { AddIssueProvider } from '../features/issues/components/AddIssueDialog'
import { AccessGate } from '../features/access/AccessGate'
import { accessKeys } from '../features/access/useAccess'
import { AnalyticsPage } from '../features/analytics/pages/AnalyticsPage'
import { IssuesPage } from '../features/issues/pages/IssuesPage'
import { Layout } from './Layout'
import { ThemeProvider } from './theme'

/** A 401 means the access cookie is missing or expired: re-check the session, which shows the sign-in page. */
function onApiError(error: Error) {
  if (error instanceof ApiError && error.status === 401) {
    void queryClient.invalidateQueries({ queryKey: accessKeys.session })
  }
}

const queryClient = new QueryClient({
  queryCache: new QueryCache({ onError: onApiError }),
  mutationCache: new MutationCache({ onError: onApiError }),
  defaultOptions: {
    queries: { staleTime: 30_000, retry: 1 },
  },
})

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <AccessGate>
          <ToastProvider>
            <BrowserRouter>
              <AddIssueProvider>
                <Routes>
                  <Route element={<Layout />}>
                    <Route index element={<Navigate to="/issues" replace />} />
                    <Route path="issues" element={<IssuesPage />} />
                    <Route path="issues/:id" element={<IssuesPage />} />
                    <Route path="analytics" element={<AnalyticsPage />} />
                    <Route path="*" element={<NotFound />} />
                  </Route>
                </Routes>
              </AddIssueProvider>
            </BrowserRouter>
          </ToastProvider>
        </AccessGate>
      </ThemeProvider>
    </QueryClientProvider>
  )
}

function NotFound() {
  return (
    <div className="grid h-full place-items-center p-8 text-center">
      <div>
        <h1 className="text-2xl font-bold">Page not found</h1>
        <Link to="/issues" className="mt-3 inline-block font-semibold text-primary">
          Go to issues
        </Link>
      </div>
    </div>
  )
}
