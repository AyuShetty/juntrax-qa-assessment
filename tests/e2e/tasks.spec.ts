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

test('create a high-priority task and update live KPI counters', async ({ page }) => {
  const dashboard = new DashboardPage(page)

  await test.step('Create a high-priority deliverable', async () => {
    await dashboard.createTask({
      title: 'QA release readiness review',
      description: 'Verify the release acceptance criteria.',
      module: 'PSA Core',
      priority: 'High',
      dueDate: '2026-12-20',
    })
    await expect(dashboard.taskTitle('QA release readiness review')).toBeVisible()
  })

  await test.step('Verify total, pending, and completed task counts', async () => {
    await expect(dashboard.totalCount).toHaveText('6')
    await expect(dashboard.pendingCount).toHaveText('4')
    await expect(dashboard.completedCount).toHaveText('2')
  })
})

test('edit a task and toggle its completion state', async ({ page }) => {
  const dashboard = new DashboardPage(page)

  await test.step('Edit the seeded discovery task', async () => {
    await dashboard.taskEditButton(seedTitle).click()
    await dashboard.editTitleInput.fill('Finalize updated discovery brief')
    await dashboard.editPrioritySelect.selectOption('Low')
    await dashboard.editSaveButton.click()
    await expect(dashboard.taskTitle('Finalize updated discovery brief')).toBeVisible()
  })

  await test.step('Complete the edited task and verify KPI updates', async () => {
    await dashboard.taskCheckbox('Finalize updated discovery brief').click()
    await expect(dashboard.taskCheckbox('Finalize updated discovery brief')).toBeChecked()
    await expect(dashboard.pendingCount).toHaveText('2')
    await expect(dashboard.completedCount).toHaveText('3')
  })
})

test('delete a task after confirmation', async ({ page }) => {
  const dashboard = new DashboardPage(page)

  await test.step('Open the task deletion confirmation', async () => {
    await dashboard.taskDeleteButton(seedTitle).click()
    await expect(page.getByRole('alertdialog')).toBeVisible()
  })

  await test.step('Confirm deletion and verify the task is removed', async () => {
    await dashboard.confirmDeleteButton.click()
    await expect(dashboard.taskTitle(seedTitle)).toHaveCount(0)
    await expect(dashboard.totalCount).toHaveText('4')
  })
})

test('BUG-002: whitespace-only task titles should be rejected', async ({ page }) => {
  test.fail(true, 'BUG-002 intentionally allows whitespace-only task titles')
  const dashboard = new DashboardPage(page)

  await test.step('Attempt to create a whitespace-only task', async () => {
    const responsePromise = page.waitForResponse(
      (response) =>
        response.url().endsWith('/api/tasks') &&
        response.request().method() === 'POST',
    )
    await dashboard.titleInput.fill('     ')
    await dashboard.addButton.click()
    const response = await responsePromise
    expect(response.status()).toBe(400)
  })
})
