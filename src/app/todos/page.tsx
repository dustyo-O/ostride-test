'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  Typography,
  Box,
  Alert,
  TextField,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  IconButton,
  Skeleton,
} from '@mui/material';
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
  const [filter, setFilter] = useState<'all' | 'completed' | 'incomplete'>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');

  // Load todos from API
  const loadTodos = async () => {
    try {
      setLoading(true);

      // Build query params
      const params = new URLSearchParams();
      if (filter === 'completed') {
        params.set('completed', 'true');
      } else if (filter === 'incomplete') {
        params.set('completed', 'false');
      }
      if (debouncedSearch.trim()) {
        params.set('search', debouncedSearch.trim());
      }

      const queryString = params.toString();
      const url = queryString ? `/api/todos?${queryString}` : '/api/todos';

      const result = await FetchUtils.fetchWithAuth<{ todos: Todo[] }>(url);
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
    // Note: Don't load todos here, let the second useEffect handle it
  }, [router]);

  // Debounce search term
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchTerm);
    }, 300);

    return () => clearTimeout(timer);
  }, [searchTerm]);

  // Load todos when user is authenticated OR when filter/search changes
  useEffect(() => {
    if (userEmail) {
      loadTodos();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filter, debouncedSearch, userEmail]);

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

  const handleReorder = async (reorderedTodos: Todo[]) => {
    console.log('handleReorder called with', reorderedTodos.length, 'todos');

    // Store original orders before updating state
    const originalOrders = new Map(todos.map(t => [t.id, t.order]));

    // Update local state immediately for smooth UX
    setTodos(reorderedTodos);

    // Update each todo's order in the backend
    try {
      // Always update all todos to ensure consistency
      const updatePromises = reorderedTodos.map(async (todo, newOrder) => {
        const originalOrder = originalOrders.get(todo.id);
        console.log(`Todo ${todo.title}: original order=${originalOrder}, new order=${newOrder}, todo.order=${todo.order}`);

        // Update if order changed from original position
        if (originalOrder !== newOrder) {
          console.log(`→ Updating ${todo.title} order to ${newOrder}`);
          return FetchUtils.fetchWithAuth(`/api/todos/${todo.id}`, {
            method: 'PUT',
            body: { order: newOrder },
          });
        }
        return null;
      });

      const filtered = updatePromises.filter(p => p !== null);
      console.log(`Making ${filtered.length} update requests`);
      await Promise.all(filtered);
      console.log('All order updates complete');
    } catch (err) {
      console.error('Failed to update order:', err);
      setError('Failed to update todo order');
      // Reload todos to get correct state
      await loadTodos();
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

        {/* Filter and Search Controls */}
        <Box sx={{ mb: 3, display: 'flex', gap: 2, alignItems: 'center' }}>
          <FormControl size="small" sx={{ minWidth: 150 }}>
            <InputLabel id="filter-label">Filter</InputLabel>
            <Select
              labelId="filter-label"
              value={filter}
              label="Filter"
              onChange={(e) => setFilter(e.target.value as typeof filter)}
              data-testid="filter-select"
            >
              <MenuItem value="all">All</MenuItem>
              <MenuItem value="completed">Completed</MenuItem>
              <MenuItem value="incomplete">Incomplete</MenuItem>
            </Select>
          </FormControl>

          <TextField
            size="small"
            label="Search"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search todos..."
            sx={{ flex: 1, maxWidth: 300 }}
            data-testid="search-input"
            InputProps={{
              endAdornment: searchTerm && (
                <IconButton
                  size="small"
                  onClick={() => setSearchTerm('')}
                  data-testid="clear-search-button"
                >
                  ×
                </IconButton>
              ),
            }}
          />
        </Box>

        <TodoForm onSubmit={handleAddTodo} />

        {loading ? (
          <Box sx={{ mt: 3 }}>
            {[1, 2, 3].map((n) => (
              <Skeleton
                key={n}
                variant="rectangular"
                height={60}
                sx={{ mb: 1, borderRadius: 1 }}
              />
            ))}
          </Box>
        ) : (
          <TodoList
            todos={todos}
            onEdit={handleEdit}
            onDelete={handleDelete}
            onToggleComplete={handleToggleComplete}
            onReorder={handleReorder}
          />
        )}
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

