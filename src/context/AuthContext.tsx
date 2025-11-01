import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { User, UserData, AppState } from '@/types';
import { getLocationIfAvailable, LocationData } from '@/utils/locationUtils';
import { apiService } from '@/services/api';

interface AuthContextType {
  state: AppState;
  signIn: (phoneNumber: string) => Promise<void>;
  signInWithApiData: (userData: UserData, token: string) => Promise<void>;
  signOut: () => Promise<void>;
  updateUser: (userData: Partial<User>) => Promise<void>;
  completeOnboarding: () => Promise<void>;
  setLoading: (loading: boolean) => void;
  checkLocationAndNavigate: () => Promise<{ 
    hasLocation: boolean; 
    location?: LocationData; 
    shouldNavigateToLocationScreen: boolean 
  }>;
  markOnboardingCompleted: () => Promise<void>;
  resetOnboarding: () => Promise<void>; // For testing/development
  markGetStartedNeeded: () => Promise<void>; // Set when account creation completes
  markGetStartedCompleted: () => Promise<void>; // Set when GetStarted screen completes
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: React.ReactNode;
}

const USER_STORAGE_KEY = 'user_data';
const AUTH_STORAGE_KEY = 'is_authenticated';
const TOKEN_STORAGE_KEY = 'auth_token';
const API_USER_DATA_KEY = 'api_user_data';
const ONBOARDING_COMPLETED_KEY = 'onboarding_completed';

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [state, setState] = useState<AppState>({
    isAuthenticated: false,
    user: null,
    isLoading: true,
    theme: 'system',
    language: 'en',
    hasCompletedOnboarding: false,
    needsAccountSetup: false,
    needsGetStarted: false,
  });

  // Register logout callback with apiService
  useEffect(() => {
    apiService.setLogoutCallback(() => {
      handleAutoLogout();
    });
  }, []);

  useEffect(() => {
    loadAuthState();
  }, []);

  const loadAuthState = async () => {
    try {
      const [isAuthenticated, userData, onboardingCompleted, token] = await Promise.all([
        AsyncStorage.getItem(AUTH_STORAGE_KEY),
        AsyncStorage.getItem(USER_STORAGE_KEY),
        AsyncStorage.getItem(ONBOARDING_COMPLETED_KEY),
        AsyncStorage.getItem(TOKEN_STORAGE_KEY),
      ]);

      // Set auth token on apiService if available
      if (token && isAuthenticated === 'true') {
        apiService.setAuthToken(token);
      }

      setState(prev => ({
        ...prev,
        isAuthenticated: isAuthenticated === 'true',
        user: userData ? JSON.parse(userData) : null,
        hasCompletedOnboarding: onboardingCompleted === 'true',
        isLoading: false,
      }));
    } catch (error) {
      console.error('Error loading auth state:', error);
      setState(prev => ({ 
        ...prev, 
        isLoading: false 
      }));
    }
  };

  // Handle automatic logout triggered by authentication failures
  const handleAutoLogout = async () => {
    try {
      
      // Remove auth data but preserve onboarding completion status
      await Promise.all([
        AsyncStorage.removeItem(AUTH_STORAGE_KEY),
        AsyncStorage.removeItem(USER_STORAGE_KEY),
        AsyncStorage.removeItem(TOKEN_STORAGE_KEY),
        AsyncStorage.removeItem(API_USER_DATA_KEY),
      ]);

      setState(prev => ({
        ...prev,
        isAuthenticated: false,
        user: null,
        isLoading: false,
        needsAccountSetup: false, // Reset account setup flag to navigate to MobileEntry
        needsGetStarted: false, // Reset GetStarted flag
        // Keep hasCompletedOnboarding status
      }));
      
    } catch (error) {
      console.error('Error during auto-logout:', error);
    }
  };

  const signIn = async (phoneNumber: string) => {
    try {
      setLoading(true);
      
      // Create new user with incomplete profile initially
      const newUser: User = {
        id: Date.now().toString(),
        phoneNumber,
        createdAt: new Date(),
        isProfileComplete: false, // Profile is not complete initially
      };

      await AsyncStorage.setItem(AUTH_STORAGE_KEY, 'true');
      await AsyncStorage.setItem(USER_STORAGE_KEY, JSON.stringify(newUser));

      setState(prev => ({
        ...prev,
        isAuthenticated: true,
        user: newUser,
        isLoading: false,
      }));
    } catch (error) {
      console.error('Error signing in:', error);
      setLoading(false);
      throw error;
    }
  };

  const signInWithApiData = async (userData: UserData, token: string) => {
    try {
      setLoading(true);
      
      // Set the API auth token
      apiService.setAuthToken(token);
      
      // Convert API user data to our User type
      const newUser: User = {
        id: userData.userID,
        phoneNumber: userData.mobileNumber,
        name: userData.fullName,
        email: userData.email || undefined,
        avatar: userData.userImageURL || undefined,
        createdAt: new Date(),
        isProfileComplete: userData.accountStatus?.toLowerCase() === 'active',
        lastLoginAt: new Date(),
        preferences: {
          theme: 'system',
          language: userData.language || 'en',
          notifications: {
            pushNotifications: userData.isNotification,
            emailNotifications: false,
            smsNotifications: false,
            marketingEmails: false,
          },
          privacy: {
            profileVisibility: 'public',
            allowLocationTracking: true,
            allowDataCollection: true,
          }
        }
      };

      // Store authentication data
      await Promise.all([
        AsyncStorage.setItem(AUTH_STORAGE_KEY, 'true'),
        AsyncStorage.setItem(USER_STORAGE_KEY, JSON.stringify(newUser)),
        AsyncStorage.setItem(TOKEN_STORAGE_KEY, token),
        AsyncStorage.setItem(API_USER_DATA_KEY, JSON.stringify(userData)),
      ]);

      setState(prev => ({
        ...prev,
        isAuthenticated: true,
        user: newUser,
        isLoading: false,
        needsAccountSetup: userData.accountStatus?.toLowerCase() === 'inactive',
      }));


    } catch (error) {
      console.error('Error signing in with API data:', error);
      setLoading(false);
      throw error;
    }
  };

  const checkLocationAndNavigate = async () => {
    try {
      
      const location = await getLocationIfAvailable();
      
      if (location) {
        return {
          hasLocation: true,
          location,
          shouldNavigateToLocationScreen: false
        };
      } else {
        return {
          hasLocation: false,
          shouldNavigateToLocationScreen: true
        };
      }
    } catch (error) {
      console.error('Error checking location:', error);
      return {
        hasLocation: false,
        shouldNavigateToLocationScreen: true
      };
    }
  };

  const signOut = async () => {
    try {
      // Remove auth token from apiService
      apiService.removeAuthToken();
      
      // Remove auth and user data but keep onboarding completion status
      await Promise.all([
        AsyncStorage.removeItem(AUTH_STORAGE_KEY),
        AsyncStorage.removeItem(USER_STORAGE_KEY),
        AsyncStorage.removeItem(TOKEN_STORAGE_KEY),
        AsyncStorage.removeItem(API_USER_DATA_KEY),
      ]);

      setState(prev => ({
        ...prev,
        isAuthenticated: false,
        user: null,
        needsAccountSetup: false, // Reset account setup flag to navigate to MobileEntry
        needsGetStarted: false, // Reset GetStarted flag
        // Keep hasCompletedOnboarding: true so user goes directly to MobileEntry
      }));
      
    } catch (error) {
      console.error('Error signing out:', error);
      throw error;
    }
  };

  const markOnboardingCompleted = async () => {
    try {
      await AsyncStorage.setItem(ONBOARDING_COMPLETED_KEY, 'true');
      setState(prev => ({
        ...prev,
        hasCompletedOnboarding: true,
      }));
    } catch (error) {
      console.error('Error marking onboarding as completed:', error);
      throw error;
    }
  };

  const resetOnboarding = async () => {
    try {
      await AsyncStorage.removeItem(ONBOARDING_COMPLETED_KEY);
      setState(prev => ({
        ...prev,
        hasCompletedOnboarding: false,
      }));
    } catch (error) {
      console.error('Error resetting onboarding:', error);
      throw error;
    }
  };

  const markGetStartedNeeded = async () => {
    try {
      setState(prev => ({
        ...prev,
        needsGetStarted: true,
      }));
    } catch (error) {
      console.error('Error marking GetStarted as needed:', error);
      throw error;
    }
  };

  const markGetStartedCompleted = async () => {
    try {
      setState(prev => ({
        ...prev,
        needsGetStarted: false,
      }));
    } catch (error) {
      console.error('Error marking GetStarted as completed:', error);
      throw error;
    }
  };

  const updateUser = async (userData: Partial<User>) => {
    try {
      if (!state.user) {
        console.error('Attempted to update user but no user found in state');
        throw new Error('No user found');
      }

      const updatedUser = { ...state.user, ...userData };
      await AsyncStorage.setItem(USER_STORAGE_KEY, JSON.stringify(updatedUser));

      setState(prev => ({
        ...prev,
        user: updatedUser,
      }));
    
    } catch (error) {
      console.error('Error updating user:', error);
      throw error;
    }
  };

  const completeOnboarding = async () => {
    if (state.user) {
      await updateUser({ isProfileComplete: true });
    }
  };

  const setLoading = (loading: boolean) => {
    setState(prev => ({ ...prev, isLoading: loading }));
  };

  const value: AuthContextType = {
    state,
    signIn,
    signInWithApiData,
    signOut,
    updateUser,
    completeOnboarding,
    setLoading,
    checkLocationAndNavigate,
    markOnboardingCompleted,
    resetOnboarding,
    markGetStartedNeeded,
    markGetStartedCompleted,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
