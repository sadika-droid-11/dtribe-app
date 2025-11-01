import { useEffect } from 'react';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { MainStackParamList } from '@/types/navigation';

type NavigationProp = StackNavigationProp<MainStackParamList>;

/**
 * Hook to handle API network errors by navigating to the NetworkErrorScreen
 * 
 * @param error - The error object from an API call
 * @param enabled - Whether this hook is enabled (default: true)
 */
export const useNetworkErrorNavigation = (error: any, enabled: boolean = true) => {
  const navigation = useNavigation<NavigationProp>();
  
  useEffect(() => {
    if (!enabled || !error) return;
    
    // Check if it's a network error
    const isNetworkError = 
      // Check for fetch/axios network errors
      error.message === 'Network Error' ||
      error.message?.includes('Network error') ||
      error.message?.toLowerCase().includes('network request failed') ||
      // Check for specific error codes that indicate connection issues
      error.status === 'NETWORK_ERROR' ||
      error.code === 'NETWORK_ERROR' ||
      error.code === 'ENOTFOUND' ||
      error.code === 'ECONNREFUSED' ||
      error.code === 'ECONNABORTED' ||
      error.code === 'ETIMEDOUT';
    
    if (isNetworkError) {
      // Navigate to network error screen
      navigation.navigate('NetworkError', {
        // Pass any additional data you might need
        errorMessage: error.message,
      });
    }
  }, [error, navigation, enabled]);
};

/**
 * Function to check if an error is a network error
 * 
 * @param error - The error to check
 * @returns boolean - Whether the error is a network error
 */
export const isNetworkError = (error: any): boolean => {
  if (!error) return false;
  
  return (
    error.message === 'Network Error' ||
    error.message?.includes('Network error') ||
    error.message?.toLowerCase().includes('network request failed') ||
    error.status === 'NETWORK_ERROR' ||
    error.code === 'NETWORK_ERROR' ||
    error.code === 'ENOTFOUND' ||
    error.code === 'ECONNREFUSED' ||
    error.code === 'ECONNABORTED' ||
    error.code === 'ETIMEDOUT'
  );
};
