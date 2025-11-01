import axios, { AxiosInstance, AxiosResponse, AxiosError } from 'axios';
import { ApiResponse } from '@/types';
import { API_BASE_URL } from '@/constants/config';

// API Configuration
const API_TIMEOUT = 60000; // 60 seconds

// Type for logout callback function
type LogoutCallback = () => void;

class ApiService {
  private client: AxiosInstance;
  private logoutCallback: LogoutCallback | null = null;

  constructor() {
    this.client = axios.create({
      baseURL: API_BASE_URL,
      timeout: API_TIMEOUT,
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
    });

    // Request interceptor
    this.client.interceptors.request.use(
      (config) => {
        // Add authorization header to requests that require it
        return config;
      },
      (error) => {
        return Promise.reject(error);
      }
    );

    // Response interceptor
    this.client.interceptors.response.use(
      (response: AxiosResponse<ApiResponse>) => {
        return response;
      },
      (error: AxiosError) => {
        // Handle network errors
        if (!error.response) {
          throw new Error('Network error. Please check your internet connection.');
        }

        // Handle HTTP errors
        const status = error.response.status;
        switch (status) {
          case 400:
            throw new Error('Bad request. Please check your input.');
          case 401:
            // Handle authentication failures
            
            // Check if we have a token set but got 401 (expired/invalid token)
            if (this.hasAuthToken()) {
              this.handleAuthenticationFailure();
            }
            
            throw new Error('Unauthorized. Please sign in again.');
          case 403:
            throw new Error('Forbidden. You don\'t have permission to access this resource.');
          case 404:
            throw new Error('Resource not found.');
          case 500:
            // Try to extract any error message from the response
            const errorData = error.response.data;
            let errorMessage = 'Server error. Please try again later.';
            
            if (errorData && typeof errorData === 'object') {
              // Safely access message property
              errorMessage = (errorData as any).message || errorMessage;
            }
            
            throw new Error(errorMessage);
          default:
            throw new Error(`HTTP Error ${status}: ${error.response.statusText}`);
        }
      }
    );
  }

  // Generic GET method
  async get<T>(url: string, params?: any): Promise<ApiResponse<T>> {
    const response = await this.client.get<ApiResponse<T>>(url, { params });
    return response.data;
  }

  // Generic POST method
  async post<T>(url: string, data?: any, config?: any): Promise<ApiResponse<T>> {
    const response = await this.client.post<ApiResponse<T>>(url, data, config);
    return response.data;
  }

  // Generic PUT method
  async put<T>(url: string, data?: any): Promise<ApiResponse<T>> {
    const response = await this.client.put<ApiResponse<T>>(url, data);
    return response.data;
  }

  // Generic DELETE method
  async delete<T>(url: string): Promise<ApiResponse<T>> {
    const response = await this.client.delete<ApiResponse<T>>(url);
    return response.data;
  }

    // Set bearer token for authenticated requests
  setAuthToken(token: string) {
    this.client.defaults.headers.common['Authorization'] = `Bearer ${token}`;
  }

  // Remove bearer token (for logout)
  removeAuthToken() {
    delete this.client.defaults.headers.common['Authorization'];
  }

  // Check if auth token is set
  hasAuthToken(): boolean {
    return !!this.client.defaults.headers.common['Authorization'];
  }

  // Get current auth token (without the Bearer prefix)
  getAuthToken(): string | null {
    const authHeader = this.client.defaults.headers.common['Authorization'] as string;
    return authHeader ? authHeader.replace('Bearer ', '') : null;
  }

  // Set logout callback function (to be called from AuthContext)
  setLogoutCallback(callback: LogoutCallback) {
    this.logoutCallback = callback;
  }

  // Handle authentication failure by triggering logout
  private handleAuthenticationFailure() {
    // Remove the invalid token
    this.removeAuthToken();
    
    // Trigger logout if callback is available
    if (this.logoutCallback) {
      this.logoutCallback();
    }
  }

  // Method to manually trigger authentication check (useful for testing)
  triggerAuthenticationFailure() {
    this.handleAuthenticationFailure();
  }
}

// Create and export a singleton instance
export const apiService = new ApiService();
export default apiService;
