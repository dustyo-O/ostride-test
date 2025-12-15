/**
 * User entity types
 */

export type User = {
  id: string;
  email: string;
  passwordHash: string;
  createdAt: Date;
  updatedAt: Date;
};

export type UserPublic = {
  id: string;
  email: string;
};

export type CreateUserData = {
  email: string;
  passwordHash: string;
};

