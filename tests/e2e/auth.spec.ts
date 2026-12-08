import { expect, test } from '@playwright/test'
import { DashboardPage } from '../pages/DashboardPage'
import { LoginPage } from '../pages/LoginPage'

test('unauthenticated dashboard access redirects to login', async ({ page }) => {
  await test.step('Open protected dashboard without a session', async () => {
    await page.goto('/dashboard')
    await expect(page).toHaveURL(/\/login$/)
  })
})

test('invalid login displays an authentication error', async ({ page }) => {
  const loginPage = new LoginPage(page)

  await test.step('Submit invalid credentials', async () => {
    await loginPage.goto()
    await loginPage.login('invalid@ayushetty.me', 'wrong-password')
    await expect(loginPage.errorMessage).toContainText(/incorrect/i)
  })
})

test('demo account can log in and log out', async ({ page }) => {
  const loginPage = new LoginPage(page)
  const dashboard = new DashboardPage(page)

  await test.step('Sign in using the one-click demo credentials', async () => {
    await loginPage.goto()
    await loginPage.loginWithDemoAccount()
    await expect(dashboard.totalCount).toHaveText('5')
    await expect(page.getByRole('link', { name: 'QA Showcase & Bug Reports' })).toBeVisible()
  })

  await test.step('Log out and return to the login page', async () => {
    await dashboard.logoutButton.click()
    await expect(page).toHaveURL(/\/login$/)
  })
})

test('registration enforces the eight-character password boundary', async ({ request }) => {
  const email = `qa-${Date.now()}@ayushetty.me`

  await test.step('Reject a password shorter than eight characters via the API', async () => {
    const response = await request.post('/api/auth/register', {
      data: { name: 'QA Boundary', email, password: 'short7' },
    })
    expect(response.status()).toBe(400)
  })

  await test.step('Accept a password at the eight-character boundary', async () => {
    const response = await request.post('/api/auth/register', {
      data: { name: 'QA Boundary', email, password: 'valid123' },
    })
    expect(response.status()).toBe(201)
    const result = (await response.json()) as { token: string }
    expect(result.token).toBeTruthy()
  })
})
