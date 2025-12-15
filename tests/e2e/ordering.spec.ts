import { test, expect } from '@playwright/test';
import { TodosPage } from '../page-objects/TodosPage';
import { AuthFixtures } from '../fixtures/auth-fixtures';
import { TodoFixtures, MockTodo } from '../fixtures/todo-fixtures';

test.describe('TODO Ordering', () => {
  test.beforeEach(async ({ page }) => {
    // Setup authenticated state
    await AuthFixtures.setAuthToken(page, 'mock-jwt-token-123');
  });

  test('User views todos in correct order', async ({ page }) => {
    const todosPage = new TodosPage(page);

    const todos: MockTodo[] = [
      TodoFixtures.createMockTodo('todo-1', 'Todo 1', null, false, 0),
      TodoFixtures.createMockTodo('todo-2', 'Todo 2', null, false, 1),
      TodoFixtures.createMockTodo('todo-3', 'Todo 3', null, false, 2),
    ];

    await TodoFixtures.mockGetTodos(page, todos);
    await todosPage.navigate();

    const orderedTitles = await todosPage.getTodosInOrder();
    expect(orderedTitles).toEqual(['Todo 1', 'Todo 2', 'Todo 3']);
  });

  test('User reorders todos with drag and drop', async ({ page }) => {
    const todosPage = new TodosPage(page);

    const todos: MockTodo[] = [
      TodoFixtures.createMockTodo('todo-1', 'Todo 1', null, false, 0),
      TodoFixtures.createMockTodo('todo-2', 'Todo 2', null, false, 1),
      TodoFixtures.createMockTodo('todo-3', 'Todo 3', null, false, 2),
    ];

    await TodoFixtures.mockGetTodos(page, todos);

    // Mock the updated order after drag and drop
    const updatedTodo3 = { ...todos[2], order: 0 };
    await TodoFixtures.mockUpdateTodo(page, 'todo-3', updatedTodo3);

    await todosPage.navigate();
    await todosPage.dragTodo('Todo 3', 0);

    const orderedTitles = await todosPage.getTodosInOrder();
    expect(orderedTitles).toEqual(['Todo 3', 'Todo 1', 'Todo 2']);
  });

  test('User reorders todos by dragging to middle position', async ({ page }) => {
    const todosPage = new TodosPage(page);

    const todos: MockTodo[] = [
      TodoFixtures.createMockTodo('todo-1', 'Todo 1', null, false, 0),
      TodoFixtures.createMockTodo('todo-2', 'Todo 2', null, false, 1),
      TodoFixtures.createMockTodo('todo-3', 'Todo 3', null, false, 2),
    ];

    await TodoFixtures.mockGetTodos(page, todos);

    // Mock the updated order after drag and drop
    const updatedTodo1 = { ...todos[0], order: 1 };
    await TodoFixtures.mockUpdateTodo(page, 'todo-1', updatedTodo1);

    await todosPage.navigate();
    await todosPage.dragTodo('Todo 1', 1);

    const orderedTitles = await todosPage.getTodosInOrder();
    expect(orderedTitles).toEqual(['Todo 2', 'Todo 1', 'Todo 3']);
  });

  test('New todos are added at the end of the list', async ({ page }) => {
    const todosPage = new TodosPage(page);

    const existingTodos: MockTodo[] = [
      TodoFixtures.createMockTodo('todo-1', 'Todo 1', null, false, 0),
      TodoFixtures.createMockTodo('todo-2', 'Todo 2', null, false, 1),
    ];

    const newTodo = TodoFixtures.createMockTodo('todo-3', 'Todo 3', null, false, 2);

    await TodoFixtures.mockGetTodos(page, existingTodos);
    await TodoFixtures.mockCreateTodo(page, newTodo);

    await todosPage.navigate();
    await todosPage.addTodo('Todo 3');

    const orderedTitles = await todosPage.getTodosInOrder();
    expect(orderedTitles).toEqual(['Todo 1', 'Todo 2', 'Todo 3']);
  });

  test('Deleting a todo maintains order of remaining todos', async ({ page }) => {
    const todosPage = new TodosPage(page);

    const todos: MockTodo[] = [
      TodoFixtures.createMockTodo('todo-1', 'Todo 1', null, false, 0),
      TodoFixtures.createMockTodo('todo-2', 'Todo 2', null, false, 1),
      TodoFixtures.createMockTodo('todo-3', 'Todo 3', null, false, 2),
    ];

    await TodoFixtures.mockGetTodos(page, todos);
    await TodoFixtures.mockDeleteTodo(page, 'todo-2');

    await todosPage.navigate();
    await todosPage.clickDeleteButton('Todo 2');

    const orderedTitles = await todosPage.getTodosInOrder();
    expect(orderedTitles).toEqual(['Todo 1', 'Todo 3']);
  });
});

