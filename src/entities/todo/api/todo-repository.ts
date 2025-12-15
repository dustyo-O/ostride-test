/**
 * Todo repository - data access layer
 * Initially uses in-memory storage, will be replaced with Prisma
 */

import { Todo, CreateTodoData, UpdateTodoData } from '../model/types';
import { randomUUID } from 'crypto';

/**
 * In-memory todo storage (temporary)
 */
let todos: Todo[] = [];

export const TodoRepository = {
  /**
   * Find all todos for a user
   */
  async findByUserId(userId: string): Promise<Todo[]> {
    return todos
      .filter(todo => todo.userId === userId)
      .sort((a, b) => a.order - b.order);
  },

  /**
   * Find todo by ID
   */
  async findById(id: string): Promise<Todo | null> {
    const todo = todos.find(t => t.id === id);
    return todo || null;
  },

  /**
   * Create new todo
   */
  async create(data: CreateTodoData): Promise<Todo> {
    // Calculate next order number for this user
    const userTodos = todos.filter(t => t.userId === data.userId);
    const maxOrder = userTodos.length > 0
      ? Math.max(...userTodos.map(t => t.order))
      : -1;

    const todo: Todo = {
      id: randomUUID(),
      title: data.title,
      description: data.description || null,
      completed: false,
      order: data.order !== undefined ? data.order : maxOrder + 1,
      userId: data.userId,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    todos.push(todo);
    return todo;
  },

  /**
   * Update todo
   */
  async update(id: string, data: UpdateTodoData): Promise<Todo | null> {
    const index = todos.findIndex(t => t.id === id);
    if (index === -1) {
      return null;
    }

    const todo = todos[index];
    const updatedTodo: Todo = {
      ...todo,
      ...data,
      updatedAt: new Date(),
    };

    todos[index] = updatedTodo;
    return updatedTodo;
  },

  /**
   * Delete todo
   */
  async delete(id: string): Promise<boolean> {
    const index = todos.findIndex(t => t.id === id);
    if (index === -1) {
      return false;
    }

    todos.splice(index, 1);
    return true;
  },

  /**
   * Clear all todos (for testing)
   */
  async clearAll(): Promise<void> {
    todos = [];
  },
};

