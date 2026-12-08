import { expect, type Locator, type Page } from '@playwright/test'

export class DashboardPage {
  constructor(private readonly page: Page) {}

  readonly totalCount = this.page.getByTestId('stat-total')
  readonly pendingCount = this.page.getByTestId('stat-pending')
  readonly completedCount = this.page.getByTestId('stat-completed')
  readonly progressCount = this.page.getByTestId('stat-progress')
  readonly titleInput = this.page.getByTestId('task-title-input')
  readonly descriptionInput = this.page.getByTestId('task-desc-input')
  readonly moduleSelect = this.page.getByTestId('task-module-select')
  readonly prioritySelect = this.page.getByTestId('task-priority-select')
  readonly dueDateInput = this.page.getByTestId('task-duedate-input')
  readonly addButton = this.page.getByTestId('task-add-btn')
  readonly formError = this.page.getByTestId('task-form-error')
  readonly searchInput = this.page.getByTestId('search-input')
  readonly statusFilter = this.page.getByTestId('filter-status-select')
  readonly priorityFilter = this.page.getByTestId('filter-priority-select')
  readonly clearFiltersButton = this.page.getByTestId('clear-filters-btn')
  readonly emptyState = this.page.getByTestId('empty-state')
  readonly editTitleInput = this.page.getByTestId('edit-title-input')
  readonly editPrioritySelect = this.page.getByTestId('edit-priority-select')
  readonly editSaveButton = this.page.getByTestId('edit-save-btn')
  readonly confirmDeleteButton = this.page.getByTestId('confirm-delete-btn')
  readonly resetButton = this.page.getByTestId('reset-demo-btn')
  readonly logoutButton = this.page.getByTestId('logout-btn')

  get visibleTasks(): Locator {
    return this.page.locator('[data-testid^="task-item-"]')
  }

  taskTitle(title: string): Locator {
    return this.page.getByTestId(/^task-title-/).filter({ hasText: title })
  }

  taskItem(title: string): Locator {
    return this.page.getByTestId(/^task-item-/).filter({ hasText: title })
  }

  taskCheckbox(title: string): Locator {
    return this.taskItem(title).getByTestId(/^task-checkbox-/)
  }

  taskEditButton(title: string): Locator {
    return this.taskItem(title).getByTestId(/^task-edit-btn-/)
  }

  taskDeleteButton(title: string): Locator {
    return this.taskItem(title).getByTestId(/^task-delete-btn-/)
  }

  async createTask(options: {
    title: string
    description?: string
    module?: string
    priority?: string
    dueDate?: string
  }) {
    await this.titleInput.fill(options.title)
    if (options.description) await this.descriptionInput.fill(options.description)
    if (options.module) await this.moduleSelect.selectOption({ label: options.module })
    if (options.priority) await this.prioritySelect.selectOption(options.priority)
    if (options.dueDate) await this.dueDateInput.fill(options.dueDate)
    await this.addButton.click()
  }

  async resetDemoData() {
    const resetResponsePromise = this.page.waitForResponse((response) =>
      response.url().endsWith('/api/test/reset') &&
      response.request().method() === 'POST',
    )
    const refreshedTasksPromise = this.page.waitForResponse((response) => {
      const url = new URL(response.url())
      return url.pathname === '/api/tasks' && url.search === ''
    })
    await this.resetButton.click()
    const resetResponse = await resetResponsePromise
    expect(resetResponse.ok()).toBe(true)
    await expect(this.page.getByRole('status')).toContainText('Demo deliverables restored.')
    await refreshedTasksPromise
    await expect(this.totalCount).toHaveText('5')
    await expect(this.visibleTasks).toHaveCount(5)
  }

  async search(query: string) {
    const responsePromise = this.page.waitForResponse((response) => {
      const url = new URL(response.url())
      return url.pathname === '/api/tasks' && url.searchParams.get('search') === query
    })
    await this.searchInput.fill(query)
    const response = await responsePromise
    expect(response.ok()).toBe(true)
    await expect(this.searchInput).toHaveValue(query)
  }
}
