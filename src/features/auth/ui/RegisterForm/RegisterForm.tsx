'use client';

import { useState } from 'react';
import { block } from '@/shared/lib/bem';
import { Input } from '@/shared/ui/Input/Input';
import { Button } from '@/shared/ui/Button/Button';
import './RegisterForm.module.css';

const b = block('register-form');

export const RegisterForm = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    // TODO: Implement registration logic
  };

  return (
    <form className={b()} onSubmit={handleSubmit}>
      <h1 className={b('title')}>Register</h1>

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

      <div className={b('field')}>
        <Input
          type="password"
          label="Confirm Password"
          value={confirmPassword}
          onChange={setConfirmPassword}
          required
        />
      </div>

      <Button type="submit" disabled={loading} className={b('submit')}>
        {loading ? 'Registering...' : 'Register'}
      </Button>

      <p className={b('link')}>
        Already have an account? <a href="/">Login</a>
      </p>
    </form>
  );
};

