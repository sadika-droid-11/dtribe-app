import React, { useState, useRef, useEffect, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { Button, Header, BackHeader } from '@/components';
import { useTheme } from '@/theme';
import { useAuth } from '@/context';
import { AuthStackParamList } from '@/types';
import { StackNavigationProp } from '@react-navigation/stack';
import { useSafeArea, getSafeAreaContainerStyles } from '@/utils';
import { RouteProp } from '@react-navigation/native';
import { useVerifyOTP, useGenerateOTP } from '@/hooks/useAuth';
import { APP_CONFIG } from '@/constants/config';


type OTPVerificationScreenNavigationProp = StackNavigationProp<AuthStackParamList, 'OTPVerification'>;
type OTPVerificationScreenRouteProp = RouteProp<AuthStackParamList, 'OTPVerification'>;

interface Props {
  navigation: OTPVerificationScreenNavigationProp;
  route: OTPVerificationScreenRouteProp;
}

export const OTPVerificationScreen: React.FC<Props> = ({ navigation, route }) => {
  const { t } = useTranslation();
  const { theme } = useTheme();
  const { signInWithApiData, checkLocationAndNavigate } = useAuth();
  const { phoneNumber, generatedOTP } = route.params;
  const insets = useSafeArea();
  
  // React Query hooks
  const verifyOTPMutation = useVerifyOTP();
  const generateOTPMutation = useGenerateOTP();
  
  const [otp, setOtp] = useState(['', '', '', '', '']);
  const [loading, setLoading] = useState<boolean>(false);
  const [resendLoading, setResendLoading] = useState<boolean>(false);
  const [countdown, setCountdown] = useState<number>(30);
  const [currentGeneratedOTP, setCurrentGeneratedOTP] = useState<number>(generatedOTP);
  
  const inputRefs = useRef<TextInput[]>([]);
  const countdownRef = useRef(countdown);

  // Update ref whenever countdown changes
  useEffect(() => {
    countdownRef.current = countdown;
  }, [countdown]);

  useEffect(() => {
    const interval = setInterval(() => {
      if (countdownRef.current > 0) {
        setCountdown(prev => prev - 1);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, []); // Empty dependency array - interval runs throughout component lifecycle

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.colors.background,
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
    phoneText: {
      fontSize: theme.typography.fontSizes.md,
      color: theme.colors.primary,
      fontWeight: theme.typography.fontWeights.medium as any,
      textAlign: 'center',
      marginTop: theme.spacing.sm,
    },
    otpContainer: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginBottom: theme.spacing.xl,
      paddingHorizontal: theme.spacing.md,
    },
    otpInput: {
      width: 55,
      height: 55,
      borderWidth: 2,
      borderRadius: theme.borderRadius.md,
      textAlign: 'center',
      fontSize: theme.typography.fontSizes.lg,
      fontWeight: theme.typography.fontWeights.bold as any,
      color: theme.colors.text,
      backgroundColor: theme.colors.surface,
    },
    otpInputFocused: {
      borderColor: theme.colors.primary,
    },
    otpInputFilled: {
      borderColor: theme.colors.success,
      backgroundColor: theme.colors.success + '10',
    },
    otpInputEmpty: {
      borderColor: theme.colors.border,
    },
    buttonContainer: {
      gap: theme.spacing.md,
    },
    resendContainer: {
      alignItems: 'center',
      marginTop: theme.spacing.lg,
    },
    resendText: {
      fontSize: theme.typography.fontSizes.sm,
      color: theme.colors.text,
      fontFamily: theme.typography.fontFamilies.primary,  
    },
    resendButton: {
      marginTop: theme.spacing.sm,
    },
    countdownText: {
      fontSize: theme.typography.fontSizes.sm,
      color: theme.colors.textSecondary,
      marginTop: theme.spacing.sm,
      fontFamily: theme.typography.fontFamilies.primary,
    },
  });

  const handleOtpChange = (value: string, index: number) => {
    if (!/^\d*$/.test(value)) return; // Only allow digits

    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    // Auto-focus next input
    if (value && index < 4) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyPress = (key: string, index: number) => {
    if (key === 'Backspace' && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleVerify = async () => {
    const otpString = otp.join('');
    
    if (otpString.length !== 5) {
      Alert.alert(t('common.error'), 'Please enter the complete 5-digit code');
      return;
    }

    const enteredOTP = parseInt(otpString, 10);

    setLoading(true);
    
    try {
      // Extract clean phone number for API call
      const cleanPhoneNumber = phoneNumber.replace(/\D/g, '');
      // For Indian numbers, ensure we only take the last 10 digits
      const apiPhoneNumber = cleanPhoneNumber.length > 10 ? cleanPhoneNumber.slice(-10) : cleanPhoneNumber;
      
      
      // Call the verification API
      const response = await verifyOTPMutation.mutateAsync({
        mobileNumber: apiPhoneNumber,
        otp: enteredOTP.toString()
      });

      // Handle the response based on status
      if (response.status === 0) {
        // Success - user authenticated
        
        if (response.data && 'token' in response.data) {
          const { token, user } = response.data;
          
          // Sign in the user with API data
          await signInWithApiData(user, token);
          
          // Check account status and navigate accordingly
          const accountStatus = user.accountStatus?.toLowerCase();

          if (accountStatus === 'inactive') {
            // Account is inactive - RootNavigator will detect needsAccountSetup and route to AccountCreation
            
            // No manual navigation needed - the RootNavigator will detect the needsAccountSetup flag
            // and automatically route to the InactiveAccountNavigator which shows AccountCreation
          } else if (accountStatus === 'active') {
            // Account is active - check location and navigate to main app
            
            const locationResult = await checkLocationAndNavigate();
            
            if (locationResult.shouldNavigateToLocationScreen) {
              // Need location permissions - navigate to LocationEnable first
              navigation.navigate('LocationEnable');
            } else {
              // Location is available - the auth state change will automatically
              // trigger navigation to main app via RootNavigator
              
              // The RootNavigator will detect isFullyAuthenticated = true and switch to Main
              // No need to manually navigate - just let the authentication state handle it
            }
          } else {
            // Unknown account status - default to account creation
            navigation.navigate('AccountCreation');
          }
        } else {
          // Success but no user data (shouldn't happen with status 0)
          Alert.alert('Success', response.message || 'Account verified successfully');
          navigation.navigate('LocationEnable');
        }
      } else if (response.status === 1) {
        // Error - OTP not generated or invalid
        Alert.alert(
          t('common.error'), 
          response.message || 'OTP verification failed. Please request a new OTP.'
        );
      } else {
        // Unknown status
        Alert.alert(
          t('common.error'), 
          response.message || 'Verification failed. Please try again.'
        );
      }
    } catch (error) {
      
      let errorMessage = 'Verification failed. Please try again.';
      
      if (error instanceof Error) {
        errorMessage = error.message;
      }
      
      Alert.alert(t('common.error'), errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleResendCode = async () => {
    setResendLoading(true);
    
    try {
      // Extract clean phone number for API call
      const cleanPhoneNumber = phoneNumber.replace(/\D/g, '');
      // For Indian numbers, ensure we only take the last 10 digits
      const apiPhoneNumber = cleanPhoneNumber.length > 10 ? cleanPhoneNumber.slice(-10) : cleanPhoneNumber;
      
      
      // Call the OTP generation API
      const response = await generateOTPMutation.mutateAsync(apiPhoneNumber);
      
      if (response.status === 0) {
        // Update the current generated OTP
        setCurrentGeneratedOTP(response.data?.randomOTP || 0);        
        // Reset countdown and clear OTP inputs
        setCountdown(30);
        setOtp(['', '', '', '', '']);
        
        Alert.alert('Success', 'Verification code sent successfully');
        
        // Focus first input
        inputRefs.current[0]?.focus();
      } else {
        Alert.alert(
          t('common.error'), 
          response.message || 'Failed to resend code. Please try again.'
        );
      }
    } catch (error) {
      
      let errorMessage = 'Failed to resend code. Please try again.';
      
      if (error instanceof Error) {
        errorMessage = error.message;
      }
      
      Alert.alert(t('common.error'), errorMessage);
    } finally {
      setResendLoading(false);
    }
  };

  const handleBackPress = () => {
    navigation.goBack();
  };

  const getInputStyle = (index: number) => {
    const baseStyle = styles.otpInput;
    const isFocused = inputRefs.current[index]?.isFocused();
    const isFilled = otp[index] !== '';

    if (isFilled) return [baseStyle, styles.otpInputFilled];
    if (isFocused) return [baseStyle, styles.otpInputFocused];
    return [baseStyle, styles.otpInputEmpty];
  };

  // Memoized countdown text to ensure dynamic updates
  const countdownText = useMemo(() => {
    // Get translated text and handle interpolation manually if needed
    const translatedText = t('auth.otpVerification.resendCodeIn', { countdown });
    
    // If i18next interpolation fails, do it manually
    if (translatedText.includes('{countdown}')) {
      return translatedText.replace('{countdown}', countdown.toString());
    }
    
    return translatedText;
  }, [t, countdown]);

  return (
    <SafeAreaView style={[styles.container, getSafeAreaContainerStyles(insets)]} edges={['top', 'left', 'right']}>
      <KeyboardAvoidingView
        style={styles.keyboardContainer}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <BackHeader onBackPress={handleBackPress} />
        <View style={styles.content}>
        <View style={styles.headerContainer}>
          <Header
            title={t('auth.otpVerification.title')}
            subtitle={t('auth.otpVerification.subtitle')}
          />
          <Text style={styles.phoneText}>{phoneNumber}</Text>
          {APP_CONFIG.DevMode && (
            <Text style={[styles.phoneText, { color: theme.colors.warning, fontSize: theme.typography.fontSizes.sm }]}>
              DEV: Generated OTP is {currentGeneratedOTP}
            </Text>
          )}
        </View>

        <View style={styles.otpContainer}>
          {otp.map((digit, index) => (
            <TextInput
              key={index}
              ref={(ref) => {
                if (ref) inputRefs.current[index] = ref;
              }}
              style={getInputStyle(index)}
              value={digit}
              onChangeText={(value) => handleOtpChange(value, index)}
              onKeyPress={({ nativeEvent }) => handleKeyPress(nativeEvent.key, index)}
              keyboardType="number-pad"
              maxLength={1}
              selectTextOnFocus
            />
          ))}
        </View>

        <View style={styles.buttonContainer}>
          <Button
            title={t('auth.otpVerification.verify')}
            onPress={handleVerify}
            loading={loading}
            disabled={otp.join('').length !== 5}
            fullWidth
            size="medium"
          />
        </View>

        <View style={styles.resendContainer}>
          <Text style={styles.resendText}>{t('auth.otpVerification.didntReceiveCode')}</Text>
          {countdown > 0 ? (
            <Text key={countdown} style={styles.countdownText}>
              {countdownText}
            </Text>
          ) : (
            <TouchableOpacity
              style={styles.resendButton}
              onPress={handleResendCode}
              disabled={resendLoading}
            >
              <Text style={[styles.resendText, { color: theme.colors.primary}]}>
                {resendLoading ? t('common.sending') : t('auth.otpVerification.resendCode')}
              </Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};
