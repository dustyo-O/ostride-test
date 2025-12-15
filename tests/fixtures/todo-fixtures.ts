import { Page } from '@playwright/test';

export type MockTodo = {
  id: string;
  title: string;
  description: string | null;
  completed: boolean;
  order: number;
  userId: string;
  createdAt: string;
  updatedAt: string;
};

/**
 * Mock TODO endpoints
 */
export class TodoFixtures {
  /**
   * Mock get all todos
   */
  static async mockGetTodos(page: Page, todos: MockTodo[]): Promise<void> {
    await page.route('**/api/todos', async (route) => {
      const request = route.request();
      if (request.method() === 'GET') {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({ todos }),
        });
      } else {
        await route.continue();
      }
    });
  }

  /**
   * Mock get todos with filter
   */
  static async mockGetTodosWithFilter(
    page: Page,
    todos: MockTodo[],
    completed?: boolean,
    search?: string
  ): Promise<void> {
    await page.route('**/api/todos**', async (route) => {
      if (route.request().method() === 'GET') {
        let filteredTodos = [...todos];

        if (completed !== undefined) {
          filteredTodos = filteredTodos.filter(t => t.completed === completed);
        }

        if (search) {
          filteredTodos = filteredTodos.filter(t =>
            t.title.toLowerCase().includes(search.toLowerCase())
          );
        }

        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({ todos: filteredTodos }),
        });
      } else {
        await route.continue();
      }
    });
  }

  /**
   * Mock create todo
   */
  static async mockCreateTodo(page: Page, newTodo: MockTodo): Promise<void> {
    await page.route('**/api/todos', async (route) => {
      if (route.request().method() === 'POST') {
        await route.fulfill({
          status: 201,
          contentType: 'application/json',
          body: JSON.stringify({ todo: newTodo }),
        });
      } else {
        await route.continue();
      }
    });
  }

  /**
   * Mock update todo
   */
  static async mockUpdateTodo(page: Page, todoId: string, updatedTodo: MockTodo): Promise<void> {
    await page.route(`**/api/todos/${todoId}`, async (route) => {
      if (route.request().method() === 'PUT') {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({ todo: updatedTodo }),
        });
      } else {
        await route.continue();
      }
    });
  }

  /**
   * Mock delete todo
   */
  static async mockDeleteTodo(page: Page, todoId: string): Promise<void> {
    await page.route(`**/api/todos/${todoId}`, async (route) => {
      if (route.request().method() === 'DELETE') {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({ message: 'Todo deleted successfully' }),
        });
      } else {
        await route.continue();
      }
    });
  }

  /**
   * Mock forbidden error (trying to access other user's todo)
   */
  static async mockForbiddenError(page: Page, todoId: string): Promise<void> {
    await page.route(`**/api/todos/${todoId}`, async (route) => {
      await route.fulfill({
        status: 403,
        contentType: 'application/json',
        body: JSON.stringify({ error: 'Forbidden' }),
      });
    });
  }

  /**
   * Mock not found error
   */
  static async mockNotFoundError(page: Page, todoId: string): Promise<void> {
    await page.route(`**/api/todos/${todoId}`, async (route) => {
      await route.fulfill({
        status: 404,
        contentType: 'application/json',
        body: JSON.stringify({ error: 'Todo not found' }),
      });
    });
  }

  /**
   * Mock network error
   */
  static async mockNetworkError(page: Page, endpoint: string): Promise<void> {
    await page.route(endpoint, async (route) => {
      await route.abort('failed');
    });
  }

  /**
   * Mock validation error
   */
  static async mockValidationError(page: Page, message: string): Promise<void> {
    await page.route('**/api/todos', async (route) => {
      if (route.request().method() === 'POST') {
        await route.fulfill({
          status: 400,
          contentType: 'application/json',
          body: JSON.stringify({ error: message }),
        });
      } else {
        await route.continue();
      }
    });
  }

  /**
   * Create mock todo object
   */
  static createMockTodo(
    id: string,
    title: string,
    description: string | null = null,
    completed: boolean = false,
    order: number = 0
  ): MockTodo {
    return {
      id,
      title,
      description,
      completed,
      order,
      userId: 'user-123',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
  }
}

