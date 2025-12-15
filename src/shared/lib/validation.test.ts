import { describe, it, expect } from 'vitest';
import { ValidationUtils } from './validation';

describe('ValidationUtils', () => {
  describe('isValidEmail', () => {
    it('should return true for valid email addresses', () => {
      expect(ValidationUtils.isValidEmail('test@example.com')).toBe(true);
      expect(ValidationUtils.isValidEmail('user.name@example.co.uk')).toBe(true);
      expect(ValidationUtils.isValidEmail('user+tag@example.com')).toBe(true);
    });

    it('should return false for invalid email addresses', () => {
      expect(ValidationUtils.isValidEmail('invalid')).toBe(false);
      expect(ValidationUtils.isValidEmail('invalid@')).toBe(false);
      expect(ValidationUtils.isValidEmail('@example.com')).toBe(false);
      expect(ValidationUtils.isValidEmail('invalid@.com')).toBe(false);
      expect(ValidationUtils.isValidEmail('')).toBe(false);
    });

    it('should handle edge cases', () => {
      expect(ValidationUtils.isValidEmail('  ')).toBe(false);
      expect(ValidationUtils.isValidEmail('test @example.com')).toBe(false);
    });
  });

  describe('isValidPassword', () => {
    it('should return true for passwords with 8 or more characters', () => {
      expect(ValidationUtils.isValidPassword('password')).toBe(true);
      expect(ValidationUtils.isValidPassword('12345678')).toBe(true);
      expect(ValidationUtils.isValidPassword('verylongpassword123')).toBe(true);
    });

    it('should return false for passwords with less than 8 characters', () => {
      expect(ValidationUtils.isValidPassword('short')).toBe(false);
      expect(ValidationUtils.isValidPassword('1234567')).toBe(false);
      expect(ValidationUtils.isValidPassword('')).toBe(false);
    });

    it('should handle edge cases', () => {
      expect(ValidationUtils.isValidPassword('exactly8')).toBe(true);
      expect(ValidationUtils.isValidPassword('       ')).toBe(false); // 7 spaces
      expect(ValidationUtils.isValidPassword('        ')).toBe(true); // 8 spaces
    });
  });

  describe('isRequired', () => {
    it('should return true for non-empty strings', () => {
      expect(ValidationUtils.isRequired('hello')).toBe(true);
      expect(ValidationUtils.isRequired('test')).toBe(true);
    });

    it('should return false for empty or whitespace strings', () => {
      expect(ValidationUtils.isRequired('')).toBe(false);
      expect(ValidationUtils.isRequired('   ')).toBe(false);
      expect(ValidationUtils.isRequired('\t\n')).toBe(false);
    });

    it('should return false for null and undefined', () => {
      expect(ValidationUtils.isRequired(null)).toBe(false);
      expect(ValidationUtils.isRequired(undefined)).toBe(false);
    });
  });
});

