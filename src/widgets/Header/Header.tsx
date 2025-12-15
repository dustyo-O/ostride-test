'use client';

import { block } from '@/shared/lib/bem';
import { Button } from '@/shared/ui/Button/Button';
import './Header.module.css';

const b = block('header');

export type HeaderProps = {
  user: { email: string } | null;
  onLogout?: () => void;
};

export const Header = ({ user, onLogout }: HeaderProps) => {
  // TODO: Implement header component with BEM classes

  return (
    <header className={b()}>
      <div className={b('logo')}>
        <h1>TODO App</h1>
      </div>

      {user && (
        <nav className={b('nav')}>
          <span className={b('user')}>{user.email}</span>
          {onLogout && (
            <Button size="small" onClick={onLogout} className={b('logout')}>
              Logout
            </Button>
          )}
        </nav>
      )}
    </header>
  );
};

