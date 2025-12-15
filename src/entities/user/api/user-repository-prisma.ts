/**
 * User repository - Prisma implementation
 */

import { prisma } from '@/shared/lib/prisma';
import { User, CreateUserData } from '../model/types';

export const UserRepositoryPrisma = {
  /**
   * Find user by email
   */
  async findByEmail(email: string): Promise<User | null> {
    const user = await prisma.user.findUnique({
      where: { email: email.toLowerCase() },
    });

    return user;
  },

  /**
   * Find user by ID
   */
  async findById(id: string): Promise<User | null> {
    const user = await prisma.user.findUnique({
      where: { id },
    });

    return user;
  },

  /**
   * Create new user
   */
  async create(data: CreateUserData): Promise<User> {
    const user = await prisma.user.create({
      data: {
        email: data.email,
        passwordHash: data.passwordHash,
      },
    });

    return user;
  },

  /**
   * Clear all users (for testing)
   */
  async clearAll(): Promise<void> {
    await prisma.user.deleteMany();
  },

  /**
   * Disconnect Prisma client
   */
  async disconnect(): Promise<void> {
    await prisma.$disconnect();
  },
};

