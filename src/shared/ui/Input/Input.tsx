'use client';

import TextField from '@mui/material/TextField';

export type InputProps = {
  type?: 'text' | 'email' | 'password';
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  error?: string;
  disabled?: boolean;
  label?: string;
  required?: boolean;
};

export const Input = ({
  type = 'text',
  value,
  onChange,
  placeholder,
  error,
  disabled = false,
  label,
  required = false,
}: InputProps) => {
  return (
    <TextField
      type={type}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      error={!!error}
      helperText={error}
      disabled={disabled}
      label={label}
      required={required}
      fullWidth
      margin="normal"
      variant="outlined"
    />
  );
};

