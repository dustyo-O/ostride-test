'use client';

import { useEffect, useState } from 'react';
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
  const [isChecking, setIsChecking] = useState(true);

  useEffect(() => {
    // Check if user is already logged in
    const token = FetchUtils.getAuthToken();
    if (token) {
      router.push('/todos');
    } else {
      setIsChecking(false);
    }
  }, [router]);

  // Don't render until we've checked authentication
  if (isChecking) {
    return null;
  }

  return (
    <Layout>
      <LoginForm />
    </Layout>
  );
}

