'use client';

import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Box } from '@mui/material';
import DragIndicatorIcon from '@mui/icons-material/DragIndicator';
import {
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Checkbox,
  IconButton,
  Typography,
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import { TodoItemProps } from '../TodoItem/TodoItem';

export const SortableTodoItem = ({ todo, onEdit, onDelete, onToggleComplete }: TodoItemProps) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: todo.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <ListItem
      ref={setNodeRef}
      style={style}
      data-testid={`todo-item-${todo.id}`}
      data-todo-title={todo.title}
      secondaryAction={
        <Box>
          <IconButton
            edge="end"
            aria-label="edit"
            onClick={(e) => {
              e.stopPropagation();
              onEdit();
            }}
            data-testid={`edit-button-${todo.id}`}
            sx={{ mr: 1 }}
          >
            <EditIcon />
          </IconButton>
          <IconButton
            edge="end"
            aria-label="delete"
            onClick={(e) => {
              e.stopPropagation();
              onDelete();
            }}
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
        onClick={(e) => {
          // Only toggle on main area click, not on checkbox or buttons
          if ((e.target as HTMLElement).closest('.MuiCheckbox-root, .MuiIconButton-root')) {
            return;
          }
          onToggleComplete(!todo.completed);
        }}
        dense
        sx={{ pr: 12 }}
      >
        <ListItemIcon {...attributes} {...listeners} sx={{ cursor: 'grab', '&:active': { cursor: 'grabbing' } }}>
          <DragIndicatorIcon sx={{ mr: -1 }} />
        </ListItemIcon>
        <ListItemIcon>
          <Checkbox
            edge="start"
            checked={todo.completed}
            tabIndex={-1}
            disableRipple
            data-testid={`checkbox-${todo.id}`}
            inputProps={{ 'aria-labelledby': `todo-title-${todo.id}` }}
            onChange={(e) => {
              e.stopPropagation();
              onToggleComplete(e.target.checked);
            }}
          />
        </ListItemIcon>
        <ListItemText
          id={`todo-title-${todo.id}`}
          primary={
            <Typography
              component="span"
              sx={{
                textDecoration: todo.completed ? 'line-through' : 'none',
                color: todo.completed ? 'text.secondary' : 'text.primary',
                display: 'block',
                mb: todo.description ? 0.5 : 0,
              }}
            >
              {todo.title}
            </Typography>
          }
          secondary={
            todo.description && (
              <Typography
                component="span"
                variant="body2"
                sx={{
                  color: 'text.secondary',
                  textDecoration: todo.completed ? 'line-through' : 'none',
                  display: 'block',
                }}
              >
                {todo.description}
              </Typography>
            )
          }
        />
      </ListItemButton>
    </ListItem>
  );
};

