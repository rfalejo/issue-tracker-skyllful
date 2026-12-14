import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { BrowserRouter, Link, Navigate, Route, Routes } from 'react-router'
import { ToastProvider } from '../components/ui/Toast'
import { AddIssueProvider } from '../features/issues/components/AddIssueDialog'
import { AnalyticsPage } from '../features/analytics/pages/AnalyticsPage'
import { IssuesPage } from '../features/issues/pages/IssuesPage'
import { Layout } from './Layout'
import { ThemeProvider } from './theme'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { staleTime: 30_000, retry: 1 },
  },
})

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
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
