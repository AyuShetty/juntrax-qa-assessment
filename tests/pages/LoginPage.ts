import type { Page } from '@playwright/test'

export class LoginPage {
  constructor(private readonly page: Page) {}

  readonly loginTab = this.page.getByTestId('auth-tab-login')
  readonly registerTab = this.page.getByTestId('auth-tab-register')
  readonly nameInput = this.page.getByTestId('auth-name-input')
  readonly emailInput = this.page.getByTestId('auth-email-input')
  readonly passwordInput = this.page.getByTestId('auth-password-input')
  readonly submitButton = this.page.getByTestId('auth-submit-btn')
  readonly demoFillButton = this.page.getByTestId('fill-demo-btn')
  readonly errorMessage = this.page.getByTestId('auth-error-msg')

  async goto() {
    await this.page.goto('/login')
  }

  async loginWithDemoAccount() {
    await this.demoFillButton.click()
    await this.submitButton.click()
  }

  async login(email: string, password: string) {
    await this.emailInput.fill(email)
    await this.passwordInput.fill(password)
    await this.submitButton.click()
  }

  async register(name: string, email: string, password: string) {
    await this.registerTab.click()
    await this.nameInput.fill(name)
    await this.emailInput.fill(email)
    await this.passwordInput.fill(password)
    await this.submitButton.click()
  }
}
