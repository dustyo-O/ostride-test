import { NextRequest, NextResponse } from 'next/server';
import { TodoService, TodoError } from '@/features/todo-management/api/todo-service';
import { AuthUtils } from '@/features/auth/lib/auth';

/**
 * GET /api/todos
 * Get all todos for authenticated user
 */
export async function GET(request: NextRequest) {
  try {
    // Extract and verify auth token
    const authHeader = request.headers.get('Authorization');
    const token = AuthUtils.extractTokenFromHeader(authHeader);

    if (!token) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const payload = AuthUtils.verifyToken(token);
    if (!payload) {
      return NextResponse.json(
        { error: 'Invalid token' },
        { status: 401 }
      );
    }

    // Get query params for filtering
    const { searchParams } = new URL(request.url);
    const completedParam = searchParams.get('completed');
    const search = searchParams.get('search') || undefined;

    const completed = completedParam === 'true' ? true :
                      completedParam === 'false' ? false :
                      undefined;

    // Get todos
    const todos = await TodoService.getTodos(payload.userId, { completed, search });

    return NextResponse.json({ todos }, { status: 200 });
  } catch (error) {
    console.error('Get todos error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

/**
 * POST /api/todos
 * Create a new todo
 */
export async function POST(request: NextRequest) {
  try {
    // Extract and verify auth token
    const authHeader = request.headers.get('Authorization');
    const token = AuthUtils.extractTokenFromHeader(authHeader);

    if (!token) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const payload = AuthUtils.verifyToken(token);
    if (!payload) {
      return NextResponse.json(
        { error: 'Invalid token' },
        { status: 401 }
      );
    }

    // Parse request body
    const body = await request.json();
    const { title, description } = body;

    // Create todo
    const todo = await TodoService.createTodo({
      title,
      description,
      userId: payload.userId,
    });

    return NextResponse.json({ todo }, { status: 201 });
  } catch (error) {
    if (error instanceof TodoError) {
      return NextResponse.json(
        { error: error.message },
        { status: error.statusCode }
      );
    }

    console.error('Create todo error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

