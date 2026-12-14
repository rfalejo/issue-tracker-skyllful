import { devices, expect, test, type Page } from '@playwright/test'
import path from 'node:path'

/**
 * Captures live screenshots of the running app into docs/screenshots.
 * Run against a freshly seeded database: `docker compose down -v`, then `docker compose up -d --build --wait`.
 */
const dir = path.resolve(import.meta.dirname, '../../docs/screenshots')
const { defaultBrowserType: _ignored, ...iPhone } = devices['iPhone 13']
const desktop = { viewport: { width: 1440, height: 900 } }
const mobile = { ...iPhone, deviceScaleFactor: 2 }

test.describe.configure({ mode: 'serial' })

async function shot(page: Page, name: string) {
  await page.evaluate(() => document.fonts.ready)
  await page.screenshot({ path: path.join(dir, `${name}.png`) })
}

/** The app scrolls inside <main>, so a whole-page capture means growing the viewport to fit it. */
async function fitViewportToContent(page: Page) {
  const { width, height } = await page
    .getByRole('main')
    .evaluate((main) => ({ width: window.innerWidth, height: main.scrollHeight }))
  await page.setViewportSize({ width, height })
  await page.waitForTimeout(300) // let the charts re-measure
}

async function openAnalytics(page: Page) {
  await page.goto('/analytics')
  await expect(page.getByRole('img', { name: /Ticket volume chart/ })).toBeVisible()
}

async function openFirstOpenIssue(page: Page) {
  await page.getByRole('link', { name: 'SAP Asset Management Sync Error' }).first().click()
  await expect(page.getByRole('heading', { name: /SAP Asset Management Sync Error/ })).toBeVisible()
}

for (const theme of ['light', 'dark'] as const) {
  test.describe(`${theme} theme`, () => {
    test(`desktop (${theme})`, async ({ browser, baseURL }) => {
      const page = await browser.newPage({ ...desktop, baseURL, colorScheme: theme })
      await page.goto('/issues')
      await expect(page.getByRole('link', { name: 'SAP Asset Management Sync Error' }).first()).toBeVisible()
      await shot(page, `desktop-issues-${theme}`)

      await openFirstOpenIssue(page)
      await shot(page, `desktop-issue-detail-${theme}`)

      await page.getByRole('button', { name: 'Add New Issue' }).click()
      const dialog = page.getByRole('dialog', { name: 'Add New Issue' })
      await dialog.getByLabel('Issue Title').fill('Server connection timeout in room 4B')
      await dialog.getByLabel('Category').selectOption({ label: 'SAP Asset Management' })
      await dialog
        .getByLabel('Description')
        .fill('Technician reports failed handshake with main server cluster during synchronization.')
      await dialog.getByText('High', { exact: true }).click()
      await shot(page, `desktop-add-issue-${theme}`)

      await openAnalytics(page)
      await fitViewportToContent(page)
      await shot(page, `desktop-analytics-${theme}`)
      await page.close()
    })

    test(`mobile (${theme})`, async ({ browser, baseURL }) => {
      const page = await browser.newPage({ ...mobile, baseURL, colorScheme: theme })
      await page.goto('/issues')
      await expect(page.getByRole('link', { name: 'SAP Asset Management Sync Error' }).first()).toBeVisible()
      await shot(page, `mobile-issues-${theme}`)

      await openFirstOpenIssue(page)
      await shot(page, `mobile-issue-detail-${theme}`)

      await page.getByRole('button', { name: 'Add issue' }).click()
      await page
        .getByRole('dialog', { name: 'Add New Issue' })
        .getByLabel('Issue Title')
        .fill('Server timeout in Room 4B')
      await shot(page, `mobile-add-issue-${theme}`)

      await openAnalytics(page)
      await fitViewportToContent(page)
      await shot(page, `mobile-analytics-${theme}`)
      await page.close()
    })
  })
}

test('resolve flow (desktop and mobile)', async ({ browser, baseURL }) => {
  const page = await browser.newPage({ ...desktop, baseURL, colorScheme: 'light' })
  await page.goto('/issues?status=open')
  await page
    .getByRole('button', { name: /Mark issue #\d+ as resolved/ })
    .nth(1)
    .click()
  await expect(page.getByRole('status').filter({ hasText: 'marked as resolved' })).toBeVisible()
  await page.waitForTimeout(400)
  await shot(page, 'desktop-resolved-toast-light')
  await page.close()

  const phone = await browser.newPage({ ...mobile, baseURL, colorScheme: 'light' })
  await phone.goto('/issues')
  await expect(phone.getByRole('button', { name: /Mark issue #\d+ as resolved/ }).first()).toBeVisible()
  await phone
    .getByRole('button', { name: /Mark issue #\d+ as resolved/ })
    .first()
    .click()
  await expect(phone.getByRole('status').filter({ hasText: 'marked as resolved' })).toBeVisible()
  await phone.waitForTimeout(400)
  await shot(phone, 'mobile-resolved-toast-light')
  await phone.close()
})
