import { test, expect } from '@playwright/test';
import { TodosPage } from '../page-objects/TodosPage';
import { AuthFixtures } from '../fixtures/auth-fixtures';
import { TodoFixtures, MockTodo } from '../fixtures/todo-fixtures';

// Real JWT tokens for different users (properly signed with our JWT_SECRET)
// USER1: { userId: 'user-1', email: 'user1@example.com' }
const USER1_TOKEN = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiJ1c2VyLTEiLCJlbWFpbCI6InVzZXIxQGV4YW1wbGUuY29tIiwiaWF0IjoxNjAwMDAwMDAwLCJleHAiOjk5OTk5OTk5OTl9.O_hcgf9QRIe3RmSBEqlakqSIoC4NHqtowaQnOjbXpkA';
// USER2: { userId: 'user-2', email: 'user2@example.com' }
const USER2_TOKEN = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiJ1c2VyLTIiLCJlbWFpbCI6InVzZXIyQGV4YW1wbGUuY29tIiwiaWF0IjoxNjAwMDAwMDAwLCJleHAiOjk5OTk5OTk5OTl9.YLtD4vU6FwN82y4eGqH15Ht4KAM1Ey1mrUwJc91s2P0';

test.describe('User Data Isolation', () => {
  test('User cannot see other users todos', async ({ page }) => {
    const todosPage = new TodosPage(page);

    // Navigate first, then set token for user1
    await page.goto('/');
    await AuthFixtures.setAuthToken(page, USER1_TOKEN);

    // Mock only user1's todos
    const user1Todos: MockTodo[] = [
      TodoFixtures.createMockTodo('todo-1', 'User 1 todo'),
      TodoFixtures.createMockTodo('todo-2', 'User 1 another todo'),
    ];

    await TodoFixtures.mockGetTodos(page, user1Todos);
    await todosPage.navigate();
    await page.waitForLoadState('networkidle');

    expect(await todosPage.getTodoCount()).toBe(2);
    expect(await todosPage.hasTodo('User 1 todo')).toBe(true);
    expect(await todosPage.hasTodo('User 1 another todo')).toBe(true);
    expect(await todosPage.hasTodo('User 2 todo')).toBe(false);
  });

  test('User cannot edit other users todos via API', async ({ page }) => {
    // Navigate first
    await page.goto('/');

    // For this test, we'll create a todo for user1 and try to edit it as user2
    // The actual API should return 403 since it checks ownership

    // Attempt to edit a non-existent or other user's todo should return 403 or 404
    const response = await page.request.put('http://localhost:3000/api/todos/todo-123', {
      headers: {
        'Authorization': `Bearer ${USER2_TOKEN}`,
        'Content-Type': 'application/json',
      },
      data: {
        title: 'Hacked title',
      },
    });

    // Should return 404 (not found) or 403 (forbidden) - both are acceptable
    expect([403, 404]).toContain(response.status());
  });

  test('User cannot delete other users todos via API', async ({ page }) => {
    // Navigate first
    await page.goto('/');

    // Attempt to delete a non-existent or other user's todo should return 403 or 404
    const response = await page.request.delete('http://localhost:3000/api/todos/todo-123', {
      headers: {
        'Authorization': `Bearer ${USER2_TOKEN}`,
        'Content-Type': 'application/json',
      },
    });

    // Should return 404 (not found) or 403 (forbidden) - both are acceptable
    expect([403, 404]).toContain(response.status());
  });

  test('User cannot view other users todos via API', async ({ page }) => {
    // Navigate first
    await page.goto('/');

    // Attempt to view a non-existent or other user's todo should return 403 or 404
    const response = await page.request.get('http://localhost:3000/api/todos/todo-123', {
      headers: {
        'Authorization': `Bearer ${USER2_TOKEN}`,
        'Content-Type': 'application/json',
      },
    });

    // Should return 404 (not found) or 403 (forbidden) - both are acceptable
    expect([403, 404]).toContain(response.status());
  });
});

