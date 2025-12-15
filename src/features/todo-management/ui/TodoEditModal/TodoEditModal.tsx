'use client';

import { useState, useEffect } from 'react';
import { block } from '@/shared/lib/bem';
import { Modal } from '@/shared/ui/Modal/Modal';
import { Input } from '@/shared/ui/Input/Input';
import { Button } from '@/shared/ui/Button/Button';
import { Todo } from '@/entities/todo/model/types';
import './TodoEditModal.module.css';

const b = block('todo-edit-modal');

export type TodoEditModalProps = {
  todo: Todo | null;
  isOpen: boolean;
  onClose: () => void;
  onSave: (id: string, data: Partial<Todo>) => void;
};

export const TodoEditModal = ({ todo, isOpen, onClose, onSave }: TodoEditModalProps) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (todo) {
      setTitle(todo.title);
      setDescription(todo.description || '');
    }
  }, [todo]);

  const handleSave = async () => {
    // TODO: Implement save logic
  };

  if (!todo) return null;

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Edit Todo">
      <div className={b('form')}>
        <div className={b('field')}>
          <Input
            type="text"
            label="Title"
            value={title}
            onChange={setTitle}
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

        <div className={b('actions')}>
          <Button onClick={handleSave} disabled={loading}>
            Save
          </Button>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
        </div>
      </div>
    </Modal>
  );
};

