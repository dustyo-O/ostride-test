import { Page } from '@playwright/test';

/**
 * Real JWT token for testing
 * Payload: { userId: 'user-123', email: 'test@example.com', iat: 1600000000, exp: 9999999999 }
 * This token won't expire and can be decoded by the app
 */
const REAL_TEST_TOKEN = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiJ1c2VyLTEyMyIsImVtYWlsIjoidGVzdEBleGFtcGxlLmNvbSIsImlhdCI6MTYwMDAwMDAwMCwiZXhwIjo5OTk5OTk5OTk5fQ.T8yCHlxYwjTSlYKS3xRE7tQCHN_TmuLhcCaG5_RVSRc';

/**
 * Mock authentication endpoints
 */
export class AuthFixtures {
  /**
   * Mock successful registration
   */
  static async mockSuccessfulRegistration(page: Page, email: string): Promise<void> {
    await page.route('**/api/auth/register', async (route) => {
      await route.fulfill({
        status: 201,
        contentType: 'application/json',
        body: JSON.stringify({
          user: {
            id: 'user-123',
            email: email,
          },
          token: REAL_TEST_TOKEN,
        }),
      });
    });
  }

  /**
   * Mock registration with existing user error
   */
  static async mockRegistrationUserExists(page: Page): Promise<void> {
    await page.route('**/api/auth/register', async (route) => {
      await route.fulfill({
        status: 409,
        contentType: 'application/json',
        body: JSON.stringify({
          error: 'User already exists',
        }),
      });
    });
  }

  /**
   * Mock registration with validation error
   */
  static async mockRegistrationValidationError(page: Page, message: string): Promise<void> {
    await page.route('**/api/auth/register', async (route) => {
      await route.fulfill({
        status: 400,
        contentType: 'application/json',
        body: JSON.stringify({
          error: message,
        }),
      });
    });
  }

  /**
   * Mock successful login
   */
  static async mockSuccessfulLogin(page: Page, email: string): Promise<void> {
    await page.route('**/api/auth/login', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          user: {
            id: 'user-123',
            email: email,
          },
          token: REAL_TEST_TOKEN,
        }),
      });
    });
  }

  /**
   * Mock login with invalid credentials
   */
  static async mockLoginInvalidCredentials(page: Page): Promise<void> {
    await page.route('**/api/auth/login', async (route) => {
      await route.fulfill({
        status: 401,
        contentType: 'application/json',
        body: JSON.stringify({
          error: 'Invalid credentials',
        }),
      });
    });
  }

  /**
   * Mock successful logout
   */
  static async mockSuccessfulLogout(page: Page): Promise<void> {
    await page.route('**/api/auth/logout', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          message: 'Logged out successfully',
        }),
      });
    });
  }

  /**
   * Mock server error
   */
  static async mockServerError(page: Page, endpoint: string): Promise<void> {
    await page.route(endpoint, async (route) => {
      await route.fulfill({
        status: 500,
        contentType: 'application/json',
        body: JSON.stringify({
          error: 'Server error. Please try again later.',
        }),
      });
    });
  }

  /**
   * Set authentication token in localStorage
   */
  static async setAuthToken(page: Page, token: string): Promise<void> {
    await page.evaluate((tokenValue) => {
      localStorage.setItem('auth_token', tokenValue);
    }, token);
  }

  /**
   * Remove authentication token from localStorage
   */
  static async removeAuthToken(page: Page): Promise<void> {
    await page.evaluate(() => {
      localStorage.removeItem('auth_token');
    });
  }

  /**
   * Get authentication token from localStorage
   */
  static async getAuthToken(page: Page): Promise<string | null> {
    return await page.evaluate(() => {
      return localStorage.getItem('auth_token');
    });
  }

  /**
   * Mock expired token error
   */
  static async mockExpiredToken(page: Page): Promise<void> {
    await page.route('**/api/todos**', async (route) => {
      await route.fulfill({
        status: 401,
        contentType: 'application/json',
        body: JSON.stringify({
          error: 'Session expired. Please login again.',
        }),
      });
    });
  }
}

