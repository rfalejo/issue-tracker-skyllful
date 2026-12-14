import { expect, type APIRequestContext, type Page } from '@playwright/test'

export type Issue = { id: number; title: string; status: string; priority: string }

export const uniqueTitle = (label: string) =>
  `${label} ${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`

/** Creates an issue through the API, so a test does not depend on seed data. */
export async function createIssue(
  request: APIRequestContext,
  title: string,
  priority = 'High',
  categoryId = 1,
): Promise<Issue> {
  const response = await request.post('/api/issues', { data: { title, priority, categoryId } })
  expect(response.status()).toBe(201)
  return response.json()
}

export function toast(page: Page, text: string) {
  return page.getByRole('status').filter({ hasText: text })
}
