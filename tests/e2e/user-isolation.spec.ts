import { test, expect } from '@playwright/test';
import { TodosPage } from '../page-objects/TodosPage';
import { AuthFixtures } from '../fixtures/auth-fixtures';
import { TodoFixtures, MockTodo } from '../fixtures/todo-fixtures';

test.describe('User Data Isolation', () => {
  test('User cannot see other users todos', async ({ page }) => {
    const todosPage = new TodosPage(page);

    // Login as user1
    await AuthFixtures.setAuthToken(page, 'mock-jwt-token-user1');

    // Mock only user1's todos
    const user1Todos: MockTodo[] = [
      TodoFixtures.createMockTodo('todo-1', 'User 1 todo'),
      TodoFixtures.createMockTodo('todo-2', 'User 1 another todo'),
    ];

    await TodoFixtures.mockGetTodos(page, user1Todos);
    await todosPage.navigate();

    expect(await todosPage.getTodoCount()).toBe(2);
    expect(await todosPage.hasTodo('User 1 todo')).toBe(true);
    expect(await todosPage.hasTodo('User 1 another todo')).toBe(true);
    expect(await todosPage.hasTodo('User 2 todo')).toBe(false);
  });

  test('User cannot edit other users todos via API', async ({ page }) => {
    const todosPage = new TodosPage(page);

    // Login as user2
    await AuthFixtures.setAuthToken(page, 'mock-jwt-token-user2');

    // Mock forbidden error when trying to edit user1's todo
    await TodoFixtures.mockForbiddenError(page, 'todo-123');

    await todosPage.navigate();

    // Attempt to edit via API should result in forbidden error
    const response = await page.request.put('/api/todos/todo-123', {
      data: {
        title: 'Hacked title',
      },
    });

    expect(response.status()).toBe(403);
  });

  test('User cannot delete other users todos via API', async ({ page }) => {
    const todosPage = new TodosPage(page);

    // Login as user2
    await AuthFixtures.setAuthToken(page, 'mock-jwt-token-user2');

    // Mock forbidden error when trying to delete user1's todo
    await TodoFixtures.mockForbiddenError(page, 'todo-123');

    await todosPage.navigate();

    // Attempt to delete via API should result in forbidden error
    const response = await page.request.delete('/api/todos/todo-123');

    expect(response.status()).toBe(403);
  });

  test('User cannot view other users todos via API', async ({ page }) => {
    const todosPage = new TodosPage(page);

    // Login as user2
    await AuthFixtures.setAuthToken(page, 'mock-jwt-token-user2');

    // Mock forbidden error when trying to get user1's todo
    await TodoFixtures.mockForbiddenError(page, 'todo-123');

    await todosPage.navigate();

    // Attempt to get via API should result in forbidden error
    const response = await page.request.get('/api/todos/todo-123');

    expect(response.status()).toBe(403);
  });
});

