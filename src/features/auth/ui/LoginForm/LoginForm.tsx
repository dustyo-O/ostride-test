'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Box, Typography, Alert, Link as MuiLink } from '@mui/material';
import { Input } from '@/shared/ui/Input/Input';
import { Button } from '@/shared/ui/Button/Button';
import { FetchUtils } from '@/shared/lib/fetch-utils';

export const LoginForm = () => {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!email || !password) {
      setError('Email and password are required');
      return;
    }

    setLoading(true);

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || 'Login failed');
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
      data-testid="login-form"
    >
      <Typography variant="h4" component="h1" gutterBottom align="center">
        Login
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
        data-testid="password-input"
      />

      <Box sx={{ mt: 2, mb: 2 }}>
        <Button type="submit" disabled={loading} data-testid="login-button">
          {loading ? 'Logging in...' : 'Login'}
        </Button>
      </Box>

      <Typography align="center">
        Don&apos;t have an account?{' '}
        <MuiLink href="/register" data-testid="register-link">
          Register
        </MuiLink>
      </Typography>
    </Box>
  );
};

