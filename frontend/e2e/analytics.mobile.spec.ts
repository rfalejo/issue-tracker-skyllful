import { expect, test } from '@playwright/test'

test('opens analytics from the bottom bar', async ({ page }) => {
  await page.goto('/issues')
  await page.getByRole('navigation').getByRole('link', { name: 'Analytics' }).click()

  await expect(page).toHaveURL(/\/analytics/)
  await expect(page.getByRole('link', { name: 'Analytics' })).toHaveAttribute('aria-current', 'page')
  await expect(page.getByRole('region', { name: 'Summary' }).getByText('Resolution rate')).toBeVisible()

  await page.getByRole('combobox', { name: 'Period' }).selectOption('90')
  await expect(page).toHaveURL(/days=90/)
  await expect(page.getByRole('region', { name: 'Time to resolve by priority' })).toContainText('Critical')
})
