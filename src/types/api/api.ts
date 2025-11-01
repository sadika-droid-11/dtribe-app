// Base API Types
export interface ApiError {
  code: string | null;
  description: string;
}

export interface ApiResponse<T = any> {
  status: number;
  message: string;
  data: T | null;
  errors?: ApiError[];
}

// Generic API Success Response
export interface ApiSuccessResponse<T> extends ApiResponse<T> {
  status: 0;
  data: T;
}

// Generic API Error Response
export interface ApiErrorResponse extends ApiResponse<null> {
  status: number;
  data: null;
  errors: ApiError[];
}
