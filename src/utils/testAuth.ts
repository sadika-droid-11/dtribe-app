import { apiService } from '@/services/api';

/**
 * Test utilities for authentication functionality
 * These functions are for testing purposes only
 */

export const testAuthUtils = {
  /**
   * Test automatic logout by manually triggering authentication failure
   */
  triggerAuthFailure: () => {
    apiService.triggerAuthenticationFailure();
  },

  /**
   * Test by removing the Bearer token to simulate token expiration
   */
  simulateTokenExpiration: () => {
    apiService.removeAuthToken();
  },

  /**
   * Check if Bearer token is currently set
   */
  checkTokenStatus: () => {
    const hasToken = apiService.hasAuthToken();
    const token = apiService.getAuthToken();
    return { hasToken, token };
  }
};

// Export for development/testing purposes
if (__DEV__) {
  // Make available globally for console testing
  (global as any).testAuth = testAuthUtils;
}
