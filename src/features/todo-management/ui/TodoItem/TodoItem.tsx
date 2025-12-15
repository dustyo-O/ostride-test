'use client';

import { block } from '@/shared/lib/bem';
import { Todo } from '@/entities/todo/model/types';
import { Button } from '@/shared/ui/Button/Button';
import './TodoItem.module.css';

const b = block('todo-item');

export type TodoItemProps = {
  todo: Todo;
  onEdit: () => void;
  onDelete: () => void;
  onToggleComplete: (completed: boolean) => void;
};

export const TodoItem = ({ todo, onEdit, onDelete, onToggleComplete }: TodoItemProps) => {
  // TODO: Implement todo item component with BEM classes

  return (
    <li className={b({ completed: todo.completed })}>
      <input
        type="checkbox"
        className={b('checkbox')}
        checked={todo.completed}
        onChange={(e) => onToggleComplete(e.target.checked)}
      />

      <div className={b('content')}>
        <h3 className={b('title')}>{todo.title}</h3>
        {todo.description && (
          <p className={b('description')}>{todo.description}</p>
        )}
      </div>

      <div className={b('actions')}>
        <Button size="small" onClick={onEdit} className={b('button')}>
          Edit
        </Button>
        <Button size="small" variant="danger" onClick={onDelete} className={b('button')}>
          Delete
        </Button>
      </div>
    </li>
  );
};

