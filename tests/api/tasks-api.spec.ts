import { expect, test, type APIRequestContext } from '@playwright/test'

const baseURL = process.env.BASE_URL || 'http://localhost:3000'
const demoCredentials = {
  email: 'demo@ayushetty.me',
  password: 'Demo@1234',
}

async function loginForToken(request: APIRequestContext) {
  const response = await request.post('/api/auth/login', { data: demoCredentials })
  expect(response.status()).toBe(200)
  const result = (await response.json()) as { token: string }
  return result.token
}

test('unauthenticated POST /api/tasks returns 401', async ({ playwright }) => {
  const anonymous = await playwright.request.newContext({ baseURL })

  try {
    await test.step('Submit a task without a cookie or bearer token', async () => {
      const response = await anonymous.post('/api/tasks', {
        data: { title: 'Unauthorized task', module: 'PSA Core', priority: 'Low' },
      })
      expect(response.status()).toBe(401)
    })
  } finally {
    await anonymous.dispose()
  }
})

test('authenticated task API supports create, update, and delete lifecycle', async ({
  playwright,
}) => {
  const api = await playwright.request.newContext({ baseURL })

  try {
    const token = await loginForToken(api)
    const headers = { Authorization: `Bearer ${token}` }

    await test.step('Reset the authenticated demo account data', async () => {
      const response = await api.post('/api/test/reset', { headers })
      expect(response.status()).toBe(200)
    })

    let taskId = ''
    await test.step('Create a task and receive 201', async () => {
      const response = await api.post('/api/tasks', {
        headers,
        data: { title: 'API lifecycle task', module: 'PSA Core', priority: 'High' },
      })
      expect(response.status()).toBe(201)
      const result = (await response.json()) as { task: { id: string } }
      taskId = result.task.id
    })

    await test.step('Update the task and receive 200', async () => {
      const response = await api.put(`/api/tasks/${taskId}`, {
        headers,
        data: { title: 'Updated API lifecycle task' },
      })
      expect(response.status()).toBe(200)
      const result = (await response.json()) as { task: { title: string } }
      expect(result.task.title).toBe('Updated API lifecycle task')
    })

    await test.step('Delete the task, then verify repeated deletion returns 404', async () => {
      const deleted = await api.delete(`/api/tasks/${taskId}`, { headers })
      expect(deleted.status()).toBe(200)
      const missing = await api.delete(`/api/tasks/${taskId}`, { headers })
      expect(missing.status()).toBe(404)
    })
  } finally {
    await api.dispose()
  }
})

test('BUG-001: unauthenticated GET /api/tasks should return 401', async ({
  playwright,
}) => {
  test.fail(true, 'BUG-001 intentionally permits anonymous task-list access')
  const setup = await playwright.request.newContext({ baseURL })
  const anonymous = await playwright.request.newContext({ baseURL })

  try {
    await test.step('Ensure default tasks exist using an authenticated reset', async () => {
      const token = await loginForToken(setup)
      const reset = await setup.post('/api/test/reset', {
        headers: { Authorization: `Bearer ${token}` },
      })
      expect(reset.status()).toBe(200)
    })

    await test.step('Request the task list without any credentials', async () => {
      const response = await anonymous.get('/api/tasks')
      expect(response.status()).toBe(401)
    })
  } finally {
    await setup.dispose()
    await anonymous.dispose()
  }
})
