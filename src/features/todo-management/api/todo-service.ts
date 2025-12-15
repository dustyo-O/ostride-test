/**
 * Todo service - business logic layer
 */

import { TodoRepository } from '@/entities/todo/api/todo-repository';
import { Todo, CreateTodoData, UpdateTodoData } from '@/entities/todo/model/types';
import { ValidationUtils } from '@/shared/lib/validation';

export class TodoError extends Error {
  constructor(
    message: string,
    public statusCode: number = 400
  ) {
    super(message);
    this.name = 'TodoError';
  }
}

export const TodoService = {
  /**
   * Get all todos for a user
   */
  async getTodos(userId: string, filters?: { completed?: boolean; search?: string }): Promise<Todo[]> {
    let todos = await TodoRepository.findByUserId(userId);

    // Apply filters
    if (filters?.completed !== undefined) {
      todos = todos.filter(todo => todo.completed === filters.completed);
    }

    if (filters?.search) {
      const searchLower = filters.search.toLowerCase();
      todos = todos.filter(todo =>
        todo.title.toLowerCase().includes(searchLower)
      );
    }

    return todos;
  },

  /**
   * Get single todo by ID
   */
  async getTodoById(id: string, userId: string): Promise<Todo | null> {
    const todo = await TodoRepository.findById(id);

    if (!todo) {
      return null;
    }

    // Verify ownership
    if (todo.userId !== userId) {
      throw new TodoError('Forbidden', 403);
    }

    return todo;
  },

  /**
   * Create new todo
   */
  async createTodo(data: CreateTodoData): Promise<Todo> {
    // Validate title
    if (!ValidationUtils.isRequired(data.title)) {
      throw new TodoError('Title is required', 400);
    }

    return await TodoRepository.create(data);
  },

  /**
   * Update todo
   */
  async updateTodo(id: string, userId: string, data: UpdateTodoData): Promise<Todo> {
    const todo = await TodoRepository.findById(id);

    if (!todo) {
      throw new TodoError('Todo not found', 404);
    }

    // Verify ownership
    if (todo.userId !== userId) {
      throw new TodoError('Forbidden', 403);
    }

    // Validate title if being updated
    if (data.title !== undefined && !ValidationUtils.isRequired(data.title)) {
      throw new TodoError('Title is required', 400);
    }

    const updated = await TodoRepository.update(id, data);

    if (!updated) {
      throw new TodoError('Failed to update todo', 500);
    }

    return updated;
  },

  /**
   * Delete todo
   */
  async deleteTodo(id: string, userId: string): Promise<void> {
    const todo = await TodoRepository.findById(id);

    if (!todo) {
      throw new TodoError('Todo not found', 404);
    }

    // Verify ownership
    if (todo.userId !== userId) {
      throw new TodoError('Forbidden', 403);
    }

    await TodoRepository.delete(id);
  },
};

