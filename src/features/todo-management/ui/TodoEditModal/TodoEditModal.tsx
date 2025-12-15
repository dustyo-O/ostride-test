'use client';

import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Box,
} from '@mui/material';
import { Button } from '@/shared/ui/Button/Button';
import { Todo } from '@/entities/todo/model/types';

export type TodoEditModalProps = {
  todo: Todo | null;
  isOpen: boolean;
  onClose: () => void;
  onSave: (id: string, data: Partial<Todo>) => Promise<void>;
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
    if (!todo) return;

    setLoading(true);
    try {
      await onSave(todo.id, { title, description });
    } finally {
      setLoading(false);
    }
  };

  if (!todo) return null;

  return (
    <Dialog
      open={isOpen}
      onClose={onClose}
      maxWidth="sm"
      fullWidth
      data-testid="edit-modal"
    >
      <DialogTitle>Edit Todo</DialogTitle>
      <DialogContent>
        <Box sx={{ pt: 1 }}>
          <TextField
            label="Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            fullWidth
            margin="normal"
            disabled={loading}
            data-testid="edit-title-input"
          />

          <TextField
            label="Description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Description (optional)"
            multiline
            rows={3}
            fullWidth
            margin="normal"
            disabled={loading}
            data-testid="edit-description-input"
          />
        </Box>
      </DialogContent>
      <DialogActions>
        <Button variant="secondary" onClick={onClose} disabled={loading}>
          Cancel
        </Button>
        <Button onClick={handleSave} disabled={loading} data-testid="save-button">
          Save
        </Button>
      </DialogActions>
    </Dialog>
  );
};

