'use client';

import { useEffect, useState } from 'react';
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
      <RegisterForm />
    </Layout>
  );
}

