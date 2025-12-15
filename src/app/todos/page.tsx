'use client';

import { useState } from 'react';
import { Layout } from '@/widgets/Layout/Layout';
import { TodoList } from '@/features/todo-management/ui/TodoList/TodoList';
import { TodoForm } from '@/features/todo-management/ui/TodoForm/TodoForm';
import { TodoEditModal } from '@/features/todo-management/ui/TodoEditModal/TodoEditModal';
import { Todo } from '@/entities/todo/model/types';

/**
 * Todos page - protected, requires authentication
 */
export default function TodosPage() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [editingTodo, setEditingTodo] = useState<Todo | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // TODO: Implement authentication check
  // TODO: Load todos from API
  // TODO: Implement CRUD operations

  const handleAddTodo = (data: { title: string; description: string }) => {
    // TODO: Implement add todo
  };

  const handleEdit = (todo: Todo) => {
    setEditingTodo(todo);
    setIsModalOpen(true);
  };

  const handleDelete = (id: string) => {
    // TODO: Implement delete todo
  };

  const handleToggleComplete = (id: string, completed: boolean) => {
    // TODO: Implement toggle complete
  };

  const handleSave = (id: string, data: Partial<Todo>) => {
    // TODO: Implement update todo
    setIsModalOpen(false);
  };

  const handleLogout = () => {
    // TODO: Implement logout
  };

  return (
    <Layout user={{ email: 'user@example.com' }} onLogout={handleLogout}>
      <h1>My Todos</h1>
      <TodoForm onSubmit={handleAddTodo} />
      <TodoList
        todos={todos}
        onEdit={handleEdit}
        onDelete={handleDelete}
        onToggleComplete={handleToggleComplete}
      />
      <TodoEditModal
        todo={editingTodo}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSave}
      />
    </Layout>
  );
}

