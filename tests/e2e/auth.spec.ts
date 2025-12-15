import { test, expect } from '@playwright/test';
import { LoginPage } from '../page-objects/LoginPage';
import { RegisterPage } from '../page-objects/RegisterPage';
import { TodosPage } from '../page-objects/TodosPage';
import { AuthFixtures } from '../fixtures/auth-fixtures';

test.describe('User Authentication', () => {
  test.beforeEach(async ({ page }) => {
    // Navigate to home page first to ensure localStorage is accessible
    await page.goto('/');
    // Clear auth state before each test
    await AuthFixtures.removeAuthToken(page);
  });

  test('User registers with valid credentials', async ({ page }) => {
    const registerPage = new RegisterPage(page);
    const todosPage = new TodosPage(page);

    await AuthFixtures.mockSuccessfulRegistration(page, 'user@example.com');

    await registerPage.navigate();
    await registerPage.enterEmail('user@example.com');
    await registerPage.enterPassword('password123');
    await registerPage.enterPasswordConfirmation('password123');
    await registerPage.clickRegisterButton();

    expect(await todosPage.isOnTodosPage()).toBe(true);
    expect(await todosPage.getWelcomeMessage()).toBeTruthy();
    expect(await todosPage.isAuthenticated()).toBe(true);
  });

  test('User cannot register with invalid email', async ({ page }) => {
    const registerPage = new RegisterPage(page);

    await AuthFixtures.mockRegistrationValidationError(page, 'Invalid email format');

    await registerPage.navigate();
    await registerPage.enterEmail('invalid-email');
    await registerPage.enterPassword('password123');
    await registerPage.enterPasswordConfirmation('password123');
    await registerPage.clickRegisterButton();

    expect(await registerPage.hasErrorMessage('Invalid email format')).toBe(true);
    expect(await registerPage.isOnRegisterPage()).toBe(true);
  });

  test('User cannot register with short password', async ({ page }) => {
    const registerPage = new RegisterPage(page);

    await AuthFixtures.mockRegistrationValidationError(page, 'Password must be at least 8 characters');

    await registerPage.navigate();
    await registerPage.enterEmail('user@example.com');
    await registerPage.enterPassword('short');
    await registerPage.enterPasswordConfirmation('short');
    await registerPage.clickRegisterButton();

    expect(await registerPage.hasErrorMessage('Password must be at least 8 characters')).toBe(true);
    expect(await registerPage.isOnRegisterPage()).toBe(true);
  });

  test('User cannot register with mismatched passwords', async ({ page }) => {
    const registerPage = new RegisterPage(page);

    await AuthFixtures.mockRegistrationValidationError(page, 'Passwords do not match');

    await registerPage.navigate();
    await registerPage.enterEmail('user@example.com');
    await registerPage.enterPassword('password123');
    await registerPage.enterPasswordConfirmation('different123');
    await registerPage.clickRegisterButton();

    expect(await registerPage.hasErrorMessage('Passwords do not match')).toBe(true);
    expect(await registerPage.isOnRegisterPage()).toBe(true);
  });

  test('User cannot register with existing email', async ({ page }) => {
    const registerPage = new RegisterPage(page);

    await AuthFixtures.mockRegistrationUserExists(page);

    await registerPage.navigate();
    await registerPage.enterEmail('existing@example.com');
    await registerPage.enterPassword('password123');
    await registerPage.enterPasswordConfirmation('password123');
    await registerPage.clickRegisterButton();

    expect(await registerPage.hasErrorMessage('User already exists')).toBe(true);
    expect(await registerPage.isOnRegisterPage()).toBe(true);
  });

  test('User logs in with valid credentials', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const todosPage = new TodosPage(page);

    await AuthFixtures.mockSuccessfulLogin(page, 'user@example.com');

    await loginPage.navigate();
    await loginPage.enterEmail('user@example.com');
    await loginPage.enterPassword('password123');
    await loginPage.clickLoginButton();

    expect(await todosPage.isOnTodosPage()).toBe(true);
    expect(await todosPage.isAuthenticated()).toBe(true);
  });

  test('User cannot login with invalid email', async ({ page }) => {
    const loginPage = new LoginPage(page);

    await AuthFixtures.mockLoginInvalidCredentials(page);

    await loginPage.navigate();
    await loginPage.enterEmail('wrong@example.com');
    await loginPage.enterPassword('password123');
    await loginPage.clickLoginButton();

    expect(await loginPage.hasErrorMessage('Invalid credentials')).toBe(true);
    expect(await loginPage.isOnLoginPage()).toBe(true);
  });

  test('User cannot login with invalid password', async ({ page }) => {
    const loginPage = new LoginPage(page);

    await AuthFixtures.mockLoginInvalidCredentials(page);

    await loginPage.navigate();
    await loginPage.enterEmail('user@example.com');
    await loginPage.enterPassword('wrongpassword');
    await loginPage.clickLoginButton();

    expect(await loginPage.hasErrorMessage('Invalid credentials')).toBe(true);
    expect(await loginPage.isOnLoginPage()).toBe(true);
  });

  test('User cannot access todos page without authentication', async ({ page }) => {
    const todosPage = new TodosPage(page);
    const loginPage = new LoginPage(page);

    await todosPage.navigate();

    expect(await loginPage.isOnLoginPage()).toBe(true);
  });

  test('User logs out successfully', async ({ page }) => {
    const todosPage = new TodosPage(page);
    const loginPage = new LoginPage(page);

    // Setup authenticated state with real JWT
    const realToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiJ1c2VyLTEyMyIsImVtYWlsIjoidGVzdEBleGFtcGxlLmNvbSIsImlhdCI6MTYwMDAwMDAwMCwiZXhwIjo5OTk5OTk5OTk5fQ.T8yCHlxYwjTSlYKS3xRE7tQCHN_TmuLhcCaG5_RVSRc';
    await AuthFixtures.setAuthToken(page, realToken);
    await AuthFixtures.mockSuccessfulLogout(page);

    // Mock GET /api/todos for the todos page
    await page.route('**/api/todos', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ todos: [] }),
      });
    });

    await todosPage.navigate();
    await page.waitForLoadState('networkidle');
    await todosPage.clickLogoutButton();

    expect(await loginPage.isOnLoginPage()).toBe(true);
    expect(await AuthFixtures.getAuthToken(page)).toBeNull();
  });

  test('User refreshes page while authenticated', async ({ page }) => {
    const todosPage = new TodosPage(page);

    // Setup authenticated state with real JWT
    const realToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiJ1c2VyLTEyMyIsImVtYWlsIjoidGVzdEBleGFtcGxlLmNvbSIsImlhdCI6MTYwMDAwMDAwMCwiZXhwIjo5OTk5OTk5OTk5fQ.T8yCHlxYwjTSlYKS3xRE7tQCHN_TmuLhcCaG5_RVSRc';
    await AuthFixtures.setAuthToken(page, realToken);

    // Mock GET /api/todos for the todos page
    await page.route('**/api/todos', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ todos: [] }),
      });
    });

    await todosPage.navigate();
    await todosPage.refresh();

    expect(await todosPage.isOnTodosPage()).toBe(true);
    expect(await todosPage.isAuthenticated()).toBe(true);
  });

  test('User opens application in new tab while authenticated', async ({ browser }) => {
    const realToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiJ1c2VyLTEyMyIsImVtYWlsIjoidGVzdEBleGFtcGxlLmNvbSIsImlhdCI6MTYwMDAwMDAwMCwiZXhwIjo5OTk5OTk5OTk5fQ.T8yCHlxYwjTSlYKS3xRE7tQCHN_TmuLhcCaG5_RVSRc';

    // Create first context and login
    const context1 = await browser.newContext();
    const page1 = await context1.newPage();
    await page1.goto('/');
    await AuthFixtures.setAuthToken(page1, realToken);

    // Mock todos for page1
    await page1.route('**/api/todos', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ todos: [] }),
      });
    });

    const todosPage1 = new TodosPage(page1);
    await todosPage1.navigate();

    // Create second context (new tab)
    const context2 = await browser.newContext();
    const page2 = await context2.newPage();
    await page2.goto('/');
    await AuthFixtures.setAuthToken(page2, realToken);

    // Mock todos for page2
    await page2.route('**/api/todos', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ todos: [] }),
      });
    });

    const todosPage2 = new TodosPage(page2);
    await todosPage2.navigate();

    expect(await todosPage2.isAuthenticated()).toBe(true);
    expect(await todosPage2.isOnTodosPage()).toBe(true);

    await context1.close();
    await context2.close();
  });

  test('Logged in user is redirected from login page to todos', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const todosPage = new TodosPage(page);

    // Set auth token to simulate logged in user (real JWT)
    const realToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiJ1c2VyLTEyMyIsImVtYWlsIjoidGVzdEBleGFtcGxlLmNvbSIsImlhdCI6MTYwMDAwMDAwMCwiZXhwIjo5OTk5OTk5OTk5fQ.T8yCHlxYwjTSlYKS3xRE7tQCHN_TmuLhcCaG5_RVSRc';
    await page.goto('/');
    await AuthFixtures.setAuthToken(page, realToken);

    // Try to access login page
    await loginPage.navigate();

    // Should be redirected to todos page
    await page.waitForURL('/todos', { timeout: 5000 });
    expect(await todosPage.isOnTodosPage()).toBe(true);
  });

  test('Logged in user is redirected from register page to todos', async ({ page }) => {
    const registerPage = new RegisterPage(page);
    const todosPage = new TodosPage(page);

    // Set auth token to simulate logged in user (real JWT)
    const realToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiJ1c2VyLTEyMyIsImVtYWlsIjoidGVzdEBleGFtcGxlLmNvbSIsImlhdCI6MTYwMDAwMDAwMCwiZXhwIjo5OTk5OTk5OTk5fQ.T8yCHlxYwjTSlYKS3xRE7tQCHN_TmuLhcCaG5_RVSRc';
    await page.goto('/');
    await AuthFixtures.setAuthToken(page, realToken);

    // Try to access register page
    await registerPage.navigate();

    // Should be redirected to todos page
    await page.waitForURL('/todos', { timeout: 5000 });
    expect(await todosPage.isOnTodosPage()).toBe(true);
  });

  test('Logged out user is redirected from todos page to login', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const todosPage = new TodosPage(page);

    // Ensure no auth token (logged out)
    await page.goto('/');
    await AuthFixtures.removeAuthToken(page);

    // Try to access todos page
    await todosPage.navigate();

    // Should be redirected to login page
    await page.waitForURL('/', { timeout: 5000 });
    expect(await loginPage.isOnLoginPage()).toBe(true);
  });
});

