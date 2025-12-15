/**
 * Todo repository - Prisma implementation
 */

import { prisma } from '@/shared/lib/prisma';
import { Todo, CreateTodoData, UpdateTodoData } from '../model/types';

export const TodoRepositoryPrisma = {
  /**
   * Find all todos for a user
   */
  async findByUserId(userId: string): Promise<Todo[]> {
    const todos = await prisma.todo.findMany({
      where: { userId },
      orderBy: { order: 'asc' },
    });

    return todos;
  },

  /**
   * Find todo by ID
   */
  async findById(id: string): Promise<Todo | null> {
    const todo = await prisma.todo.findUnique({
      where: { id },
    });

    return todo;
  },

  /**
   * Create new todo
   */
  async create(data: CreateTodoData): Promise<Todo> {
    // Get max order for this user
    const maxOrderTodo = await prisma.todo.findFirst({
      where: { userId: data.userId },
      orderBy: { order: 'desc' },
    });

    const nextOrder = maxOrderTodo ? maxOrderTodo.order + 1 : 0;

    const todo = await prisma.todo.create({
      data: {
        title: data.title,
        description: data.description || null,
        order: data.order !== undefined ? data.order : nextOrder,
        userId: data.userId,
      },
    });

    return todo;
  },

  /**
   * Update todo
   */
  async update(id: string, data: UpdateTodoData): Promise<Todo | null> {
    try {
      const todo = await prisma.todo.update({
        where: { id },
        data: {
          ...(data.title !== undefined && { title: data.title }),
          ...(data.description !== undefined && { description: data.description }),
          ...(data.completed !== undefined && { completed: data.completed }),
          ...(data.order !== undefined && { order: data.order }),
        },
      });

      return todo;
    } catch {
      return null;
    }
  },

  /**
   * Delete todo
   */
  async delete(id: string): Promise<boolean> {
    try {
      await prisma.todo.delete({
        where: { id },
      });
      return true;
    } catch {
      return false;
    }
  },

  /**
   * Clear all todos (for testing)
   */
  async clearAll(): Promise<void> {
    await prisma.todo.deleteMany();
  },

  /**
   * Disconnect Prisma client
   */
  async disconnect(): Promise<void> {
    await prisma.$disconnect();
  },
};

