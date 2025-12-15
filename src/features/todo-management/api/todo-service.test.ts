import { describe, it, expect, beforeEach } from 'vitest';
import { TodoService, TodoError } from './todo-service';
import { TodoRepository } from '@/entities/todo/api/todo-repository';

// Force in-memory for tests
process.env.USE_PRISMA = 'false';

describe('TodoService', () => {
  const TEST_USER_ID = 'test-user-123';
  const OTHER_USER_ID = 'other-user-456';

  beforeEach(async () => {
    // Clear all todos before each test
    await TodoRepository.clearAll();
  });

  describe('getTodos', () => {
    it('should get todos for specific user', async () => {
      // Create todos for test user
      await TodoRepository.create({
        title: 'User 1 Todo',
        userId: TEST_USER_ID,
      });

      await TodoRepository.create({
        title: 'User 1 Todo 2',
        userId: TEST_USER_ID,
      });

      // Create todo for different user
      await TodoRepository.create({
        title: 'Other User Todo',
        userId: OTHER_USER_ID,
      });

      const todos = await TodoService.getTodos(TEST_USER_ID);

      expect(todos).toHaveLength(2);
      expect(todos[0].title).toBe('User 1 Todo');
      expect(todos[1].title).toBe('User 1 Todo 2');
    });

    it('should filter by completed status', async () => {
      const todo1 = await TodoRepository.create({
        title: 'Completed Todo',
        userId: TEST_USER_ID,
      });
      await TodoRepository.update(todo1.id, { completed: true });

      await TodoRepository.create({
        title: 'Incomplete Todo',
        userId: TEST_USER_ID,
      });

      const completedTodos = await TodoService.getTodos(TEST_USER_ID, { completed: true });
      expect(completedTodos).toHaveLength(1);
      expect(completedTodos[0].title).toBe('Completed Todo');

      const incompleteTodos = await TodoService.getTodos(TEST_USER_ID, { completed: false });
      expect(incompleteTodos).toHaveLength(1);
      expect(incompleteTodos[0].title).toBe('Incomplete Todo');
    });

    it('should filter by search term', async () => {
      await TodoRepository.create({
        title: 'Buy groceries',
        userId: TEST_USER_ID,
      });

      await TodoRepository.create({
        title: 'Buy laptop',
        userId: TEST_USER_ID,
      });

      await TodoRepository.create({
        title: 'Call dentist',
        userId: TEST_USER_ID,
      });

      const searchResults = await TodoService.getTodos(TEST_USER_ID, { search: 'buy' });

      expect(searchResults).toHaveLength(2);
      expect(searchResults[0].title).toBe('Buy groceries');
      expect(searchResults[1].title).toBe('Buy laptop');
    });

    it('should return todos sorted by order', async () => {
      await TodoRepository.create({
        title: 'Third',
        userId: TEST_USER_ID,
        order: 2,
      });

      await TodoRepository.create({
        title: 'First',
        userId: TEST_USER_ID,
        order: 0,
      });

      await TodoRepository.create({
        title: 'Second',
        userId: TEST_USER_ID,
        order: 1,
      });

      const todos = await TodoService.getTodos(TEST_USER_ID);

      expect(todos[0].title).toBe('First');
      expect(todos[1].title).toBe('Second');
      expect(todos[2].title).toBe('Third');
    });
  });

  describe('createTodo', () => {
    it('should create new todo', async () => {
      const newTodo = await TodoService.createTodo({
        title: 'New Task',
        description: 'Description here',
        userId: TEST_USER_ID,
      });

      expect(newTodo.id).toBeDefined();
      expect(newTodo.title).toBe('New Task');
      expect(newTodo.description).toBe('Description here');
      expect(newTodo.userId).toBe(TEST_USER_ID);
      expect(newTodo.completed).toBe(false);
    });

    it('should throw error for empty title', async () => {
      await expect(
        TodoService.createTodo({
          title: '',
          userId: TEST_USER_ID,
        })
      ).rejects.toThrow('Title is required');
    });

    it('should throw error for whitespace-only title', async () => {
      await expect(
        TodoService.createTodo({
          title: '   ',
          userId: TEST_USER_ID,
        })
      ).rejects.toThrow('Title is required');
    });

    it('should create todo with null description', async () => {
      const newTodo = await TodoService.createTodo({
        title: 'Task without description',
        description: null,
        userId: TEST_USER_ID,
      });

      expect(newTodo.description).toBeNull();
    });
  });

  describe('getTodoById', () => {
    it('should get todo by ID for owner', async () => {
      const created = await TodoRepository.create({
        title: 'My Todo',
        userId: TEST_USER_ID,
      });

      const todo = await TodoService.getTodoById(created.id, TEST_USER_ID);

      expect(todo).not.toBeNull();
      expect(todo?.title).toBe('My Todo');
    });

    it('should return null for non-existent todo', async () => {
      const todo = await TodoService.getTodoById('non-existent-id', TEST_USER_ID);

      expect(todo).toBeNull();
    });

    it('should throw forbidden error for other users todo', async () => {
      const created = await TodoRepository.create({
        title: 'Other User Todo',
        userId: OTHER_USER_ID,
      });

      await expect(
        TodoService.getTodoById(created.id, TEST_USER_ID)
      ).rejects.toThrow('Forbidden');
    });
  });

  describe('updateTodo', () => {
    it('should update todo for owner', async () => {
      const created = await TodoRepository.create({
        title: 'Original Title',
        userId: TEST_USER_ID,
      });

      const updated = await TodoService.updateTodo(created.id, TEST_USER_ID, {
        title: 'Updated Title',
        completed: true,
      });

      expect(updated.title).toBe('Updated Title');
      expect(updated.completed).toBe(true);
    });

    it('should throw error for non-existent todo', async () => {
      await expect(
        TodoService.updateTodo('non-existent', TEST_USER_ID, { title: 'New' })
      ).rejects.toThrow('Todo not found');
    });

    it('should throw forbidden error for other users todo', async () => {
      const created = await TodoRepository.create({
        title: 'Other Todo',
        userId: OTHER_USER_ID,
      });

      await expect(
        TodoService.updateTodo(created.id, TEST_USER_ID, { title: 'Hacked' })
      ).rejects.toThrow('Forbidden');
    });

    it('should throw error for empty title', async () => {
      const created = await TodoRepository.create({
        title: 'Original',
        userId: TEST_USER_ID,
      });

      await expect(
        TodoService.updateTodo(created.id, TEST_USER_ID, { title: '' })
      ).rejects.toThrow('Title is required');
    });
  });

  describe('deleteTodo', () => {
    it('should delete todo for owner', async () => {
      const created = await TodoRepository.create({
        title: 'To Delete',
        userId: TEST_USER_ID,
      });

      await TodoService.deleteTodo(created.id, TEST_USER_ID);

      const todos = await TodoService.getTodos(TEST_USER_ID);
      expect(todos).toHaveLength(0);
    });

    it('should throw error for non-existent todo', async () => {
      await expect(
        TodoService.deleteTodo('non-existent', TEST_USER_ID)
      ).rejects.toThrow('Todo not found');
    });

    it('should throw forbidden error for other users todo', async () => {
      const created = await TodoRepository.create({
        title: 'Other Todo',
        userId: OTHER_USER_ID,
      });

      await expect(
        TodoService.deleteTodo(created.id, TEST_USER_ID)
      ).rejects.toThrow('Forbidden');
    });
  });
});

