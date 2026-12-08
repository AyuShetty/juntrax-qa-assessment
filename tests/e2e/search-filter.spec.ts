import { expect, test } from '@playwright/test'
import { DashboardPage } from '../pages/DashboardPage'
import { LoginPage } from '../pages/LoginPage'

const seedTitle = 'Finalize sprint discovery brief'

test.beforeEach(async ({ page }) => {
  const loginPage = new LoginPage(page)
  await loginPage.goto()
  await loginPage.loginWithDemoAccount()
  await new DashboardPage(page).resetDemoData()
})

test('keyword search finds a task and Clear Filters restores all tasks', async ({ page }) => {
  const dashboard = new DashboardPage(page)

  await test.step('Search using exact-case task text', async () => {
    await dashboard.search('Finalize')
    await expect(dashboard.taskTitle(seedTitle)).toBeVisible()
  })

  await test.step('Clear all filters and restore the seeded list', async () => {
    await dashboard.clearFiltersButton.click()
    await expect(dashboard.visibleTasks).toHaveCount(5)
  })
})

test('non-matching search displays the empty state', async ({ page }) => {
  const dashboard = new DashboardPage(page)

  await test.step('Search for text that is not present', async () => {
    await dashboard.search('no-task-matches-this-query')
    await expect(dashboard.emptyState).toBeVisible()
    await expect(dashboard.visibleTasks).toHaveCount(0)
  })
})

test('status and priority filters are applied together', async ({ page }) => {
  const dashboard = new DashboardPage(page)

  await test.step('Show pending high-priority tasks only', async () => {
    await dashboard.statusFilter.selectOption('pending')
    await dashboard.priorityFilter.selectOption('High')
    await expect(dashboard.visibleTasks).toHaveCount(2)
    await expect(dashboard.taskTitle(seedTitle)).toBeVisible()
  })
})

test('BUG-003: uppercase search should still find a differently cased title', async ({ page }) => {
  test.fail(true, 'BUG-003 intentionally uses case-sensitive search')
  const dashboard = new DashboardPage(page)

  await test.step('Search for the seeded title using uppercase text', async () => {
    await dashboard.search('FINALIZE')
    await expect(dashboard.taskTitle(seedTitle)).toBeVisible()
  })
})
