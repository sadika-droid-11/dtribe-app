import React, { useEffect } from 'react';
import { View, ActivityIndicator, StyleSheet, useColorScheme } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { PaperProvider } from 'react-native-paper';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import * as Font from 'expo-font';
import {
  LexendDeca_400Regular,
  LexendDeca_500Medium, 
  LexendDeca_700Bold,
  LexendDeca_300Light,
} from '@expo-google-fonts/lexend-deca';
import '@/localization/i18n';

import { ThemeProvider } from '@/theme';
import { AuthProvider } from '@/context';
import { RootNavigator } from '@/navigation';
import { ToastContainer } from '@/components';

// Create a client
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 2,
      staleTime: 5 * 60 * 1000, // 5 minutes
      refetchOnWindowFocus: false,
    },
    mutations: {
      retry: 1,
    },
  },
});

// Simple loading component that adapts to system theme
const SimpleLoadingScreen = () => {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  
  return (
    <View style={[
      styles.loadingContainer,
      { backgroundColor: isDark ? '#000000' : '#FFFFFF' }
    ]}>
      <ActivityIndicator size="large" color="#FAC407" />
    </View>
  );
};

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default function App() {
  const [fontsLoaded, setFontsLoaded] = React.useState(false);

  useEffect(() => {
    async function loadFonts() {
      try {
        await Font.loadAsync({
          'Lexend Deca': LexendDeca_400Regular,
          'LexendDeca-Light': LexendDeca_300Light,
          'LexendDeca-Medium': LexendDeca_500Medium,
          'LexendDeca-Bold': LexendDeca_700Bold,
        });
        setFontsLoaded(true);
      } catch (error) {
        console.error('Error loading fonts:', error);
        setFontsLoaded(true); // Continue even if fonts fail to load
      }
    }

    loadFonts();
  }, []);

  if (!fontsLoaded) {
    return <SimpleLoadingScreen />;
  }

  return (
    <QueryClientProvider client={queryClient}>
      <GestureHandlerRootView style={{ flex: 1 }}>
        <SafeAreaProvider>
          <ThemeProvider>
            <AuthProvider>
              <PaperProvider>
                <StatusBar style="auto" />
                <RootNavigator />
                <ToastContainer />
              </PaperProvider>
            </AuthProvider>
          </ThemeProvider>
        </SafeAreaProvider>
      </GestureHandlerRootView>
    </QueryClientProvider>
  );
}
