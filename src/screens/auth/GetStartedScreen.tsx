import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { Button, Header } from '@/components';
import { useTheme } from '@/theme';
import { useAuth } from '@/context';
import { AuthStackParamList } from '@/types';
import { StackNavigationProp } from '@react-navigation/stack';

type GetStartedScreenNavigationProp = StackNavigationProp<AuthStackParamList, 'GetStarted'>;

interface Props {
  navigation: GetStartedScreenNavigationProp;
}

const { width, height } = Dimensions.get('window');

export const GetStartedScreen: React.FC<Props> = ({ navigation }) => {
  const { t } = useTranslation();
  const { theme } = useTheme();
  const { markGetStartedCompleted } = useAuth();
  const [loading, setLoading] = useState(false);

  const handleGetStarted = async () => {
    setLoading(true);
    try {
      // Mark GetStarted as completed
      await markGetStartedCompleted();      
      // The RootNavigator will detect the completed auth state and navigate to main app
      // No manual navigation needed - the auth state change will trigger it
    } catch (error) {
      // Error will be handled by the auth context
    } finally {
      setLoading(false);
    }
  };

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.colors.background,
    },
    contentContainer: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: theme.spacing.xl,
      paddingVertical: theme.spacing.xl,
    },
    topSection: {
      alignItems: 'center',
      marginTop: theme.spacing.xl,
    },
    logoContainer: {
      alignItems: 'center',
    },
    logo: {
      width: 120,
      height: 40,
      resizeMode: 'contain',
    },
    illustrationContainer: {
      alignItems: 'center',
    },
    illustration: {
      width: width * 0.8,
      height: height * 0.35,
      resizeMode: 'contain',
    },
    bottomSection: {
      width: '100%',
      alignItems: 'center',
    },
    welcomeText: {
      fontSize: 32,
      fontWeight: theme.typography.fontWeights.bold as any,
      fontFamily: theme.typography.fontFamilies.primary,
      color: theme.colors.text,
      textAlign: 'center',
      marginBottom: theme.spacing.md,
      letterSpacing: -0.5,
    },
    subtitleText: {
      fontSize: theme.typography.fontSizes.md,
      fontFamily: theme.typography.fontFamilies.primary,
      color: theme.colors.textSecondary,
      textAlign: 'center',
      lineHeight: 22,
      marginBottom: theme.spacing.xl * 2,
      paddingHorizontal: theme.spacing.md,
    },
    buttonContainer: {
      width: '100%',
      paddingHorizontal: theme.spacing.md,
    },
  });

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.contentContainer}>
        {/* Top Section - Logo */}
        <View style={styles.topSection}>
          <View style={styles.logoContainer}>
            <Image 
              source={require('@/assets/images/logo.png')} 
              style={styles.logo}
              accessibilityLabel="DTribe Logo"
            />
          </View>
        </View>

        {/* Middle Section - Illustration */}
        <View style={styles.illustrationContainer}>
          <Image 
            source={require('@/assets/images/started.png')} 
            style={styles.illustration}
            accessibilityLabel="Welcome Illustration"
          />
        </View>

        {/* Bottom Section - Content and Button */}
        <View style={styles.bottomSection}>

          <Header
                title={t('auth.getStarted.title')}
                subtitle={t('auth.getStarted.subtitle')}
                centerAlign
              />

          <View style={styles.buttonContainer}>
            <Button
              title={t('auth.getStarted.startExploring')}
              onPress={handleGetStarted}
              loading={loading}
              fullWidth
              size="medium"
            />
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
};
