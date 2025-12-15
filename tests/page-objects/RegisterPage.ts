import { Page } from '@playwright/test';
import { BasePage } from './BasePage';

/**
 * Page Object for Registration page
 */
export class RegisterPage extends BasePage {
  constructor(page: Page) {
    super(page);
  }

  /**
   * Navigate to registration page
   */
  async navigate(): Promise<void> {
    await this.page.goto('/register');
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
    // Material UI adds * via CSS for required fields
    // We need to be specific to avoid matching "Confirm Password"
    await this.page.getByLabel('Password *', { exact: true }).fill(password);
  }

  /**
   * Enter password confirmation
   */
  async enterPasswordConfirmation(password: string): Promise<void> {
    await this.page.getByLabel('Confirm Password *').fill(password);
  }

  /**
   * Click the register button
   */
  async clickRegisterButton(): Promise<void> {
    await this.page.getByTestId('register-button').click();
  }

  /**
   * Perform complete registration
   */
  async register(email: string, password: string, confirmPassword: string): Promise<void> {
    await this.enterEmail(email);
    await this.enterPassword(password);
    await this.enterPasswordConfirmation(confirmPassword);
    await this.clickRegisterButton();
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
   * Check if we are on the registration page
   */
  async isOnRegisterPage(): Promise<boolean> {
    await this.page.waitForURL('/register', { timeout: 5000 }).catch(() => {});
    return this.page.url().includes('/register');
  }

  /**
   * Click link to login page
   */
  async clickLoginLink(): Promise<void> {
    await this.page.getByTestId('login-link').click();
  }
}

