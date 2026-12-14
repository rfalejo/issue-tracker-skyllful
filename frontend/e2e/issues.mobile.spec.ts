import { expect, test } from '@playwright/test'
import { createIssue, toast, uniqueTitle } from './helpers'

test('adds an issue from the bottom sheet', async ({ page }) => {
  const title = uniqueTitle('Scanner offline')

  await page.goto('/issues')
  await page.getByRole('button', { name: 'Add issue' }).click()
  const sheet = page.getByRole('dialog', { name: 'Add New Issue' })
  await sheet.getByLabel('Issue Title').fill(title)
  await sheet.getByLabel('Category').selectOption({ label: 'Network' })
  await sheet.getByText('Low', { exact: true }).click()
  await sheet.getByRole('button', { name: 'Save Issue' }).click()

  await expect(toast(page, /Issue #\d+ created/)).toBeVisible()
  await expect(page.getByRole('heading', { name: title })).toBeVisible()
  await page.getByRole('link', { name: 'Back to Issues' }).click()
  // Search for it: with more sample data a new Low issue may not be on the first page.
  await page.getByRole('searchbox', { name: 'Search issues' }).fill(title)
  await expect(page.getByRole('link', { name: title })).toBeVisible()
})

test('opens an issue and resolves it with the one-tap button', async ({ page, request }) => {
  const issue = await createIssue(request, uniqueTitle('Mobile resolve'), 'Medium', 3)

  await page.goto(`/issues?q=${encodeURIComponent(issue.title)}`)
  await page.getByRole('link', { name: issue.title }).click()
  await expect(page).toHaveURL(new RegExp(`/issues/${issue.id}`))

  await page.getByRole('button', { name: `Mark issue #${issue.id} as resolved` }).click()

  await expect(toast(page, `Issue #${issue.id} marked as resolved`)).toBeVisible()
  await expect(page.getByRole('region', { name: issue.title })).toContainText('Resolved')

  await page.getByRole('link', { name: 'Back to Issues' }).click()
  await expect(page.getByRole('listitem').filter({ hasText: issue.title })).toContainText('Resolved')
})

test('resolves from the card checkbox', async ({ page, request }) => {
  const issue = await createIssue(request, uniqueTitle('Card resolve'), 'Critical', 2)

  await page.goto(`/issues?q=${encodeURIComponent(issue.title)}`)
  await page.getByRole('button', { name: `Mark issue #${issue.id} as resolved` }).click()

  await expect(toast(page, `Issue #${issue.id} marked as resolved`)).toBeVisible()
  await expect(page.getByRole('listitem').filter({ hasText: issue.title }).getByLabel('Resolved')).toBeVisible()
})
