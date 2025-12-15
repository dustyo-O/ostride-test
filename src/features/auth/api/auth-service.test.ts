import { describe, it, expect, beforeEach, beforeAll } from 'vitest';
import { AuthService, AuthError } from './auth-service';
import { UserRepository } from '@/entities/user/api/user-repository';

// Force in-memory for tests
process.env.USE_PRISMA = 'false';

describe('AuthService', () => {
  beforeEach(async () => {
    // Clear all users before each test
    await UserRepository.clearAll();
  });

  describe('register', () => {
    it('should register new user with valid data', async () => {
      const result = await AuthService.register({
        email: 'newuser@example.com',
        password: 'password123',
      });

      expect(result.user).toBeDefined();
      expect(result.user.email).toBe('newuser@example.com');
      expect(result.token).toBeDefined();
      expect(typeof result.token).toBe('string');
    });

    it('should throw error for invalid email', async () => {
      await expect(
        AuthService.register({
          email: 'invalid-email',
          password: 'password123',
        })
      ).rejects.toThrow('Invalid email format');
    });

    it('should throw error for short password', async () => {
      await expect(
        AuthService.register({
          email: 'user@example.com',
          password: 'short',
        })
      ).rejects.toThrow('Password must be at least 8 characters');
    });

    it('should throw error if user already exists', async () => {
      await AuthService.register({
        email: 'existing@example.com',
        password: 'password123',
      });

      await expect(
        AuthService.register({
          email: 'existing@example.com',
          password: 'password123',
        })
      ).rejects.toThrow('User already exists');
    });

    it('should hash password before storing', async () => {
      const result = await AuthService.register({
        email: 'secure@example.com',
        password: 'mypassword',
      });

      const user = await UserRepository.findByEmail('secure@example.com');
      expect(user?.passwordHash).not.toBe('mypassword');
      expect(user?.passwordHash).toBeDefined();
    });
  });

  describe('login', () => {
    it('should login existing user with correct credentials', async () => {
      // First register a user
      await AuthService.register({
        email: 'login@example.com',
        password: 'password123',
      });

      // Then login
      const result = await AuthService.login({
        email: 'login@example.com',
        password: 'password123',
      });

      expect(result.user).toBeDefined();
      expect(result.user.email).toBe('login@example.com');
      expect(result.token).toBeDefined();
    });

    it('should throw error for non-existent user', async () => {
      await expect(
        AuthService.login({
          email: 'nonexistent@example.com',
          password: 'password123',
        })
      ).rejects.toThrow('Invalid credentials');
    });

    it('should throw error for wrong password', async () => {
      await AuthService.register({
        email: 'user@example.com',
        password: 'correctpassword',
      });

      await expect(
        AuthService.login({
          email: 'user@example.com',
          password: 'wrongpassword',
        })
      ).rejects.toThrow('Invalid credentials');
    });

    it('should throw error for missing email', async () => {
      await expect(
        AuthService.login({
          email: '',
          password: 'password123',
        })
      ).rejects.toThrow(AuthError);
    });

    it('should throw error for missing password', async () => {
      await expect(
        AuthService.login({
          email: 'user@example.com',
          password: '',
        })
      ).rejects.toThrow(AuthError);
    });
  });

  describe('verifyUser', () => {
    it('should verify valid token and return user data', async () => {
      const registered = await AuthService.register({
        email: 'verify@example.com',
        password: 'password123',
      });

      const verified = await AuthService.verifyUser(registered.token);

      expect(verified).not.toBeNull();
      expect(verified?.email).toBe('verify@example.com');
    });

    it('should return null for invalid token', () => {
      const verified = AuthService.verifyUser('invalid-token');

      expect(verified).resolves.toBeNull();
    });

    it('should return null for token of non-existent user', async () => {
      const registered = await AuthService.register({
        email: 'temp@example.com',
        password: 'password123',
      });

      // Delete the user
      await UserRepository.clearAll();

      const verified = await AuthService.verifyUser(registered.token);

      expect(verified).toBeNull();
    });
  });
});

