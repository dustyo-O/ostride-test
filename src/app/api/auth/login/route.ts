import { NextRequest, NextResponse } from 'next/server';
import { AuthService, AuthError } from '@/features/auth/api/auth-service';

/**
 * POST /api/auth/login
 * Login existing user
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const { email, password } = body;

    // Validate input
    if (!email || !password) {
      return NextResponse.json(
        { error: 'Email and password are required' },
        { status: 400 }
      );
    }

    // Call AuthService
    const result = await AuthService.login({ email, password });

    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    if (error instanceof AuthError) {
      return NextResponse.json(
        { error: error.message },
        { status: error.statusCode }
      );
    }

    console.error('Login error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

