/**
 * User repository - data access layer
 * Initially uses in-memory storage, will be replaced with Prisma
 */

import { User, CreateUserData } from '../model/types';

/**
 * In-memory user storage (temporary)
 */
let users: User[] = [];

export const UserRepository = {
  /**
   * Find user by email
   */
  async findByEmail(email: string): Promise<User | null> {
    // TODO: Implement user lookup by email
    return null;
  },

  /**
   * Find user by ID
   */
  async findById(id: string): Promise<User | null> {
    // TODO: Implement user lookup by ID
    return null;
  },

  /**
   * Create new user
   */
  async create(data: CreateUserData): Promise<User> {
    // TODO: Implement user creation
    const user: User = {
      id: '',
      email: data.email,
      passwordHash: data.passwordHash,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    return user;
  },

  /**
   * Clear all users (for testing)
   */
  async clearAll(): Promise<void> {
    users = [];
  },
};

