'use client';

import { Box, Typography, List } from '@mui/material';
import { Todo } from '@/entities/todo/model/types';
import { TodoItem } from '../TodoItem/TodoItem';

export type TodoListProps = {
  todos: Todo[];
  onEdit: (todo: Todo) => void;
  onDelete: (id: string) => void;
  onToggleComplete: (id: string, completed: boolean) => void;
};

export const TodoList = ({ todos, onEdit, onDelete, onToggleComplete }: TodoListProps) => {
  if (todos.length === 0) {
    return (
      <Box
        sx={{
          textAlign: 'center',
          py: 8,
          color: 'text.secondary',
        }}
        data-testid="empty-state"
      >
        <Typography variant="h6">No todos yet. Create your first one!</Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ mt: 3 }}>
      <List sx={{ width: '100%' }}>
        {todos.map((todo) => (
          <TodoItem
            key={todo.id}
            todo={todo}
            onEdit={() => onEdit(todo)}
            onDelete={() => onDelete(todo.id)}
            onToggleComplete={(completed) => onToggleComplete(todo.id, completed)}
          />
        ))}
      </List>
    </Box>
  );
};

