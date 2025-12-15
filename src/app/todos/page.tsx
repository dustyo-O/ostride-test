'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Typography, Box, Alert } from '@mui/material';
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
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Load todos from API
  const loadTodos = async () => {
    try {
      setLoading(true);
      const result = await FetchUtils.fetchWithAuth<{ todos: Todo[] }>('/api/todos');
      setTodos(result.todos);
      setError('');
    } catch (err) {
      if (err instanceof Error && err.message.includes('401')) {
        // Token expired, redirect to login
        FetchUtils.removeAuthToken();
        router.push('/');
      } else {
        setError('Failed to load todos');
      }
    } finally {
      setLoading(false);
    }
  };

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
      // If token is invalid, redirect to login
      FetchUtils.removeAuthToken();
      router.push('/');
      return;
    }

    // Load todos
    loadTodos();
  }, [router]);

  const handleAddTodo = async (data: { title: string; description: string }) => {
    try {
      setError('');
      const result = await FetchUtils.fetchWithAuth<{ todo: Todo }>('/api/todos', {
        method: 'POST',
        body: { title: data.title, description: data.description },
      });

      setTodos([...todos, result.todo]);
    } catch (err) {
      console.error('Error creating todo:', err);
      const errorMessage = err instanceof Error ? err.message : 'Unable to create todo. Please try again.';
      setError(errorMessage);
      throw err; // Re-throw so form knows it failed
    }
  };

  const handleEdit = (todo: Todo) => {
    setEditingTodo(todo);
    setIsModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    try {
      setError('');
      await FetchUtils.fetchWithAuth(`/api/todos/${id}`, {
        method: 'DELETE',
      });

      setTodos(todos.filter(t => t.id !== id));
    } catch (err) {
      setError('Unable to delete todo. Please try again.');
    }
  };

  const handleToggleComplete = async (id: string, completed: boolean) => {
    try {
      setError('');
      const result = await FetchUtils.fetchWithAuth<{ todo: Todo }>(`/api/todos/${id}`, {
        method: 'PUT',
        body: { completed },
      });

      setTodos(todos.map(t => t.id === id ? result.todo : t));
    } catch (err) {
      setError('Unable to update todo. Please try again.');
    }
  };

  const handleSave = async (id: string, data: Partial<Todo>) => {
    try {
      setError('');
      const result = await FetchUtils.fetchWithAuth<{ todo: Todo }>(`/api/todos/${id}`, {
        method: 'PUT',
        body: data,
      });

      setTodos(todos.map(t => t.id === id ? result.todo : t));
      setIsModalOpen(false);
    } catch (err) {
      setError('Unable to update todo. Please try again.');
    }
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

        {error && (
          <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>
            {error}
          </Alert>
        )}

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

