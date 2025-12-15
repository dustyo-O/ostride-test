import { NextRequest, NextResponse } from 'next/server';
import { TodoService } from '@/features/todo-management/api/todo-service';
import { AuthUtils } from '@/features/auth/lib/auth';

/**
 * GET /api/todos
 * Get all todos for authenticated user
 */
export async function GET(request: NextRequest) {
  try {
    // TODO: Extract and verify auth token
    // TODO: Get userId from token
    // TODO: Get query params (completed, search)
    // TODO: Call TodoService.getTodos
    // TODO: Return todos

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

/**
 * POST /api/todos
 * Create a new todo
 */
export async function POST(request: NextRequest) {
  try {
    // TODO: Extract and verify auth token
    // TODO: Get userId from token
    // TODO: Parse request body
    // TODO: Validate input
    // TODO: Call TodoService.createTodo
    // TODO: Return created todo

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

