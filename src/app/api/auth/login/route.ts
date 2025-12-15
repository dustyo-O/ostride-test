import { NextRequest, NextResponse } from 'next/server';
import { AuthService } from '@/features/auth/api/auth-service';

/**
 * POST /api/auth/login
 * Login existing user
 */
export async function POST(request: NextRequest) {
  try {
    // TODO: Implement login endpoint
    const body = await request.json();

    // TODO: Validate input
    // TODO: Call AuthService.login
    // TODO: Return user and token

    return NextResponse.json(
      { error: 'Not implemented' },
      { status: 501 }
    );
  } catch (error) {
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

