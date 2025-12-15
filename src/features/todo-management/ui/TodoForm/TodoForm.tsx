'use client';

import { useState } from 'react';
import { Box, TextField, Fab } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';

export type TodoFormProps = {
  onSubmit: (data: { title: string; description: string }) => Promise<void>;
};

export const TodoForm = ({ onSubmit }: TodoFormProps) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!title.trim()) {
      return;
    }

    setLoading(true);
    try {
      await onSubmit({ title, description });
      setTitle('');
      setDescription('');
      setShowForm(false);
    } catch (error) {
      // Error will be handled by parent component
    } finally {
      setLoading(false);
    }
  };

  if (!showForm) {
    return (
      <Fab
        color="primary"
        aria-label="add"
        onClick={() => setShowForm(true)}
        sx={{ position: 'fixed', bottom: 16, right: 16 }}
        data-testid="add-todo-fab"
      >
        <AddIcon />
      </Fab>
    );
  }

  return (
    <Box
      component="form"
      onSubmit={handleSubmit}
      sx={{
        mb: 4,
        p: 3,
        borderRadius: 2,
        border: '1px solid',
        borderColor: 'divider',
        maxWidth: 600,
      }}
      data-testid="todo-form"
    >
      <TextField
        label="Title"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="What needs to be done?"
        required
        fullWidth
        margin="normal"
        disabled={loading}
        data-testid="todo-title-input"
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
        data-testid="todo-description-input"
      />

      <Box sx={{ display: 'flex', gap: 2, mt: 2 }}>
        <Fab
          type="submit"
          color="primary"
          size="small"
          disabled={loading}
          data-testid="submit-todo-button"
        >
          <AddIcon />
        </Fab>
        <Fab
          size="small"
          onClick={() => {
            setShowForm(false);
            setTitle('');
            setDescription('');
          }}
          disabled={loading}
          data-testid="cancel-todo-button"
        >
          ×
        </Fab>
      </Box>
    </Box>
  );
};

