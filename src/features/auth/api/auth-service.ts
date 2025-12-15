/**
 * Authentication service - business logic layer
 */

import { UserRepository } from '@/entities/user/api/user-repository';
import { UserPublic } from '@/entities/user/model/types';
import { PasswordUtils } from '../lib/password';
import { AuthUtils } from '../lib/auth';
import { ValidationUtils } from '@/shared/lib/validation';

export type RegisterInput = {
  email: string;
  password: string;
};

export type LoginInput = {
  email: string;
  password: string;
};

export type AuthResponse = {
  user: UserPublic;
  token: string;
};

export class AuthError extends Error {
  constructor(
    message: string,
    public statusCode: number = 400
  ) {
    super(message);
    this.name = 'AuthError';
  }
}

export const AuthService = {
  /**
   * Register a new user
   */
  async register(input: RegisterInput): Promise<AuthResponse> {
    // Validate email format
    if (!ValidationUtils.isValidEmail(input.email)) {
      throw new AuthError('Invalid email format', 400);
    }

    // Validate password length
    if (!ValidationUtils.isValidPassword(input.password)) {
      throw new AuthError('Password must be at least 8 characters', 400);
    }

    // Check if user already exists
    const existingUser = await UserRepository.findByEmail(input.email);
    if (existingUser) {
      throw new AuthError('User already exists', 409);
    }

    // Hash password
    const passwordHash = await PasswordUtils.hash(input.password);

    // Create user
    const user = await UserRepository.create({
      email: input.email,
      passwordHash,
    });

    // Generate token
    const token = AuthUtils.generateToken({
      userId: user.id,
      email: user.email,
    });

    return {
      user: {
        id: user.id,
        email: user.email,
      },
      token,
    };
  },

  /**
   * Login existing user
   */
  async login(input: LoginInput): Promise<AuthResponse> {
    // Validate input
    if (!ValidationUtils.isRequired(input.email) || !ValidationUtils.isRequired(input.password)) {
      throw new AuthError('Email and password are required', 400);
    }

    // Find user by email
    const user = await UserRepository.findByEmail(input.email);
    if (!user) {
      throw new AuthError('Invalid credentials', 401);
    }

    // Verify password
    const isValidPassword = await PasswordUtils.compare(input.password, user.passwordHash);
    if (!isValidPassword) {
      throw new AuthError('Invalid credentials', 401);
    }

    // Generate token
    const token = AuthUtils.generateToken({
      userId: user.id,
      email: user.email,
    });

    return {
      user: {
        id: user.id,
        email: user.email,
      },
      token,
    };
  },

  /**
   * Verify user token and return user data
   */
  async verifyUser(token: string): Promise<UserPublic | null> {
    const payload = AuthUtils.verifyToken(token);
    if (!payload) {
      return null;
    }

    const user = await UserRepository.findById(payload.userId);
    if (!user) {
      return null;
    }

    return {
      id: user.id,
      email: user.email,
    };
  },
};

