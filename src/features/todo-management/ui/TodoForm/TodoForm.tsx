'use client';

import { useState } from 'react';
import { block } from '@/shared/lib/bem';
import { Input } from '@/shared/ui/Input/Input';
import { Button } from '@/shared/ui/Button/Button';
import './TodoForm.module.css';

const b = block('todo-form');

export type TodoFormProps = {
  onSubmit: (data: { title: string; description: string }) => void;
};

export const TodoForm = ({ onSubmit }: TodoFormProps) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    // TODO: Implement form submission
  };

  return (
    <form className={b()} onSubmit={handleSubmit}>
      <div className={b('field')}>
        <Input
          type="text"
          label="Title"
          value={title}
          onChange={setTitle}
          placeholder="What needs to be done?"
          required
        />
      </div>

      <div className={b('field')}>
        <textarea
          className={b('textarea')}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Description (optional)"
          rows={3}
        />
      </div>

      <Button type="submit" disabled={loading} className={b('submit')}>
        Add Todo
      </Button>
    </form>
  );
};

