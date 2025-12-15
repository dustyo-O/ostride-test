'use client';

import { block } from '@/shared/lib/bem';
import './Button.module.css';

const b = block('button');

export type ButtonProps = {
  variant?: 'primary' | 'secondary' | 'danger';
  size?: 'small' | 'medium' | 'large';
  disabled?: boolean;
  onClick?: () => void;
  type?: 'button' | 'submit' | 'reset';
  children: React.ReactNode;
  className?: string;
};

export const Button = ({
  variant = 'primary',
  size = 'medium',
  disabled = false,
  onClick,
  type = 'button',
  children,
  className = '',
}: ButtonProps) => {
  // TODO: Implement button component with BEM classes
  const bemClasses = b({ variant, size, disabled });
  const fullClassName = className ? `${bemClasses} ${className}` : bemClasses;

  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      className={fullClassName}
    >
      <span className={b('content')}>{children}</span>
    </button>
  );
};

