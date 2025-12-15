'use client';

import {
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Checkbox,
  IconButton,
  Box,
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import { Todo } from '@/entities/todo/model/types';

export type TodoItemProps = {
  todo: Todo;
  onEdit: () => void;
  onDelete: () => void;
  onToggleComplete: (completed: boolean) => void;
};

export const TodoItem = ({ todo, onEdit, onDelete, onToggleComplete }: TodoItemProps) => {
  return (
    <ListItem
      data-testid={`todo-item-${todo.id}`}
      data-todo-title={todo.title}
      secondaryAction={
        <Box>
          <IconButton
            edge="end"
            aria-label="edit"
            onClick={onEdit}
            data-testid={`edit-button-${todo.id}`}
            sx={{ mr: 1 }}
          >
            <EditIcon />
          </IconButton>
          <IconButton
            edge="end"
            aria-label="delete"
            onClick={onDelete}
            data-testid={`delete-button-${todo.id}`}
          >
            <DeleteIcon />
          </IconButton>
        </Box>
      }
      disablePadding
    >
      <ListItemButton
        role={undefined}
        onClick={() => onToggleComplete(!todo.completed)}
        dense
      >
        <ListItemIcon>
          <Checkbox
            edge="start"
            checked={todo.completed}
            tabIndex={-1}
            disableRipple
            data-testid={`checkbox-${todo.id}`}
            inputProps={{ 'aria-labelledby': `todo-title-${todo.id}` }}
          />
        </ListItemIcon>
        <ListItemText
          id={`todo-title-${todo.id}`}
          primary={todo.title}
          secondary={todo.description}
          primaryTypographyProps={{
            style: {
              textDecoration: todo.completed ? 'line-through' : 'none',
              color: todo.completed ? 'text.secondary' : 'text.primary',
            },
          }}
        />
      </ListItemButton>
    </ListItem>
  );
};

