'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { LoginForm } from '@/features/auth/ui/LoginForm/LoginForm';
import { Layout } from '@/widgets/Layout/Layout';
import { FetchUtils } from '@/shared/lib/fetch-utils';

/**
 * Home page - Login
 * Redirects to /todos if already authenticated
 */
export default function HomePage() {
  const router = useRouter();

  useEffect(() => {
    // Check if user is already logged in
    const token = FetchUtils.getAuthToken();
    if (token) {
      router.push('/todos');
    }
  }, [router]);

  return (
    <Layout>
      <LoginForm />
    </Layout>
  );
}

