import { test, expect } from '@playwright/test';
import { TodosPage } from '../page-objects/TodosPage';
import { AuthFixtures } from '../fixtures/auth-fixtures';
import { TodoFixtures, MockTodo } from '../fixtures/todo-fixtures';

test.describe('TODO Filtering and Search', () => {
  const REAL_TOKEN = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiJ1c2VyLTEyMyIsImVtYWlsIjoidGVzdEBleGFtcGxlLmNvbSIsImlhdCI6MTYwMDAwMDAwMCwiZXhwIjo5OTk5OTk5OTk5fQ.T8yCHlxYwjTSlYKS3xRE7tQCHN_TmuLhcCaG5_RVSRc';

  test.beforeEach(async ({ page }) => {
    // Navigate first to ensure localStorage is accessible
    await page.goto('/');
    // Setup authenticated state with real JWT
    await AuthFixtures.setAuthToken(page, REAL_TOKEN);
  });

  test('User filters todos by completion status - All', async ({ page }) => {
    const todosPage = new TodosPage(page);

    const todos: MockTodo[] = [
      TodoFixtures.createMockTodo('todo-1', 'Todo 1', null, false),
      TodoFixtures.createMockTodo('todo-2', 'Todo 2', null, true),
      TodoFixtures.createMockTodo('todo-3', 'Todo 3', null, false),
    ];

    await TodoFixtures.mockGetTodos(page, todos);
    await todosPage.navigate();
    await todosPage.selectFilter('All');

    expect(await todosPage.getTodoCount()).toBe(3);
  });

  test('User filters todos by completion status - Completed', async ({ page }) => {
    const todosPage = new TodosPage(page);

    const allTodos: MockTodo[] = [
      TodoFixtures.createMockTodo('todo-1', 'Todo 1', null, false),
      TodoFixtures.createMockTodo('todo-2', 'Todo 2', null, true),
      TodoFixtures.createMockTodo('todo-3', 'Todo 3', null, false),
    ];

    const completedTodos = allTodos.filter(t => t.completed);

    await TodoFixtures.mockGetTodos(page, allTodos);
    await TodoFixtures.mockGetTodosWithFilter(page, allTodos, true);

    await todosPage.navigate();
    await todosPage.selectFilter('Completed');

    expect(await todosPage.getTodoCount()).toBe(1);
    expect(await todosPage.hasTodo('Todo 2')).toBe(true);
  });

  test('User filters todos by completion status - Incomplete', async ({ page }) => {
    const todosPage = new TodosPage(page);

    const allTodos: MockTodo[] = [
      TodoFixtures.createMockTodo('todo-1', 'Todo 1', null, false),
      TodoFixtures.createMockTodo('todo-2', 'Todo 2', null, true),
      TodoFixtures.createMockTodo('todo-3', 'Todo 3', null, false),
    ];

    await TodoFixtures.mockGetTodos(page, allTodos);
    await TodoFixtures.mockGetTodosWithFilter(page, allTodos, false);

    await todosPage.navigate();
    await todosPage.selectFilter('Incomplete');

    expect(await todosPage.getTodoCount()).toBe(2);
    expect(await todosPage.hasTodo('Todo 1')).toBe(true);
    expect(await todosPage.hasTodo('Todo 3')).toBe(true);
  });

  test('User searches todos by title', async ({ page }) => {
    const todosPage = new TodosPage(page);

    const todos: MockTodo[] = [
      TodoFixtures.createMockTodo('todo-1', 'Buy groceries'),
      TodoFixtures.createMockTodo('todo-2', 'Buy new laptop'),
      TodoFixtures.createMockTodo('todo-3', 'Call dentist'),
    ];

    await TodoFixtures.mockGetTodos(page, todos);
    await TodoFixtures.mockGetTodosWithFilter(page, todos, undefined, 'buy');

    await todosPage.navigate();
    await todosPage.enterSearchTerm('buy');

    expect(await todosPage.getTodoCount()).toBe(2);
    expect(await todosPage.hasTodo('Buy groceries')).toBe(true);
    expect(await todosPage.hasTodo('Buy new laptop')).toBe(true);
    expect(await todosPage.hasTodo('Call dentist')).toBe(false);
  });

  test('User searches todos with no results', async ({ page }) => {
    const todosPage = new TodosPage(page);

    const todos: MockTodo[] = [
      TodoFixtures.createMockTodo('todo-1', 'Buy groceries'),
      TodoFixtures.createMockTodo('todo-2', 'Call dentist'),
    ];

    await TodoFixtures.mockGetTodos(page, todos);
    await TodoFixtures.mockGetTodosWithFilter(page, todos, undefined, 'nonexistent');

    await todosPage.navigate();
    await todosPage.enterSearchTerm('nonexistent');

    expect(await todosPage.getTodoCount()).toBe(0);
    expect(await todosPage.hasNoTodosFoundMessage()).toBe(true);
  });

  test('User clears search filter', async ({ page }) => {
    const todosPage = new TodosPage(page);

    const todos: MockTodo[] = [
      TodoFixtures.createMockTodo('todo-1', 'Buy groceries'),
      TodoFixtures.createMockTodo('todo-2', 'Call dentist'),
    ];

    // Mock with dynamic filtering based on search param
    await page.route('**/api/todos**', async (route) => {
      const url = route.request().url();
      const searchParam = new URL(url).searchParams.get('search');

      let filteredTodos = [...todos];
      if (searchParam) {
        filteredTodos = todos.filter(t =>
          t.title.toLowerCase().includes(searchParam.toLowerCase())
        );
      }

      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ todos: filteredTodos }),
      });
    });

    await todosPage.navigate();
    await todosPage.enterSearchTerm('buy');
    expect(await todosPage.getTodoCount()).toBe(1);

    await todosPage.clearSearch();
    expect(await todosPage.getTodoCount()).toBe(2);
  });

  test('User combines filter and search', async ({ page }) => {
    const todosPage = new TodosPage(page);

    const todos: MockTodo[] = [
      TodoFixtures.createMockTodo('todo-1', 'Buy groceries', null, false),
      TodoFixtures.createMockTodo('todo-2', 'Buy laptop', null, true),
      TodoFixtures.createMockTodo('todo-3', 'Call dentist', null, false),
    ];

    await TodoFixtures.mockGetTodos(page, todos);
    await TodoFixtures.mockGetTodosWithFilter(page, todos, true, 'buy');

    await todosPage.navigate();
    await todosPage.enterSearchTerm('buy');
    await todosPage.selectFilter('Completed');

    expect(await todosPage.getTodoCount()).toBe(1);
    expect(await todosPage.hasTodo('Buy laptop')).toBe(true);
  });
});

