/**
 * Common API types
 */

export type ApiResponse<T> = {
  data?: T;
  error?: string;
  message?: string;
};

export type ApiError = {
  error: string;
  statusCode: number;
};

export type PaginationParams = {
  page?: number;
  limit?: number;
};

export type FilterParams = {
  completed?: boolean;
  search?: string;
};

