import { describe, it, expect } from 'vitest';
import { AuthUtils } from './auth';

describe('AuthUtils', () => {
  describe('generateToken', () => {
    it('should generate a valid JWT token', () => {
      const payload = {
        userId: 'user-123',
        email: 'test@example.com',
      };

      const token = AuthUtils.generateToken(payload);

      expect(token).toBeDefined();
      expect(typeof token).toBe('string');
      expect(token.split('.')).toHaveLength(3); // JWT has 3 parts
    });

    it('should encode payload correctly', () => {
      const payload = {
        userId: 'user-456',
        email: 'another@example.com',
      };

      const token = AuthUtils.generateToken(payload);
      const verified = AuthUtils.verifyToken(token);

      expect(verified).not.toBeNull();
      expect(verified?.userId).toBe('user-456');
      expect(verified?.email).toBe('another@example.com');
    });
  });

  describe('verifyToken', () => {
    it('should verify valid token', () => {
      const payload = {
        userId: 'user-789',
        email: 'verify@example.com',
      };

      const token = AuthUtils.generateToken(payload);
      const verified = AuthUtils.verifyToken(token);

      expect(verified).not.toBeNull();
      expect(verified?.userId).toBe('user-789');
      expect(verified?.email).toBe('verify@example.com');
    });

    it('should return null for invalid token', () => {
      const invalidToken = 'invalid.token.here';
      const verified = AuthUtils.verifyToken(invalidToken);

      expect(verified).toBeNull();
    });

    it('should return null for expired token', () => {
      // Create a token that expired in the past
      const expiredToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiJ0ZXN0IiwiZW1haWwiOiJ0ZXN0QHRlc3QuY29tIiwiaWF0IjoxNjAwMDAwMDAwLCJleHAiOjE2MDAwMDAwMDB9.invalid';
      const verified = AuthUtils.verifyToken(expiredToken);

      expect(verified).toBeNull();
    });

    it('should return null for malformed token', () => {
      expect(AuthUtils.verifyToken('')).toBeNull();
      expect(AuthUtils.verifyToken('not-a-token')).toBeNull();
      expect(AuthUtils.verifyToken('only.two')).toBeNull();
    });
  });

  describe('extractTokenFromHeader', () => {
    it('should extract token from valid Bearer header', () => {
      const authHeader = 'Bearer abc123token';
      const token = AuthUtils.extractTokenFromHeader(authHeader);

      expect(token).toBe('abc123token');
    });

    it('should return null for invalid header format', () => {
      expect(AuthUtils.extractTokenFromHeader('InvalidFormat token')).toBeNull();
      expect(AuthUtils.extractTokenFromHeader('token')).toBeNull();
      expect(AuthUtils.extractTokenFromHeader('')).toBeNull();
    });

    it('should return null for null header', () => {
      expect(AuthUtils.extractTokenFromHeader(null)).toBeNull();
    });

    it('should handle Bearer with multiple spaces', () => {
      expect(AuthUtils.extractTokenFromHeader('Bearer  token')).toBeNull();
    });
  });
});

