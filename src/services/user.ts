import { apiService } from './api';

// Types for user-related API responses
export interface UsernameCheckResponse {
  isAvailable: boolean;
  message?: string;
  status: number;
  data?: any;
  errors?: string[];
}

// User service class
export class UserService {
  /**
   * Check if a username is available
   * @param username - The username to check
   * @returns Promise with availability status
   */
  static async checkUsernameAvailability(username: string): Promise<UsernameCheckResponse> {
    try {
      if (!username || username.trim().length === 0) {
        return {
          isAvailable: false,
          message: 'Username cannot be empty',
          status: 400
        };
      }

      // Clean the username - remove spaces and convert to lowercase
      const cleanUsername = username.trim().toLowerCase();

      // Verify that auth token is set
      if (!apiService.hasAuthToken()) {
        // Return authentication error - the API service will handle logout
        throw new Error('Authentication token missing - user will be logged out automatically');
      }

      try {
        const response = await apiService.get<any>(`/User/GetUsername/${encodeURIComponent(cleanUsername)}`);

        // If we get a successful response with user data, username is taken
        if (
          response &&
          (response.status === 1 || (Array.isArray(response.errors) && response.errors.length > 0))
        ) {
          return {
            isAvailable: false,
            message: response.errors?.[0].description || 'Username is already taken',
            status: 200,
            data: response.data
          };
        }

        // If we get here, assume username is available
        return {
          isAvailable: true,
          message: 'Username is available',
          status: 200,
          data: response.data
        };

      } catch (apiError: any) {
        // Check if it's a 404 (not found) or 401 (unauthorized)
        if (apiError.response?.status === 404) {
          // Username not found means it's available
          return {
            isAvailable: true,
            message: 'Username is available',
            status: 200
          };
        }
        
        if (apiError.response?.status === 401) {
          // Authentication required - token might be missing or expired
          // Let this error bubble up to trigger automatic logout via API service
          throw apiError;
        }
        
        throw apiError;
      }

    } catch (error) {
      
      // Network or other errors - assume unavailable for safety
      return {
        isAvailable: false,
        message: error instanceof Error ? error.message : 'Failed to check username availability',
        status: 500
      };
    }
  }

  /**
   * Validate username format
   * @param username - The username to validate
   * @returns Validation result with message
   */
  static validateUsernameFormat(username: string): { isValid: boolean; message?: string } {
    if (!username || username.trim().length === 0) {
      return { isValid: false, message: 'Username is required' };
    }

    const cleanUsername = username.trim();

    // Check minimum length
    if (cleanUsername.length < 3) {
      return { isValid: false, message: 'Username must be at least 3 characters long' };
    }

    // Check maximum length
    if (cleanUsername.length > 30) {
      return { isValid: false, message: 'Username must be less than 30 characters' };
    }

    // Check for valid characters (alphanumeric, underscore, dot, hyphen)
    const validUsernameRegex = /^[a-zA-Z0-9._-]+$/;
    if (!validUsernameRegex.test(cleanUsername)) {
      return { isValid: false, message: 'Username can only contain letters, numbers, dots, underscores, and hyphens' };
    }

    // Check that it doesn't start or end with special characters
    const startsEndsWithSpecial = /^[._-]|[._-]$/;
    if (startsEndsWithSpecial.test(cleanUsername)) {
      return { isValid: false, message: 'Username cannot start or end with dots, underscores, or hyphens' };
    }

    // Check for consecutive special characters
    const consecutiveSpecial = /[._-]{2,}/;
    if (consecutiveSpecial.test(cleanUsername)) {
      return { isValid: false, message: 'Username cannot have consecutive special characters' };
    }

    return { isValid: true };
  }
}

// Export convenience functions
export const checkUsernameAvailability = UserService.checkUsernameAvailability;
export const validateUsernameFormat = UserService.validateUsernameFormat;
