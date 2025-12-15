'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { RegisterForm } from '@/features/auth/ui/RegisterForm/RegisterForm';
import { Layout } from '@/widgets/Layout/Layout';
import { FetchUtils } from '@/shared/lib/fetch-utils';

/**
 * Registration page
 * Redirects to /todos if already authenticated
 */
export default function RegisterPage() {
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
      <RegisterForm />
    </Layout>
  );
}

