import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import {
  WelcomeScreen,
  OnboardingScreen,
  MobileEntryScreen,
  OTPVerificationScreen,
  LocationEnableScreen,
  AccountCreationScreen,
  GetStartedScreen,
} from '@/screens/auth';
import { TermsWebViewScreen } from '@/screens/common/TermsWebViewScreen';
import { AuthStackParamList } from '@/types';
import { useAuth } from '@/context';

const Stack = createStackNavigator<AuthStackParamList>();

export const AuthNavigator: React.FC = () => {
  const { state } = useAuth();
  
  // Determine initial route based on onboarding completion and account setup needs
  let initialRouteName: keyof AuthStackParamList;
  let reasoning: string;
  
  if (state.needsAccountSetup === true) {
    // User has inactive account and needs account setup
    initialRouteName = 'AccountCreation';
    reasoning = 'Account setup needed (inactive account)';
  } else if (state.needsGetStarted === true) {
    // User just completed account creation and needs to see GetStarted
    initialRouteName = 'GetStarted';
    reasoning = 'GetStarted needed (just completed account creation)';
  } else if (!state.hasCompletedOnboarding) {
    // User hasn't completed onboarding
    initialRouteName = 'Welcome';
    reasoning = 'Onboarding incomplete';
  } else {
    // Default to mobile entry for returning users
    initialRouteName = 'MobileEntry';
    reasoning = 'Default mobile entry (returning user)';
  }

  // Create a key that changes when needsAccountSetup or needsGetStarted changes to force remount with correct initial route
  const navigatorKey = `auth-${state.needsAccountSetup}-${state.needsGetStarted}-${state.hasCompletedOnboarding}`;

  return (
    <Stack.Navigator
      key={navigatorKey} // Force remount when account setup status changes
      initialRouteName={initialRouteName}
      screenOptions={{
        headerShown: false,
        gestureEnabled: true,
        cardStyleInterpolator: ({ current, layouts }) => {
          return {
            cardStyle: {
              transform: [
                {
                  translateX: current.progress.interpolate({
                    inputRange: [0, 1],
                    outputRange: [layouts.screen.width, 0],
                  }),
                },
              ],
            },
          };
        },
      }}
    >
      <Stack.Screen name="Welcome" component={WelcomeScreen} />
      <Stack.Screen name="Onboarding" component={OnboardingScreen} />
      <Stack.Screen name="MobileEntry" component={MobileEntryScreen} />
      <Stack.Screen name="OTPVerification" component={OTPVerificationScreen} />
      <Stack.Screen name="LocationEnable" component={LocationEnableScreen} />
      <Stack.Screen name="AccountCreation" component={AccountCreationScreen} />
  <Stack.Screen name="Terms" component={TermsWebViewScreen} />
      <Stack.Screen name="GetStarted" component={GetStartedScreen} />
    </Stack.Navigator>
  );
};