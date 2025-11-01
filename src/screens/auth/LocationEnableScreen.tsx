import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Alert,
  Image,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import * as Location from 'expo-location';
import { Button, Header } from '@/components';
import { useTheme } from '@/theme';
import { useAuth } from '@/context';
import { AuthStackParamList } from '@/types';
import { StackNavigationProp } from '@react-navigation/stack';
import { useSafeArea, getSafeAreaContainerStyles } from '@/utils';
import AsyncStorage from '@react-native-async-storage/async-storage';

type LocationEnableScreenNavigationProp = StackNavigationProp<AuthStackParamList, 'LocationEnable'>;

interface Props {
  navigation: LocationEnableScreenNavigationProp;
}

export const LocationEnableScreen: React.FC<Props> = ({ navigation }) => {
  const { t } = useTranslation();
  const { theme } = useTheme();
  const { state } = useAuth();
  const [loading, setLoading] = useState(false);
  const insets = useSafeArea();

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.colors.background,
    },
    content: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
    },
    logoContainer: {
      alignItems: 'center',
    },
    logo: {
      width: 80,
      height: 80,
      resizeMode: 'contain',
      marginBottom: theme.spacing.lg,
    },
    locationImage: {
      width: 300,
      height: 300,
      resizeMode: 'contain',
      marginBottom: theme.spacing.xl,
    },
    headerContainer: {
      marginBottom: theme.spacing.xl,
    },
    buttonContainer: {
      width: '100%',
      gap: theme.spacing.md,
      paddingHorizontal: theme.spacing.xl,
    },
  });

  const handleEnableLocation = async () => {
    setLoading(true);
    
    try {
      // Request foreground permission interactively only when user presses enable
      const { status } = await Location.requestForegroundPermissionsAsync();

      if (status === 'granted') {
        // Optionally get the user's location here (non-blocking) and then navigate
        try {
          await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High });
        } catch (err) {
          // ignore location fetch errors - permission is the important bit
        }

        // Navigate back to auth flow; RootNavigator checks location availability and will move to Main
        navigation.replace('MobileEntry');
      } else {
        // Permission denied - offer to continue without location or cancel
        Alert.alert(
          t('common.notice'),
          t('auth.locationEnable.permissionDeniedMessage') || 'Location permission is required to discover places near you. You can enable it later in settings.',
          [
            { text: t('common.cancel'), style: 'cancel' },
            { 
              text: t('auth.locationEnable.continueAnyway') || 'Continue anyway', 
              onPress: () => {
                // Continue without enabling location
                navigation.replace('MobileEntry');
              }
            }
          ]
        );
      }
    } catch (error) {
      Alert.alert(t('common.error'), t('auth.locationEnable.enableLocationFailed') || 'Failed to enable location. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleSkipLocation = () => {
  // User chose to skip - continue auth flow. RootNavigator will detect location absence.
  navigation.replace('MobileEntry');
  };

  return (
    <SafeAreaView style={[styles.container, getSafeAreaContainerStyles(insets)]} edges={['top', 'left', 'right']}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.logoContainer}>
          <Image 
            source={require('@/assets/images/logo.png')} 
            style={styles.logo}
            accessibilityLabel="DTribe Logo"
          />
          <Image 
            source={require('@/assets/images/location.png')} 
            style={styles.locationImage}
            accessibilityLabel="Location Icon"
          />
        </View>

        <View style={styles.headerContainer}>
          <Header
            title={t('auth.locationEnable.title')}
            subtitle={t('auth.locationEnable.subtitle')}
            centerAlign
          />
        </View>

        <View style={styles.buttonContainer}>
          <Button
            title={t('auth.locationEnable.enableLocation')}
            onPress={handleEnableLocation}
            loading={loading}
            fullWidth
            size="medium"
          />
          <Button
            title={t('auth.locationEnable.skipForNow')}
            onPress={handleSkipLocation}
            variant="outline"
            fullWidth
            size="medium"
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};
