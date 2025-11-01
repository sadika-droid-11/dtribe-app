import React, { useState, useEffect } from 'react';
import { View, StyleSheet, TouchableOpacity, Image, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import NetInfo from '@react-native-community/netinfo';
import { useTheme } from '@/theme';
import { Typography, ResponsiveIcon } from '@/components';
import { showToast } from '@/utils/toast';
import { useNavigation, RouteProp, useRoute } from '@react-navigation/native';
import { MainStackParamList } from '@/types/navigation';
import { StackNavigationProp } from '@react-navigation/stack';

interface NetworkErrorScreenProps {
  onRetry?: () => void;
}

type NetworkErrorRouteProp = RouteProp<MainStackParamList, 'NetworkError'>;
type NavigationProp = StackNavigationProp<MainStackParamList>;

export const NetworkErrorScreen: React.FC<NetworkErrorScreenProps> = ({
  onRetry,
}) => {
  const { t } = useTranslation();
  const { theme } = useTheme();
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<NetworkErrorRouteProp>();
  const [isCheckingNetwork, setIsCheckingNetwork] = useState(false);
  
  // Get params from the route if available
  const { onRetryRoute, onRetryParams } = route.params || {};

  const checkNetworkAndRetry = async () => {
    try {
      setIsCheckingNetwork(true);
      
      // Check network connectivity
      const netInfoState = await NetInfo.fetch();
      
      if (netInfoState.isConnected && netInfoState.isInternetReachable) {
        // Network is available, proceed with navigation
        if (onRetry) {
          // Use the prop function if provided
          onRetry();
        } else if (onRetryRoute) {
          // Navigate to the specified route with params if provided
          navigation.navigate(onRetryRoute as any, onRetryParams);
        } else {
          // Otherwise just go back
          navigation.goBack();
        }
      } else {
        // Network is still not available, show a toast message
        showToast({
          type: 'error',
          message: t('errors.networkError', 'Network error. Please check your internet connection.'),
        });
      }
    } catch (error) {
      console.error('Error checking network connectivity:', error);
    } finally {
      setIsCheckingNetwork(false);
    }
  };

  const styles = StyleSheet.create({
    safeArea: {
      flex: 1,
      backgroundColor: theme.colors.background,
    },
    container: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      padding: theme.spacing.xl,
    },
    iconContainer: {
      marginBottom: theme.spacing.xl,
      alignItems: 'center',
    },
    errorIcon: {
      marginBottom: theme.spacing.md,
    },
    oopsText: {
      fontSize: 36,
      fontWeight: theme.typography.fontWeights.bold as any,
      color: theme.colors.primary,
      marginBottom: theme.spacing.lg,
    },
    errorTitle: {
      fontSize: theme.typography.fontSizes.xl,
      fontWeight: theme.typography.fontWeights.bold as any,
      marginBottom: theme.spacing.md,
      textAlign: 'center',
    },
    errorMessage: {
      textAlign: 'center',
      marginBottom: theme.spacing.xl,
      lineHeight: 22,
    },
    retryButton: {
      backgroundColor: theme.colors.primary,
      paddingHorizontal: theme.spacing.xl * 2,
      paddingVertical: theme.spacing.md,
      borderRadius: theme.borderRadius.full,
      alignItems: 'center',
      justifyContent: 'center',
      flexDirection: 'row',
    },
    retryText: {
      color: theme.colors.background,
      fontWeight: theme.typography.fontWeights.medium as any,
      marginLeft: theme.spacing.sm,
    },
    errorIconContainer: {
      width: 120,
      height: 120,
      justifyContent: 'center',
      alignItems: 'center',
    },
    noWifiImage: {
      width: 120,
      height: 120,
    },
  });

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <View style={styles.iconContainer}>
          {/* No-wifi image for network error */}
          <View style={styles.errorIconContainer}>
            <Image 
              source={require('@/assets/images/no-wifi.png')}
              style={styles.noWifiImage}
              resizeMode="contain"
            />
          </View>
          <Typography variant="h1" style={styles.oopsText}>
            {t('errors.oops', 'Oops!')}
          </Typography>
        </View>

        <Typography variant="h3" style={styles.errorTitle}>
          {t('errors.noInternetConnection', 'No internet connection!')}
        </Typography>
        
        <Typography
          variant="bodyMedium"
          color={theme.colors.textSecondary}
          style={styles.errorMessage}
        >
          {t(
            'errors.noInternetMessage',
            'Something went wrong. Try refreshing the page or checking your internet connection. We\'ll see you in a moment!'
          )}
        </Typography>

        <TouchableOpacity 
          style={styles.retryButton} 
          onPress={checkNetworkAndRetry}
          disabled={isCheckingNetwork}
        >
          <ResponsiveIcon
            name="refresh"
            size={20}
            color={theme.colors.background}
            type="icon"
          />
          <Typography variant="labelLarge" style={styles.retryText}>
            {isCheckingNetwork 
              ? t('common.checking', 'Checking...') 
              : t('common.tryAgain', 'Try Again')}
          </Typography>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};
