'use client';

import { Box, Typography, List } from '@mui/material';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { Todo } from '@/entities/todo/model/types';
import { SortableTodoItem } from '../SortableTodoItem/SortableTodoItem';

export type TodoListProps = {
  todos: Todo[];
  onEdit: (todo: Todo) => void;
  onDelete: (id: string) => void;
  onToggleComplete: (id: string, completed: boolean) => void;
  onReorder?: (todos: Todo[]) => void;
};

export const TodoList = ({
  todos,
  onEdit,
  onDelete,
  onToggleComplete,
  onReorder,
}: TodoListProps) => {
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (!over || active.id === over.id) {
      return;
    }

    const oldIndex = todos.findIndex((t) => t.id === active.id);
    const newIndex = todos.findIndex((t) => t.id === over.id);

    const reorderedTodos = arrayMove(todos, oldIndex, newIndex);

    // Update order field for each todo
    const todosWithNewOrder = reorderedTodos.map((todo, index) => ({
      ...todo,
      order: index,
    }));

    if (onReorder) {
      onReorder(todosWithNewOrder);
    }
  };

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
    <Box sx={{ mt: 3 }} data-testid="todo-list">
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={handleDragEnd}
      >
        <SortableContext items={todos.map((t) => t.id)} strategy={verticalListSortingStrategy}>
          <List>
            {todos.map((todo) => (
              <SortableTodoItem
                key={todo.id}
                todo={todo}
                onEdit={() => onEdit(todo)}
                onDelete={() => onDelete(todo.id)}
                onToggleComplete={(completed) => onToggleComplete(todo.id, completed)}
              />
            ))}
          </List>
        </SortableContext>
      </DndContext>
    </Box>
  );
};

