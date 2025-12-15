/**
 * JWT authentication utilities
 */

import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'default-secret-change-this';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';

export type JwtPayload = {
  userId: string;
  email: string;
};

export const AuthUtils = {
  /**
   * Generate JWT token
   */
  generateToken(payload: JwtPayload): string {
    // TODO: Implement token generation
    return '';
  },

  /**
   * Verify JWT token
   */
  verifyToken(token: string): JwtPayload | null {
    // TODO: Implement token verification
    return null;
  },

  /**
   * Extract token from Authorization header
   */
  extractTokenFromHeader(authHeader: string | null): string | null {
    // TODO: Implement token extraction from "Bearer <token>"
    return null;
  },
};

