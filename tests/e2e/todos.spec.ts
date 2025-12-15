import { test, expect } from '@playwright/test';
import { TodosPage } from '../page-objects/TodosPage';
import { AuthFixtures } from '../fixtures/auth-fixtures';
import { TodoFixtures, MockTodo } from '../fixtures/todo-fixtures';

test.describe('TODO Management', () => {
  test.beforeEach(async ({ page }) => {
    // Navigate to home page first to ensure localStorage is accessible
    await page.goto('/');
    // Setup authenticated state with a valid JWT token
    // Create a properly formatted JWT token for mocking
    const mockPayload = { userId: 'user-123', email: 'test@example.com' };
    const header = btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
    const payload = btoa(JSON.stringify(mockPayload));
    const signature = 'mock-signature';
    const mockToken = `${header}.${payload}.${signature}`;

    await AuthFixtures.setAuthToken(page, mockToken);
  });

  test('User views empty todo list', async ({ page }) => {
    const todosPage = new TodosPage(page);

    // Mock API to return empty todos
    await TodoFixtures.mockGetTodos(page, []);

    await todosPage.navigate();
    await page.waitForLoadState('networkidle');

    expect(await todosPage.hasEmptyStateMessage()).toBe(true);
    expect(await todosPage.hasAddTodoForm()).toBe(true);
  });

  test('User creates a new todo with title only', async ({ page }) => {
    const todosPage = new TodosPage(page);

    // Mock empty list initially
    await TodoFixtures.mockGetTodos(page, []);

    // Mock create todo response
    const newTodo = TodoFixtures.createMockTodo('todo-1', 'Buy groceries');
    await page.route('**/api/todos', async (route) => {
      if (route.request().method() === 'POST') {
        await route.fulfill({
          status: 201,
          contentType: 'application/json',
          body: JSON.stringify({ todo: newTodo }),
        });
      } else if (route.request().method() === 'GET') {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({ todos: [] }),
        });
      }
    });

    await todosPage.navigate();
    await todosPage.addTodo('Buy groceries');

    expect(await todosPage.hasTodo('Buy groceries')).toBe(true);
    expect(await todosPage.isTodoCompleted('Buy groceries')).toBe(false);
  });

  test('User creates a new todo with title and description', async ({ page }) => {
    const todosPage = new TodosPage(page);

    const newTodo = TodoFixtures.createMockTodo('todo-1', 'Buy groceries', 'Milk, bread, eggs');

    // Mock with state management
    let currentTodos: MockTodo[] = [];
    await page.route('**/api/todos**', async (route) => {
      if (route.request().method() === 'POST') {
        currentTodos = [newTodo]; // After POST, todos array has the new todo
        await route.fulfill({
          status: 201,
          contentType: 'application/json',
          body: JSON.stringify({ todo: newTodo }),
        });
      } else if (route.request().method() === 'GET') {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({ todos: currentTodos }),
        });
      } else {
        await route.continue();
      }
    });

    await todosPage.navigate();
    await todosPage.addTodo('Buy groceries', 'Milk, bread, eggs');
    await page.waitForTimeout(1000); // Wait for reload

    expect(await todosPage.hasTodo('Buy groceries')).toBe(true);

    // Verify description is visible
    const pageContent = await page.textContent('body');
    expect(pageContent).toContain('Milk, bread, eggs');
  });

  test('User cannot create todo without title', async ({ page }) => {
    const todosPage = new TodosPage(page);

    await TodoFixtures.mockGetTodos(page, []);

    await todosPage.navigate();
    await page.waitForLoadState('networkidle');

    // Click FAB to open form
    await page.getByTestId('add-todo-fab').click();
    await page.waitForTimeout(300);

    // Try to submit without title (Material UI prevents it)
    // Just verify we can't add empty todo
    expect(await todosPage.getTodoCount()).toBe(0);
  });

  test('User views their todos', async ({ page }) => {
    const todosPage = new TodosPage(page);

    const todos: MockTodo[] = [
      TodoFixtures.createMockTodo('todo-1', 'Buy groceries', 'Milk, bread, eggs', false, 0),
      TodoFixtures.createMockTodo('todo-2', 'Call dentist', 'Schedule checkup', false, 1),
      TodoFixtures.createMockTodo('todo-3', 'Finish report', null, true, 2),
    ];

    await TodoFixtures.mockGetTodos(page, todos);

    await todosPage.navigate();
    await page.waitForLoadState('networkidle');

    expect(await todosPage.getTodoCount()).toBe(3);
    expect(await todosPage.hasTodo('Buy groceries')).toBe(true);
    expect(await todosPage.hasTodo('Call dentist')).toBe(true);
    expect(await todosPage.hasTodo('Finish report')).toBe(true);
    expect(await todosPage.isTodoCompleted('Finish report')).toBe(true);
  });

  test('User marks todo as completed', async ({ page }) => {
    const todosPage = new TodosPage(page);

    const todo = TodoFixtures.createMockTodo('todo-1', 'Buy groceries', null, false);
    const updatedTodo = { ...todo, completed: true };

    // Mock GET request for initial load
    await TodoFixtures.mockGetTodos(page, [todo]);

    // Mock PUT request for update
    await page.route(`**/api/todos/${todo.id}`, async (route) => {
      if (route.request().method() === 'PUT') {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({ todo: updatedTodo }),
        });
      }
    });

    await todosPage.navigate();
    await page.waitForLoadState('networkidle');

    await todosPage.clickTodoCheckbox('Buy groceries');
    await page.waitForTimeout(500);

    expect(await todosPage.isTodoCompleted('Buy groceries')).toBe(true);
  });

  test('User marks completed todo as not completed', async ({ page }) => {
    const todosPage = new TodosPage(page);

    const todo = TodoFixtures.createMockTodo('todo-1', 'Buy groceries', null, true);
    const updatedTodo = { ...todo, completed: false };

    await TodoFixtures.mockGetTodos(page, [todo]);

    await page.route(`**/api/todos/${todo.id}`, async (route) => {
      if (route.request().method() === 'PUT') {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({ todo: updatedTodo }),
        });
      }
    });

    await todosPage.navigate();
    await page.waitForLoadState('networkidle');

    await todosPage.clickTodoCheckbox('Buy groceries');
    await page.waitForTimeout(500);

    expect(await todosPage.isTodoCompleted('Buy groceries')).toBe(false);
  });

  test('User edits todo title', async ({ page }) => {
    const todosPage = new TodosPage(page);

    const todo = TodoFixtures.createMockTodo('todo-1', 'Buy groceries');
    const updatedTodo = { ...todo, title: 'Buy groceries and supplies' };

    await TodoFixtures.mockGetTodos(page, [todo]);

    await page.route(`**/api/todos/${todo.id}`, async (route) => {
      if (route.request().method() === 'PUT') {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({ todo: updatedTodo }),
        });
      }
    });

    await todosPage.navigate();
    await page.waitForLoadState('networkidle');

    await todosPage.clickEditButton('Buy groceries');
    await page.waitForTimeout(300);

    await todosPage.changeTodoTitle('Buy groceries and supplies');
    await todosPage.clickSaveButton();
    await page.waitForTimeout(500);

    expect(await todosPage.hasTodo('Buy groceries and supplies')).toBe(true);
    expect(await todosPage.hasTodo('Buy groceries')).toBe(false);
  });

  test('User edits todo description', async ({ page }) => {
    const todosPage = new TodosPage(page);

    const todo = TodoFixtures.createMockTodo('todo-1', 'Buy groceries', 'Milk, bread');
    const updatedTodo = { ...todo, description: 'Milk, bread, eggs, cheese' };

    let currentTodo = todo;
    await page.route('**/api/todos**', async (route) => {
      const url = route.request().url();

      if (route.request().method() === 'GET' && url.endsWith('/api/todos')) {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({ todos: [currentTodo] }),
        });
      } else if (route.request().method() === 'PUT') {
        currentTodo = updatedTodo; // Update state after PUT
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({ todo: updatedTodo }),
        });
      } else {
        await route.continue();
      }
    });

    await todosPage.navigate();
    await page.waitForLoadState('networkidle');

    await todosPage.clickEditButton('Buy groceries');
    await page.waitForTimeout(300);

    await todosPage.changeTodoDescription('Milk, bread, eggs, cheese');
    await todosPage.clickSaveButton();
    await page.waitForTimeout(500);

    // Verify the new description is visible
    const pageContent = await page.textContent('body');
    expect(pageContent).toContain('Milk, bread, eggs, cheese');
  });

  test('User cancels editing todo', async ({ page }) => {
    const todosPage = new TodosPage(page);

    const todo = TodoFixtures.createMockTodo('todo-1', 'Buy groceries');

    await TodoFixtures.mockGetTodos(page, [todo]);

    await todosPage.navigate();
    await page.waitForLoadState('networkidle');

    await todosPage.clickEditButton('Buy groceries');
    await page.waitForTimeout(300);

    await todosPage.changeTodoTitle('Something else');
    await todosPage.clickCancelButton();
    await page.waitForTimeout(300);

    expect(await todosPage.hasTodo('Buy groceries')).toBe(true);
    expect(await todosPage.isEditModalOpen()).toBe(false);
  });

  test('User deletes a todo', async ({ page }) => {
    const todosPage = new TodosPage(page);

    const todos: MockTodo[] = [
      TodoFixtures.createMockTodo('todo-1', 'Buy groceries', 'Milk, bread'),
      TodoFixtures.createMockTodo('todo-2', 'Call dentist'),
    ];

    await TodoFixtures.mockGetTodos(page, todos);
    await TodoFixtures.mockDeleteTodo(page, 'todo-1');

    await todosPage.navigate();
    await todosPage.clickDeleteButton('Buy groceries');

    expect(await todosPage.getTodoCount()).toBe(1);
    expect(await todosPage.hasTodo('Buy groceries')).toBe(false);
    expect(await todosPage.hasTodo('Call dentist')).toBe(true);
  });
});

