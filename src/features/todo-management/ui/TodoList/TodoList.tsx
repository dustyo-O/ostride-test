'use client';

import { block } from '@/shared/lib/bem';
import { Todo } from '@/entities/todo/model/types';
import './TodoList.module.css';

const b = block('todo-list');

export type TodoListProps = {
  todos: Todo[];
  onEdit: (todo: Todo) => void;
  onDelete: (id: string) => void;
  onToggleComplete: (id: string, completed: boolean) => void;
};

export const TodoList = ({ todos, onEdit, onDelete, onToggleComplete }: TodoListProps) => {
  // TODO: Implement todo list component with BEM classes

  if (todos.length === 0) {
    return (
      <div className={b()}>
        <p className={b('empty')}>No todos yet. Create your first one!</p>
      </div>
    );
  }

  return (
    <div className={b()}>
      <div className={b('header')}>
        <h2>Your Todos</h2>
      </div>
      <ul className={b('items')}>
        {/* TODO: Render TodoItem components */}
      </ul>
    </div>
  );
};

