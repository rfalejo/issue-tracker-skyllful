import { expect, test } from '@playwright/test'

// Analytics numbers are global and other tests add issues in parallel,
// so these tests check structure and behaviour, never exact counts.

test('opens analytics from the sidebar and filters through the URL', async ({ page }) => {
  await page.goto('/issues')
  await page.getByRole('link', { name: 'Analytics' }).click()

  await expect(page.getByRole('heading', { name: 'Analytics' })).toBeVisible()
  const summary = page.getByRole('region', { name: 'Summary' })
  for (const tile of ['Issues logged', 'Resolved', 'Resolution rate', 'Median time to resolve']) {
    await expect(summary.getByText(tile, { exact: true })).toBeVisible()
  }
  for (const chart of [
    'Ticket volume',
    'Resolution rate by category',
    'Issues by priority',
    'Time to resolve by priority',
  ]) {
    await expect(page.getByRole('region', { name: chart })).toBeVisible()
  }

  await page.getByRole('combobox', { name: 'Period' }).selectOption('7')
  await expect(page).toHaveURL(/days=7/)
  await expect(page.getByText('Issues created and resolved per day, last 7 days')).toBeVisible()
  await expect(summary).toContainText('vs previous 7 days')

  await page.getByRole('combobox', { name: 'Category' }).selectOption({ label: 'Network' })
  await expect(page).toHaveURL(/category=5/)
  const categories = page.getByRole('region', {
    name: 'Resolution rate by category',
  })
  await categories.getByText('View as table').click()
  await expect(categories.getByRole('rowheader')).toHaveText(['Network'])
})

test('reads the trend chart day by day with the keyboard', async ({ page }) => {
  await page.goto('/analytics?days=7')
  const volume = page.getByRole('region', { name: 'Ticket volume' })

  await volume.getByRole('img', { name: /Ticket volume chart/ }).focus()
  const readout = volume.getByRole('status') // the screen reader readout (an <output>)
  await expect(readout).toContainText('created')
  const lastDay = (await readout.textContent()) ?? ''

  await page.keyboard.press('ArrowLeft')
  await expect(readout).not.toHaveText(lastDay)
  await expect(readout).toContainText('resolved')

  // The table view lists the same seven days.
  await volume.getByText('View as table').click()
  await expect(volume.getByRole('rowheader')).toHaveCount(7)
})
