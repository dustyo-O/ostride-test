'use client';

import { block } from '@/shared/lib/bem';
import './Input.module.css';

const b = block('input');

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
  // TODO: Implement input component with BEM classes
  return (
    <div className={b({ error: !!error, disabled })}>
      {label && (
        <label className={b('label')}>
          {label}
          {required && ' *'}
        </label>
      )}
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        disabled={disabled}
        className={b('field')}
      />
      {error && <span className={b('error')}>{error}</span>}
    </div>
  );
};

