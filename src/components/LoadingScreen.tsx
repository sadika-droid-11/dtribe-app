import React from 'react';
import {
  View,
  StyleSheet,
  ActivityIndicator,
  SafeAreaView,
  Image,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { useTheme } from '@/theme';
import { Typography } from './Typography';

export const LoadingScreen: React.FC = () => {
  const { t } = useTranslation();
  const { theme } = useTheme();

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.colors.background,
      justifyContent: 'center',
      alignItems: 'center',
    },
    logoContainer: {
      marginBottom: theme.spacing.xl,
      alignItems: 'center',
    },
    logo: {
      width: 120,
      height: 120,
      resizeMode: 'contain',
      marginBottom: theme.spacing.lg,
    },
    loadingText: {
      marginTop: theme.spacing.md,
      fontStyle: 'italic',
    },
  });

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.logoContainer}>
        <Image 
          source={require('@/assets/images/logo.png')} 
          style={styles.logo}
          accessibilityLabel="DTribe Logo"
        />
        <ActivityIndicator size="large" color={theme.colors.primary} />
        <Typography 
          variant="bodyLarge" 
          color={theme.colors.textSecondary}
          style={styles.loadingText}
        >
          {t('common.loading')}
        </Typography>
      </View>
    </SafeAreaView>
  );
};
