import React, { useEffect, useState } from 'react';
import { NavigationContainer, DefaultTheme, DarkTheme } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import * as Linking from 'expo-linking';
import { useAuth } from '@/context';
import { useTheme } from '@/theme';
import { AuthNavigator } from './AuthNavigator';
import { DrawerNavigator } from './DrawerNavigator';
import { RootStackParamList } from '@/types';
import { LoadingScreen } from '@/components';
import AsyncStorage from '@react-native-async-storage/async-storage';

const Stack = createStackNavigator<RootStackParamList>();

const linking = {
  prefixes: ['dtribe://', Linking.createURL('/')],
  config: {
    screens: {
      Auth: 'auth',
      Main: 'main',
    },
  },
};

export const RootNavigator: React.FC = () => {
  const { state, checkLocationAndNavigate } = useAuth();
  const { theme, isDark } = useTheme();
  const [isCheckingLocation, setIsCheckingLocation] = useState(false);
  const [locationCheckComplete, setLocationCheckComplete] = useState(false);

  // Check location when app starts if user is authenticated
  useEffect(() => {
    const checkLocationOnAppStart = async () => {
      if (state.isAuthenticated && state.user?.isProfileComplete && !locationCheckComplete) {        
        setIsCheckingLocation(true);
        
        try {
          const locationResult = await checkLocationAndNavigate();
          
          // Store location check flag to prevent repeated checks
          await AsyncStorage.setItem('location_checked', 'true');
        } catch (error) {
          console.error('❌ Error checking location on app start:', error);
        } finally {
          setIsCheckingLocation(false);
          setLocationCheckComplete(true);
        }
      }
    };

    // Reset location check flag when user authentication changes
    if (!state.isAuthenticated) {
      setLocationCheckComplete(false);
      AsyncStorage.removeItem('location_checked');
    }

    checkLocationOnAppStart();
  }, [state.isAuthenticated, state.user?.isProfileComplete, locationCheckComplete, checkLocationAndNavigate]);

  // Debug authentication state with more detailed logging
  useEffect(() => {
  }, [state.isAuthenticated, state.user?.isProfileComplete, state.isLoading, state.user?.name]);

  // Debug theme changes
  useEffect(() => {

  }, [isDark, theme]);

  // Custom theme for React Navigation
  const navigationTheme = {
    ...isDark ? DarkTheme : DefaultTheme,
    colors: {
      ...isDark ? DarkTheme.colors : DefaultTheme.colors,
      primary: theme.colors.primary,
      background: theme.colors.background,
      card: theme.colors.card,
      text: theme.colors.text,
      border: theme.colors.border,
      notification: theme.colors.notification,
    },
  };

  if (state.isLoading || isCheckingLocation) {
    return <LoadingScreen />;
  }

  const isFullyAuthenticated = state.isAuthenticated && state.user?.isProfileComplete && !state.needsGetStarted;


  // Create a key that changes when auth state changes to force re-render
  const navigationKey = `${state.isAuthenticated}-${state.user?.isProfileComplete}-${state.needsAccountSetup}-${state.needsGetStarted}`;

  return (
    <NavigationContainer theme={navigationTheme} linking={linking}>
      <Stack.Navigator 
        key={navigationKey} // Force re-mount when auth state changes
        screenOptions={{ headerShown: false }}
      >
        {isFullyAuthenticated ? (
          <Stack.Screen 
            name="Main" 
            component={DrawerNavigator}
          />
        ) : (
          <Stack.Screen 
            name="Auth" 
            component={AuthNavigator}
          />
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
};
