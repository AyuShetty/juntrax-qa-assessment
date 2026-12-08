import { expect, test } from '@playwright/test'

test('QA report summarizes defects and enlarges reproduction evidence', async ({ page }) => {
  await test.step('Open the QA showcase and review its four known defects', async () => {
    await page.goto('/')
    await expect(page.getByRole('link', { name: 'QA Showcase & Bug Reports' })).toBeVisible()
    await page.goto('/qa-report')
    await expect(page.getByRole('heading', { name: 'QA Showcase & Bug Reports' })).toBeVisible()
    for (const id of ['BUG-001', 'BUG-002', 'BUG-003', 'BUG-004']) {
      await expect(page.getByText(id, { exact: true })).toBeVisible()
    }
  })

  await test.step('Open and close the first defect screenshot', async () => {
    await page.getByRole('button', { name: 'Enlarge screenshot for BUG-001' }).click()
    const dialog = page.getByRole('dialog', { name: 'BUG-001 screenshot' })
    await expect(dialog).toBeVisible()
    const image = dialog.getByAltText('BUG-001 enlarged reproduction evidence')
    await expect(image).toBeVisible()
    await expect.poll(() => image.evaluate((element: HTMLImageElement) => element.naturalWidth)).toBeGreaterThan(0)
    await page.getByRole('button', { name: 'Close enlarged screenshot' }).click()
    await expect(dialog).toBeHidden()
  })
})
