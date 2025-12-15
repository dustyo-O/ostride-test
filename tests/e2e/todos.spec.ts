import { test, expect } from '@playwright/test';
import { TodosPage } from '../page-objects/TodosPage';
import { AuthFixtures } from '../fixtures/auth-fixtures';
import { TodoFixtures, MockTodo } from '../fixtures/todo-fixtures';

test.describe('TODO Management', () => {
  test.beforeEach(async ({ page }) => {
    // Setup authenticated state
    await AuthFixtures.setAuthToken(page, 'mock-jwt-token-123');
  });

  test('User views empty todo list', async ({ page }) => {
    const todosPage = new TodosPage(page);

    await TodoFixtures.mockGetTodos(page, []);
    await todosPage.navigate();

    expect(await todosPage.hasEmptyStateMessage()).toBe(true);
    expect(await todosPage.hasAddTodoForm()).toBe(true);
  });

  test('User creates a new todo with title only', async ({ page }) => {
    const todosPage = new TodosPage(page);

    const newTodo = TodoFixtures.createMockTodo('todo-1', 'Buy groceries');
    await TodoFixtures.mockGetTodos(page, []);
    await TodoFixtures.mockCreateTodo(page, newTodo);

    await todosPage.navigate();
    await todosPage.enterTodoTitle('Buy groceries');
    await todosPage.clickAddTodoButton();

    expect(await todosPage.hasTodo('Buy groceries')).toBe(true);
    expect(await todosPage.isTodoCompleted('Buy groceries')).toBe(false);
  });

  test('User creates a new todo with title and description', async ({ page }) => {
    const todosPage = new TodosPage(page);

    const newTodo = TodoFixtures.createMockTodo('todo-1', 'Buy groceries', 'Milk, bread, eggs');
    await TodoFixtures.mockGetTodos(page, []);
    await TodoFixtures.mockCreateTodo(page, newTodo);

    await todosPage.navigate();
    await todosPage.enterTodoTitle('Buy groceries');
    await todosPage.enterTodoDescription('Milk, bread, eggs');
    await todosPage.clickAddTodoButton();

    expect(await todosPage.hasTodo('Buy groceries')).toBe(true);
    const todo = await todosPage.getTodoByTitle('Buy groceries');
    expect(todo?.description).toBe('Milk, bread, eggs');
  });

  test('User cannot create todo without title', async ({ page }) => {
    const todosPage = new TodosPage(page);

    await TodoFixtures.mockGetTodos(page, []);
    await TodoFixtures.mockValidationError(page, 'Title is required');

    await todosPage.navigate();
    await todosPage.enterTodoTitle('');
    await todosPage.clickAddTodoButton();

    expect(await todosPage.hasValidationError('Title is required')).toBe(true);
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

    await TodoFixtures.mockGetTodos(page, [todo]);
    await TodoFixtures.mockUpdateTodo(page, 'todo-1', updatedTodo);

    await todosPage.navigate();
    await todosPage.clickTodoCheckbox('Buy groceries');

    expect(await todosPage.isTodoCompleted('Buy groceries')).toBe(true);
  });

  test('User marks completed todo as not completed', async ({ page }) => {
    const todosPage = new TodosPage(page);

    const todo = TodoFixtures.createMockTodo('todo-1', 'Buy groceries', null, true);
    const updatedTodo = { ...todo, completed: false };

    await TodoFixtures.mockGetTodos(page, [todo]);
    await TodoFixtures.mockUpdateTodo(page, 'todo-1', updatedTodo);

    await todosPage.navigate();
    await todosPage.clickTodoCheckbox('Buy groceries');

    expect(await todosPage.isTodoCompleted('Buy groceries')).toBe(false);
  });

  test('User edits todo title', async ({ page }) => {
    const todosPage = new TodosPage(page);

    const todo = TodoFixtures.createMockTodo('todo-1', 'Buy groceries');
    const updatedTodo = { ...todo, title: 'Buy groceries and supplies' };

    await TodoFixtures.mockGetTodos(page, [todo]);
    await TodoFixtures.mockUpdateTodo(page, 'todo-1', updatedTodo);

    await todosPage.navigate();
    await todosPage.clickEditButton('Buy groceries');
    await todosPage.changeTodoTitle('Buy groceries and supplies');
    await todosPage.clickSaveButton();

    expect(await todosPage.hasTodo('Buy groceries and supplies')).toBe(true);
    expect(await todosPage.hasTodo('Buy groceries')).toBe(false);
  });

  test('User edits todo description', async ({ page }) => {
    const todosPage = new TodosPage(page);

    const todo = TodoFixtures.createMockTodo('todo-1', 'Buy groceries', 'Milk, bread');
    const updatedTodo = { ...todo, description: 'Milk, bread, eggs, cheese' };

    await TodoFixtures.mockGetTodos(page, [todo]);
    await TodoFixtures.mockUpdateTodo(page, 'todo-1', updatedTodo);

    await todosPage.navigate();
    await todosPage.clickEditButton('Buy groceries');
    await todosPage.changeTodoDescription('Milk, bread, eggs, cheese');
    await todosPage.clickSaveButton();

    const updatedTodoResult = await todosPage.getTodoByTitle('Buy groceries');
    expect(updatedTodoResult?.description).toBe('Milk, bread, eggs, cheese');
  });

  test('User cancels editing todo', async ({ page }) => {
    const todosPage = new TodosPage(page);

    const todo = TodoFixtures.createMockTodo('todo-1', 'Buy groceries');

    await TodoFixtures.mockGetTodos(page, [todo]);

    await todosPage.navigate();
    await todosPage.clickEditButton('Buy groceries');
    await todosPage.changeTodoTitle('Something else');
    await todosPage.clickCancelButton();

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

