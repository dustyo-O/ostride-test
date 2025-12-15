'use client';

import { useState } from 'react';
import { block } from '@/shared/lib/bem';
import { Input } from '@/shared/ui/Input/Input';
import { Button } from '@/shared/ui/Button/Button';
import './LoginForm.module.css';

const b = block('login-form');

export const LoginForm = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    // TODO: Implement login logic
  };

  return (
    <form className={b()} onSubmit={handleSubmit}>
      <h1 className={b('title')}>Login</h1>

      {error && <div className={b('error')}>{error}</div>}

      <div className={b('field')}>
        <Input
          type="email"
          label="Email"
          value={email}
          onChange={setEmail}
          required
        />
      </div>

      <div className={b('field')}>
        <Input
          type="password"
          label="Password"
          value={password}
          onChange={setPassword}
          required
        />
      </div>

      <Button type="submit" disabled={loading} className={b('submit')}>
        {loading ? 'Logging in...' : 'Login'}
      </Button>

      <p className={b('link')}>
        Don&apos;t have an account? <a href="/register">Register</a>
      </p>
    </form>
  );
};

