import { Page } from '@playwright/test';
import { BasePage } from './BasePage';

/**
 * Page Object for Login page
 */
export class LoginPage extends BasePage {
  constructor(page: Page) {
    super(page);
  }

  /**
   * Navigate to login page
   */
  async navigate(): Promise<void> {
    await this.page.goto('/');
    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Enter email in the email field
   */
  async enterEmail(email: string): Promise<void> {
    // Material UI adds * via CSS, but getByLabel handles it
    await this.page.getByLabel('Email *').fill(email);
  }

  /**
   * Enter password in the password field
   */
  async enterPassword(password: string): Promise<void> {
    // Material UI adds * via CSS, but getByLabel handles it
    await this.page.getByLabel('Password *').fill(password);
  }

  /**
   * Click the login button
   */
  async clickLoginButton(): Promise<void> {
    await this.page.getByTestId('login-button').click();
  }

  /**
   * Perform complete login action
   */
  async login(email: string, password: string): Promise<void> {
    await this.enterEmail(email);
    await this.enterPassword(password);
    await this.clickLoginButton();
  }

  /**
   * Check if error message is displayed
   */
  async hasErrorMessage(message: string): Promise<boolean> {
    try {
      const errorElement = this.page.getByTestId('error-message');
      await errorElement.waitFor({ state: 'visible', timeout: 3000 });
      const text = await errorElement.textContent();
      return text?.includes(message) || false;
    } catch {
      return false;
    }
  }

  /**
   * Check if we are on the login page
   */
  async isOnLoginPage(): Promise<boolean> {
    await this.page.waitForURL('/', { timeout: 5000 }).catch(() => {});
    return this.page.url().endsWith('/');
  }

  /**
   * Get the link to registration page
   */
  async clickRegisterLink(): Promise<void> {
    await this.page.getByTestId('register-link').click();
  }
}

