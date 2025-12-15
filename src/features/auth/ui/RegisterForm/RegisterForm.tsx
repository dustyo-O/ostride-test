'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Box, Typography, Alert, Link as MuiLink } from '@mui/material';
import { Input } from '@/shared/ui/Input/Input';
import { Button } from '@/shared/ui/Button/Button';
import { FetchUtils } from '@/shared/lib/fetch-utils';
import { ValidationUtils } from '@/shared/lib/validation';

export const RegisterForm = () => {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    // Client-side validation
    if (!ValidationUtils.isValidEmail(email)) {
      setError('Invalid email format');
      return;
    }

    if (!ValidationUtils.isValidPassword(password)) {
      setError('Password must be at least 8 characters');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    setLoading(true);

    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || 'Registration failed');
        setLoading(false);
        return;
      }

      // Store token
      FetchUtils.setAuthToken(data.token);

      // Redirect to todos page
      router.push('/todos');
    } catch (err) {
      setError('An error occurred. Please try again.');
      setLoading(false);
    }
  };

  return (
    <Box
      component="form"
      onSubmit={handleSubmit}
      sx={{
        maxWidth: 400,
        margin: '0 auto',
        padding: 3,
      }}
      data-testid="register-form"
    >
      <Typography variant="h4" component="h1" gutterBottom align="center">
        Register
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }} data-testid="error-message">
          {error}
        </Alert>
      )}

      <Input
        type="email"
        label="Email"
        value={email}
        onChange={setEmail}
        required
        disabled={loading}
        data-testid="email-input"
      />

      <Input
        type="password"
        label="Password"
        value={password}
        onChange={setPassword}
        required
        disabled={loading}
        placeholder="Min 8 characters"
        data-testid="password-input"
      />

      <Input
        type="password"
        label="Confirm Password"
        value={confirmPassword}
        onChange={setConfirmPassword}
        required
        disabled={loading}
        data-testid="confirm-password-input"
      />

      <Box sx={{ mt: 2, mb: 2 }}>
        <Button type="submit" disabled={loading} data-testid="register-button">
          {loading ? 'Registering...' : 'Register'}
        </Button>
      </Box>

      <Typography align="center">
        Already have an account?{' '}
        <MuiLink href="/" data-testid="login-link">
          Login
        </MuiLink>
      </Typography>
    </Box>
  );
};

