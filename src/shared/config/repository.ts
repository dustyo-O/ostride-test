/**
 * Repository configuration
 * For now, always use Prisma in the app, in-memory for tests
 * Tests explicitly set USE_PRISMA=false before importing
 */

// Use Prisma by default for the app
export { UserRepositoryPrisma as UserRepository } from '@/entities/user/api/user-repository-prisma';
export { TodoRepositoryPrisma as TodoRepository } from '@/entities/todo/api/todo-repository-prisma';

