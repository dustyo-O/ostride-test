'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Typography, Box } from '@mui/material';
import { Layout } from '@/widgets/Layout/Layout';
import { TodoList } from '@/features/todo-management/ui/TodoList/TodoList';
import { TodoForm } from '@/features/todo-management/ui/TodoForm/TodoForm';
import { TodoEditModal } from '@/features/todo-management/ui/TodoEditModal/TodoEditModal';
import { Todo } from '@/entities/todo/model/types';
import { FetchUtils } from '@/shared/lib/fetch-utils';

/**
 * Todos page - protected, requires authentication
 */
export default function TodosPage() {
  const router = useRouter();
  const [todos, setTodos] = useState<Todo[]>([]);
  const [editingTodo, setEditingTodo] = useState<Todo | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [userEmail, setUserEmail] = useState<string | null>(null);

  useEffect(() => {
    // Check authentication
    const token = FetchUtils.getAuthToken();
    if (!token) {
      router.push('/');
      return;
    }

    // Decode JWT token to get user email
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      setUserEmail(payload.email || 'user@example.com');
    } catch (error) {
      // If token is invalid, set default
      setUserEmail('user@example.com');
    }

    // TODO: Load todos from API
  }, [router]);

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
    FetchUtils.removeAuthToken();
    router.push('/');
  };

  // Don't render until we've checked authentication
  if (!userEmail) {
    return null;
  }

  return (
    <Layout user={{ email: userEmail }} onLogout={handleLogout}>
      <Box sx={{ maxWidth: 800, mx: 'auto' }}>
        <Typography variant="h4" component="h1" gutterBottom>
          My Todos
        </Typography>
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
      </Box>
    </Layout>
  );
}

