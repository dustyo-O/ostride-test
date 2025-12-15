'use client';

import MuiButton from '@mui/material/Button';

export type ButtonProps = {
  variant?: 'primary' | 'secondary' | 'danger';
  size?: 'small' | 'medium' | 'large';
  disabled?: boolean;
  onClick?: () => void;
  type?: 'button' | 'submit' | 'reset';
  children: React.ReactNode;
  className?: string;
  'data-testid'?: string;
};

export const Button = ({
  variant = 'primary',
  size = 'medium',
  disabled = false,
  onClick,
  type = 'button',
  children,
  className = '',
  'data-testid': testId,
}: ButtonProps) => {
  // Map our variants to MUI variants
  const muiVariant = variant === 'primary' ? 'contained' :
                     variant === 'secondary' ? 'outlined' :
                     'contained';

  const color = variant === 'danger' ? 'error' : 'primary';

  return (
    <MuiButton
      variant={muiVariant}
      size={size}
      disabled={disabled}
      onClick={onClick}
      type={type}
      color={color}
      className={className}
      fullWidth
      data-testid={testId}
    >
      {children}
    </MuiButton>
  );
};

