'use client';

import { block } from '@/shared/lib/bem';
import { Header } from '../Header/Header';
import './Layout.module.css';

const b = block('layout');

export type LayoutProps = {
  children: React.ReactNode;
  user?: { email: string } | null;
  onLogout?: () => void;
};

export const Layout = ({ children, user = null, onLogout }: LayoutProps) => {
  // TODO: Implement layout component with BEM classes

  return (
    <div className={b()}>
      <div className={b('header')}>
        <Header user={user} onLogout={onLogout} />
      </div>

      <main className={b('main')}>{children}</main>

      <footer className={b('footer')}>
        <p>&copy; 2024 TODO App</p>
      </footer>
    </div>
  );
};

