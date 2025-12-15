/**
 * Validation utilities
 */

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_PASSWORD_LENGTH = 8;

export const ValidationUtils = {
  /**
   * Validate email format
   */
  isValidEmail(email: string): boolean {
    if (!email || typeof email !== 'string') {
      return false;
    }
    return EMAIL_REGEX.test(email.trim());
  },

  /**
   * Validate password strength (minimum 8 characters)
   */
  isValidPassword(password: string): boolean {
    if (!password || typeof password !== 'string') {
      return false;
    }
    return password.length >= MIN_PASSWORD_LENGTH;
  },

  /**
   * Validate required field
   */
  isRequired(value: string | null | undefined): boolean {
    if (value === null || value === undefined) {
      return false;
    }
    if (typeof value === 'string') {
      return value.trim().length > 0;
    }
    return false;
  },
};

