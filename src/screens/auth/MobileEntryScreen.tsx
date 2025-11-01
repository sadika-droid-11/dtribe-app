import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button, Header, Input, CountryPicker, BackHeader } from '@/components';
import { useTheme } from '@/theme';
import { useSafeArea, getSafeAreaContainerStyles } from '@/utils';
import { 
  validatePhoneNumber as validatePhone, 
  formatPhoneNumber as formatPhone, 
  getPhoneNumberPlaceholder,
  PhoneValidationResult 
} from '@/utils/phoneValidation';
import { AuthStackParamList } from '@/types';
import { StackNavigationProp } from '@react-navigation/stack';
import { countries, Country, getCountryByCode } from '@/constants/countries';
import { useGenerateOTP } from '@/hooks';

type MobileEntryScreenNavigationProp = StackNavigationProp<AuthStackParamList, 'MobileEntry'>;

interface Props {
  navigation: MobileEntryScreenNavigationProp;
}

export const MobileEntryScreen: React.FC<Props> = ({ navigation }) => {
  const { t } = useTranslation();
  const { theme } = useTheme();
  const insets = useSafeArea();
  const [phoneNumber, setPhoneNumber] = useState('');
  const [validationResult, setValidationResult] = useState<PhoneValidationResult | null>(null);
  const [selectedCountry, setSelectedCountry] = useState<Country>(
    getCountryByCode('IN') || countries[0]
  );

  // React Query hook for OTP generation
  const generateOTPMutation = useGenerateOTP();

  const handleContinue = async () => {    
    const validation = validatePhone(phoneNumber, selectedCountry);
    
    if (!validation.isValid) {
      Alert.alert(t('common.error'), validation.message);
      return;
    }

    // Get only the raw phone number digits (without any country code or formatting)
    const allDigits = phoneNumber.replace(/\D/g, '');
    
    // For Indian numbers, ensure we only take the last 10 digits to remove any country code
    let rawPhoneDigits = allDigits;
    if (selectedCountry.code === 'IN' && allDigits.length > 10) {
      rawPhoneDigits = allDigits.slice(-10); // Take last 10 digits
    }

    try {

      const response = await generateOTPMutation.mutateAsync(rawPhoneDigits);
    
      // Check if the API response indicates success (status 0)
      if (response.status === 0) {        
        // For navigation, we still want to pass the full number with country code for display
        const fullPhoneNumber = `${selectedCountry.dialCode}${rawPhoneDigits}`;
        
        // Navigate to OTP verification screen with the full phone number and generated OTP
        navigation.navigate('OTPVerification', { 
          phoneNumber: fullPhoneNumber,
          generatedOTP: response.data?.randomOTP || 0
        });
      } else {
        // Handle non-zero status codes
        const errorMessage = response.message || 'Failed to generate OTP. Please try again.';
        Alert.alert(t('common.error'), errorMessage);
      }
    } catch (error) {
      
      // Handle different types of errors
      let errorMessage = t('auth.mobileEntry.errorMessage') || 'Something went wrong. Please try again.';
      
      if (error instanceof Error) {
        errorMessage = error.message;
      }
      
      Alert.alert(t('common.error'), errorMessage);
    }
  };

  const handleCountrySelect = (country: Country) => {
    setSelectedCountry(country);
    // Clear phone number when country changes to avoid confusion
    setPhoneNumber('');
    setValidationResult(null);
  };

  const handlePhoneNumberChange = (text: string) => {
    // Format the phone number based on the selected country
    const formatted = formatPhone(text, selectedCountry);
    setPhoneNumber(formatted);
    
    // Validate in real-time
    const validation = validatePhone(formatted, selectedCountry);
    setValidationResult(validation);
  };

  const handleBackPress = () => {
    navigation.goBack();
  };

  const styles = StyleSheet.create({
    container: {
      backgroundColor: theme.colors.background,
      ...getSafeAreaContainerStyles(insets),
    },
    keyboardContainer: {
      flex: 1,
    },
    content: {
      flex: 1,
      justifyContent: 'center',
      paddingHorizontal: theme.spacing.xl,
    },
    headerContainer: {
      marginBottom: theme.spacing.xl,
    },
    inputContainer: {
      marginBottom: theme.spacing.xl,
    },
    phoneInputContainer: {
      flexDirection: 'row',
      alignItems: 'flex-start', // Align to top since both components now have labels
      gap: theme.spacing.md,
      width: '100%',
    },
    countryPickerContainer: {
      flex: 0,
      minWidth: 110,
    },
    phoneInputWrapper: {
      flex: 1,
    },
    buttonContainer: {
      marginTop: theme.spacing.lg,
    },
    disclaimerContainer: {
      marginTop: theme.spacing.lg,
      paddingHorizontal: theme.spacing.sm,
    },
    disclaimerText: {
      fontSize: theme.typography.fontSizes.xs,
      color: theme.colors.textSecondary,
      textAlign: 'center',
      lineHeight: 18,
      fontFamily: theme.typography.fontFamilies.primary,
    },
    linkText: {
      color: theme.colors.primary,
      fontWeight: theme.typography.fontWeights.medium as any,
    },
  });

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        style={styles.keyboardContainer}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <BackHeader onBackPress={handleBackPress} />
                  <View style={styles.headerContainer}>
            <Header
              title={t('auth.mobileEntry.title')}
              subtitle={t('auth.mobileEntry.subtitle')}
            />
          </View>
        <View style={styles.content}>
          <View style={styles.inputContainer}>
            <View style={styles.phoneInputContainer}>
              <View style={styles.countryPickerContainer}>
                <CountryPicker
                  selectedCountry={selectedCountry}
                  onSelectCountry={handleCountrySelect}
                  countries={countries}
                  label={t('auth.mobileEntry.countryCode')}
                />
              </View>
              <View style={styles.phoneInputWrapper}>
                <Input
                  label={t('auth.mobileEntry.phoneLabel')}
                  value={phoneNumber}
                  onChangeText={handlePhoneNumberChange}
                  keyboardType="phone-pad"
                  placeholder={getPhoneNumberPlaceholder(selectedCountry)}
                  leftIcon="call"
                  showClearIcon={true}
                  maxLength={selectedCountry.code === 'IN' ? 11 : 20} // 11 for formatted Indian number (XXXXX XXXXX), 20 for others
                  error={validationResult && !validationResult.isValid && phoneNumber.length > 0 ? validationResult.message : undefined}
                />
              </View>
            </View>
          </View>

          <View style={styles.buttonContainer}>
            <Button
              title={t('common.continue')}
              onPress={handleContinue}
              loading={generateOTPMutation.isPending}
              disabled={!phoneNumber || !validationResult?.isValid || generateOTPMutation.isPending}
              fullWidth
              size="medium"
            />
          </View>

          <View style={styles.disclaimerContainer}>
            <Text style={styles.disclaimerText}>
              {t('auth.mobileEntry.disclaimerText')}{' '}
            </Text>
            <Text style={[styles.disclaimerText, { marginTop: 6 }]}>
              <Text
                style={styles.linkText}
                onPress={() => navigation.navigate('Terms', { url: 'https://dtribe.net/TermsConditions/T&C.pdf' })}
              >
                {t('auth.mobileEntry.termsOfService')}
              </Text>
              {' '}
              {t('auth.mobileEntry.and')}
              {' '}
              <Text
                style={styles.linkText}
                onPress={() => navigation.navigate('Terms', { url: 'https://dtribe.net/TermsConditions/PrivacyPolicy.pdf' })}
              >
                {t('auth.mobileEntry.privacyPolicy')}
              </Text>
              {'. '}
              {t('auth.mobileEntry.thanks')}
            </Text>
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};
