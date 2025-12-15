/**
 * User repository - data access layer
 * Initially uses in-memory storage, will be replaced with Prisma
 */

import { User, CreateUserData } from '../model/types';
import { randomUUID } from 'crypto';

/**
 * In-memory user storage (temporary)
 */
let users: User[] = [];

export const UserRepository = {
  /**
   * Find user by email
   */
  async findByEmail(email: string): Promise<User | null> {
    const user = users.find(u => u.email.toLowerCase() === email.toLowerCase());
    return user || null;
  },

  /**
   * Find user by ID
   */
  async findById(id: string): Promise<User | null> {
    const user = users.find(u => u.id === id);
    return user || null;
  },

  /**
   * Create new user
   */
  async create(data: CreateUserData): Promise<User> {
    const user: User = {
      id: randomUUID(),
      email: data.email,
      passwordHash: data.passwordHash,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    users.push(user);
    return user;
  },

  /**
   * Clear all users (for testing)
   */
  async clearAll(): Promise<void> {
    users = [];
  },
};

