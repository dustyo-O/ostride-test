/**
 * Todo entity types
 */

export type Todo = {
  id: string;
  title: string;
  description: string | null;
  completed: boolean;
  order: number;
  userId: string;
  createdAt: Date;
  updatedAt: Date;
};

export type CreateTodoData = {
  title: string;
  description?: string | null;
  userId: string;
  order?: number;
};

export type UpdateTodoData = {
  title?: string;
  description?: string | null;
  completed?: boolean;
  order?: number;
};

