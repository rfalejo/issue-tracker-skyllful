import { expect, test } from '@playwright/test'
import { createIssue, toast, uniqueTitle } from './helpers'

test('lists issues and filters them through the URL', async ({ page, request }) => {
  const title = uniqueTitle('Filter check')
  await createIssue(request, title, 'Critical', 5)

  await page.goto('/issues')
  await expect(page.getByRole('heading', { name: 'Issues Dashboard' })).toBeVisible()
  await expect(page.getByRole('region', { name: 'Summary' })).toContainText('Resolution Rate')

  await page.getByRole('searchbox', { name: 'Search issues' }).fill(title)
  await expect(page).toHaveURL(/q=Filter\+check/)
  await expect(page.getByRole('row')).toHaveCount(2) // header + match

  await page.getByRole('combobox', { name: 'Filter by priority' }).selectOption('Low')
  await expect(page).toHaveURL(/priority=low/)
  await expect(page.getByText('No issues found')).toBeVisible()

  await page.getByRole('button', { name: 'Clear filters' }).first().click()
  await page.getByRole('button', { name: /^Resolved/ }).click()
  await expect(page).toHaveURL(/status=resolved/)
  await expect(page.getByRole('cell', { name: 'Open', exact: true })).toHaveCount(0)
})

test('adds an issue from the modal, after fixing validation errors', async ({ page }) => {
  const title = uniqueTitle('Server timeout in room 4B')

  await page.goto('/issues')
  await page.getByRole('button', { name: 'Add New Issue' }).click()
  const dialog = page.getByRole('dialog', { name: 'Add New Issue' })

  await dialog.getByRole('button', { name: 'Save Issue' }).click()
  await expect(dialog.getByText('Enter a title.')).toBeVisible()
  await expect(dialog.getByText('Choose a category.')).toBeVisible()

  await dialog.getByLabel('Issue Title').fill(title)
  await dialog.getByLabel('Category').selectOption({ label: 'Infrastructure' })
  await dialog.getByLabel('Description').fill('Handshake with the main cluster times out.')
  await dialog.getByText('Critical', { exact: true }).click()
  await dialog.getByRole('button', { name: 'Save Issue' }).click()

  await expect(dialog).toBeHidden()
  await expect(toast(page, /Issue #\d+ created/)).toBeVisible()
  const detail = page.getByRole('region', { name: title })
  await expect(detail).toContainText('Infrastructure')
  await expect(detail).toContainText('Handshake with the main cluster times out.')
  await expect(page.getByRole('list').getByRole('link', { name: title })).toBeVisible()
})

test('resolves an issue from the table', async ({ page, request }) => {
  const issue = await createIssue(request, uniqueTitle('Resolve from table'))

  await page.goto(`/issues?q=${encodeURIComponent(issue.title)}`)
  const row = page.getByRole('row', { name: new RegExp(issue.title) })
  await expect(row).toContainText('Open')

  await row.getByRole('button', { name: `Mark issue #${issue.id} as resolved` }).click()

  await expect(toast(page, `Issue #${issue.id} marked as resolved`)).toBeVisible()
  await expect(row).toContainText('Resolved')
  await expect(row.getByRole('button', { name: /Mark issue/ })).toHaveCount(0)

  // It no longer shows under the Open tab.
  await page.getByRole('button', { name: /^Open/ }).click()
  await expect(page).toHaveURL(/status=open/)
  await expect(page.getByText('No issues found')).toBeVisible()
})

test('remembers the chosen theme', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' })
  await page.goto('/issues')
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')

  const darkMode = page.getByRole('switch', { name: 'Dark mode' })
  await expect(darkMode).not.toBeChecked()
  await darkMode.click()
  await expect(darkMode).toBeChecked()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')

  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  await expect(darkMode).toBeChecked()
})
