import { NextRequest, NextResponse } from 'next/server';
import { TodoService, TodoError } from '@/features/todo-management/api/todo-service';
import { AuthUtils } from '@/features/auth/lib/auth';

type RouteContext = {
  params: Promise<{
    id: string;
  }>;
};

/**
 * GET /api/todos/[id]
 * Get single todo by ID
 */
export async function GET(request: NextRequest, context: RouteContext) {
  try {
    const { id } = await context.params;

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

    // Get todo (service verifies ownership)
    const todo = await TodoService.getTodoById(id, payload.userId);

    if (!todo) {
      return NextResponse.json(
        { error: 'Todo not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ todo }, { status: 200 });
  } catch (error) {
    if (error instanceof TodoError) {
      return NextResponse.json(
        { error: error.message },
        { status: error.statusCode }
      );
    }

    console.error('Get todo error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

/**
 * PUT /api/todos/[id]
 * Update todo by ID
 */
export async function PUT(request: NextRequest, context: RouteContext) {
  try {
    const { id } = await context.params;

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

    // Update todo (service verifies ownership)
    const todo = await TodoService.updateTodo(id, payload.userId, body);

    return NextResponse.json({ todo }, { status: 200 });
  } catch (error) {
    if (error instanceof TodoError) {
      return NextResponse.json(
        { error: error.message },
        { status: error.statusCode }
      );
    }

    console.error('Update todo error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/todos/[id]
 * Delete todo by ID
 */
export async function DELETE(request: NextRequest, context: RouteContext) {
  try {
    const { id } = await context.params;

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

    // Delete todo (service verifies ownership)
    await TodoService.deleteTodo(id, payload.userId);

    return NextResponse.json(
      { message: 'Todo deleted successfully' },
      { status: 200 }
    );
  } catch (error) {
    if (error instanceof TodoError) {
      return NextResponse.json(
        { error: error.message },
        { status: error.statusCode }
      );
    }

    console.error('Delete todo error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

